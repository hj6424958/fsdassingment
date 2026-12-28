const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'books.json');

const VALID_STATUSES = ['Available', 'Borrowed', 'Reserved'];
const CURRENT_YEAR = new Date().getFullYear();

app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]', 'utf8');
  }
}

function readBooks() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

function writeBooks(books) {
  ensureDataFile();
  const tempFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(books, null, 2), 'utf8');
  fs.renameSync(tempFile, DATA_FILE);
}

function generateBookId(books) {
  const numericIds = books
    .map((book) => {
      const match = /^bk-(\d+)$/.exec(String(book.id || ''));
      return match ? Number(match[1]) : 0;
    })
    .filter((num) => num > 0);
  const nextNumber = numericIds.length > 0 ? Math.max(...numericIds) + 1 : 1001;
  return `bk-${nextNumber}`;
}

function validateAndSanitizeBook(payload, existingBook = null) {
  const errors = [];
  const source = payload && typeof payload === 'object' ? payload : {};

  const title =
    source.title !== undefined
      ? String(source.title).trim()
      : existingBook?.title || '';
  const author =
    source.author !== undefined
      ? String(source.author).trim()
      : existingBook?.author || '';
  const isbn =
    source.isbn !== undefined
      ? String(source.isbn).trim()
      : existingBook?.isbn || '';
  const category =
    source.category !== undefined
      ? String(source.category).trim()
      : existingBook?.category || 'General';
  const description =
    source.description !== undefined
      ? String(source.description).trim()
      : existingBook?.description || '';
  const status =
    source.status !== undefined
      ? String(source.status).trim()
      : existingBook?.status || 'Available';

  let year = existingBook?.year ?? null;
  if (source.year !== undefined && source.year !== '' && source.year !== null) {
    year = Number(source.year);
    if (!Number.isInteger(year) || year < 1 || year > CURRENT_YEAR + 1) {
      errors.push(`Publication year must be a whole number between 1 and ${CURRENT_YEAR + 1}.`);
    }
  } else if (source.year === '' || source.year === null) {
    year = null;
  }

  let copies = existingBook?.copies ?? 1;
  if (source.copies !== undefined && source.copies !== '' && source.copies !== null) {
    copies = Number(source.copies);
    if (!Number.isInteger(copies) || copies < 0 || copies > 9999) {
      errors.push('Copies must be a whole number between 0 and 9999.');
    }
  }

  if (!title) {
    errors.push('Book title is required.');
  } else if (title.length > 150) {
    errors.push('Book title must be 150 characters or fewer.');
  }

  if (!author) {
    errors.push('Author name is required.');
  } else if (author.length > 120) {
    errors.push('Author name must be 120 characters or fewer.');
  }

  if (isbn.length > 32) {
    errors.push('ISBN must be 32 characters or fewer.');
  }

  if (!category) {
    errors.push('Category is required.');
  } else if (category.length > 50) {
    errors.push('Category must be 50 characters or fewer.');
  }

  if (!VALID_STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${VALID_STATUSES.join(', ')}.`);
  }

  if (description.length > 600) {
    errors.push('Description must be 600 characters or fewer.');
  }

  return {
    errors,
    data: {
      title,
      author,
      isbn,
      category: category || 'General',
      year,
      copies,
      status,
      description,
    },
  };
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'library-management-system' });
});

// GET - Display all books (with optional search, category, status filters)
app.get('/api/books', (req, res) => {
  try {
    let books = readBooks();
    const { search, category, status } = req.query;

    if (category && category !== 'All') {
      const targetCategory = String(category).toLowerCase();
      books = books.filter((b) => String(b.category || '').toLowerCase() === targetCategory);
    }

    if (status && status !== 'All') {
      const targetStatus = String(status).toLowerCase();
      books = books.filter((b) => String(b.status || '').toLowerCase() === targetStatus);
    }

    if (search && String(search).trim() !== '') {
      const query = String(search).trim().toLowerCase();
      books = books.filter((b) =>
        [b.id, b.title, b.author, b.isbn, b.category, b.description]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(query))
      );
    }

    res.status(200).json({
      count: books.length,
      books,
    });
  } catch (err) {
    console.error('GET /api/books error:', err);
    res.status(500).json({ error: 'Failed to load books from storage.' });
  }
});

// GET - Fetch a single book by ID
app.get('/api/books/:id', (req, res) => {
  try {
    const books = readBooks();
    const book = books.find((b) => b.id === req.params.id);
    if (!book) {
      return res.status(404).json({ error: `Book with ID "${req.params.id}" not found.` });
    }
    res.status(200).json(book);
  } catch (err) {
    console.error('GET /api/books/:id error:', err);
    res.status(500).json({ error: 'Failed to retrieve book record.' });
  }
});

// POST - Add a new book
app.post('/api/books', (req, res) => {
  try {
    const { errors, data } = validateAndSanitizeBook(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' '), details: errors });
    }

    const books = readBooks();
    const now = new Date().toISOString();
    const newBook = {
      id: generateBookId(books),
      ...data,
      createdAt: now,
      updatedAt: now,
    };

    books.unshift(newBook);
    writeBooks(books);

    res.status(201).json({
      message: 'Book added successfully.',
      book: newBook,
    });
  } catch (err) {
    console.error('POST /api/books error:', err);
    res.status(500).json({ error: 'Failed to save new book.' });
  }
});

// PUT - Update book details
app.put('/api/books/:id', (req, res) => {
  try {
    const books = readBooks();
    const index = books.findIndex((b) => b.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: `Book with ID "${req.params.id}" not found.` });
    }

    const existingBook = books[index];
    const { errors, data } = validateAndSanitizeBook(req.body, existingBook);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' '), details: errors });
    }

    const updatedBook = {
      ...existingBook,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    books[index] = updatedBook;
    writeBooks(books);

    res.status(200).json({
      message: 'Book updated successfully.',
      book: updatedBook,
    });
  } catch (err) {
    console.error('PUT /api/books/:id error:', err);
    res.status(500).json({ error: 'Failed to update book record.' });
  }
});

// DELETE - Delete a book
app.delete('/api/books/:id', (req, res) => {
  try {
    const books = readBooks();
    const index = books.findIndex((b) => b.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: `Book with ID "${req.params.id}" not found.` });
    }

    const [deletedBook] = books.splice(index, 1);
    writeBooks(books);

    res.status(200).json({
      message: 'Book deleted successfully.',
      book: deletedBook,
    });
  } catch (err) {
    console.error('DELETE /api/books/:id error:', err);
    res.status(500).json({ error: 'Failed to delete book record.' });
  }
});

// Unknown API route handler
app.use('/api', (req, res) => {
  res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.originalUrl}` });
});

// Malformed JSON / generic error handler
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload provided.' });
  }
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

// Serve frontend fallback for non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  ensureDataFile();
  console.log(`Library Management System running at http://localhost:${PORT}`);
});
