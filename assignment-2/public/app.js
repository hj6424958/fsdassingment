const API_BASE = '/api/books';

const CATEGORY_COLORS = {
  Technology: '#1f4d3e',
  Fiction: '#b85d34',
  'Non-Fiction': '#355070',
  Science: '#2a6f97',
  History: '#8c5a32',
  Biography: '#6d597a',
  Philosophy: '#4f5d75',
  'Self-Help': '#3a7d5c',
  Literature: '#9b4f4f',
  Mathematics: '#2f5d62',
  Other: '#6b7280',
};

const STATUS_CYCLE = ['Available', 'Borrowed', 'Reserved'];

const state = {
  books: [],
  filteredBooks: [],
  viewMode: 'grid',
  pendingDeleteId: null,
  activityLog: [],
  isLoading: false,
};

// DOM Elements
const connectionStatus = document.getElementById('connectionStatus');
const openAddBookBtn = document.getElementById('openAddBookBtn');
const emptyAddBtn = document.getElementById('emptyAddBtn');
const refreshBtn = document.getElementById('refreshBtn');

const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const statusFilter = document.getElementById('statusFilter');
const clearFiltersBtn = document.getElementById('clearFiltersBtn');
const resultsText = document.getElementById('resultsText');

const gridViewBtn = document.getElementById('gridViewBtn');
const tableViewBtn = document.getElementById('tableViewBtn');
const bookGrid = document.getElementById('bookGrid');
const bookTableWrapper = document.getElementById('bookTableWrapper');
const bookTableBody = document.getElementById('bookTableBody');
const emptyState = document.getElementById('emptyState');
const emptyStateTitle = document.getElementById('emptyStateTitle');
const emptyStateMessage = document.getElementById('emptyStateMessage');

const statTotalTitles = document.getElementById('statTotalTitles');
const statAvailable = document.getElementById('statAvailable');
const statUnavailable = document.getElementById('statUnavailable');
const statTotalCopies = document.getElementById('statTotalCopies');

const toggleLogBtn = document.getElementById('toggleLogBtn');
const activityBody = document.getElementById('activityBody');
const activityList = document.getElementById('activityList');
const logCount = document.getElementById('logCount');

const bookModal = document.getElementById('bookModal');
const bookModalTitle = document.getElementById('bookModalTitle');
const modalMethodBadge = document.getElementById('modalMethodBadge');
const closeBookModalBtn = document.getElementById('closeBookModalBtn');
const cancelBookModalBtn = document.getElementById('cancelBookModalBtn');
const bookForm = document.getElementById('bookForm');
const formError = document.getElementById('formError');
const saveBookBtn = document.getElementById('saveBookBtn');

const bookIdInput = document.getElementById('bookId');
const bookTitleInput = document.getElementById('bookTitle');
const bookAuthorInput = document.getElementById('bookAuthor');
const bookIsbnInput = document.getElementById('bookIsbn');
const bookCategoryInput = document.getElementById('bookCategory');
const bookStatusInput = document.getElementById('bookStatus');
const bookYearInput = document.getElementById('bookYear');
const bookCopiesInput = document.getElementById('bookCopies');
const bookDescriptionInput = document.getElementById('bookDescription');

const deleteModal = document.getElementById('deleteModal');
const deleteBookTitle = document.getElementById('deleteBookTitle');
const closeDeleteModalBtn = document.getElementById('closeDeleteModalBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

const toastContainer = document.getElementById('toastContainer');

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getStatusClass(status) {
  if (status === 'Borrowed') return 'status-borrowed';
  if (status === 'Reserved') return 'status-reserved';
  return 'status-available';
}

function setConnectionState(isOnline) {
  connectionStatus.classList.toggle('online', isOnline);
  connectionStatus.classList.toggle('offline', !isOnline);
  const label = connectionStatus.querySelector('.connection-label');
  label.textContent = isOnline ? 'API Connected' : 'API Offline';
}

function showToast(message, variant = 'success', methodBadge = '') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${variant}`;
  toast.innerHTML = `${methodBadge ? `<span class="toast-badge">${escapeHtml(methodBadge)}</span>` : ''}<span>${escapeHtml(message)}</span>`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(6px)';
    toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
    setTimeout(() => toast.remove(), 220);
  }, 3200);
}

function recordActivity(method, endpoint, status, detail = '') {
  const entry = {
    method,
    endpoint,
    status,
    detail,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
  state.activityLog.unshift(entry);
  if (state.activityLog.length > 30) {
    state.activityLog.pop();
  }
  renderActivityLog();
}

function renderActivityLog() {
  const total = state.activityLog.length;
  logCount.textContent = `${total} ${total === 1 ? 'request' : 'requests'}`;

  if (total === 0) {
    activityList.innerHTML = '<p class="activity-empty">Requests made to the Express.js server will appear here.</p>';
    return;
  }

  activityList.innerHTML = state.activityLog
    .map((entry) => {
      const methodClass = `method-${entry.method.toLowerCase()}`;
      const statusClass = entry.status >= 200 && entry.status < 300 ? 'log-status-ok' : 'log-status-err';
      const detailText = entry.detail ? ` — ${entry.detail}` : '';
      return `
        <div class="log-row">
          <span class="method-chip ${methodClass}">${escapeHtml(entry.method)}</span>
          <span class="${statusClass}">${escapeHtml(entry.status || 'ERR')}</span>
          <span class="log-endpoint" title="${escapeHtml(entry.endpoint + detailText)}">${escapeHtml(entry.endpoint + detailText)}</span>
          <span class="log-time">${escapeHtml(entry.time)}</span>
        </div>
      `;
    })
    .join('');
}

async function apiRequest(method, url, body = null) {
  const options = {
    method,
    headers: {},
  };

  if (body !== null) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));
    setConnectionState(true);
    recordActivity(method, url, response.status, response.ok ? (data.message || '') : (data.error || 'Error'));

    if (!response.ok) {
      throw new Error(data.error || `Request failed with status ${response.status}`);
    }
    return data;
  } catch (err) {
    if (err instanceof TypeError) {
      setConnectionState(false);
      recordActivity(method, url, 0, 'Network error');
      throw new Error('Could not reach the Express.js server. Make sure it is running.');
    }
    throw err;
  }
}

// GET /api/books
async function fetchBooks(showFeedback = false) {
  state.isLoading = true;
  refreshBtn.classList.add('spinning');
  try {
    const data = await apiRequest('GET', API_BASE);
    state.books = Array.isArray(data.books) ? data.books : [];
    populateCategoryFilter();
    updateStats();
    applyFiltersAndRender();
    if (showFeedback) {
      showToast('Catalog refreshed from server.', 'success', 'GET');
    }
  } catch (err) {
    resultsText.textContent = 'Unable to load catalog.';
    showToast(err.message, 'error', 'GET');
  } finally {
    state.isLoading = false;
    refreshBtn.classList.remove('spinning');
  }
}

function populateCategoryFilter() {
  const current = categoryFilter.value;
  const categories = [...new Set(state.books.map((book) => book.category).filter(Boolean))].sort();
  categoryFilter.innerHTML = [
    '<option value="All">All Categories</option>',
    ...categories.map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`),
  ].join('');

  if (categories.includes(current)) {
    categoryFilter.value = current;
  } else {
    categoryFilter.value = 'All';
  }
}

function updateStats() {
  const totalTitles = state.books.length;
  const availableCount = state.books.filter((b) => b.status === 'Available').length;
  const unavailableCount = totalTitles - availableCount;
  const totalCopies = state.books.reduce((sum, b) => sum + (Number(b.copies) || 0), 0);

  statTotalTitles.textContent = totalTitles;
  statAvailable.textContent = availableCount;
  statUnavailable.textContent = unavailableCount;
  statTotalCopies.textContent = totalCopies;
}

function applyFiltersAndRender() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const status = statusFilter.value;

  const hasActiveFilters = query !== '' || category !== 'All' || status !== 'All';
  clearFiltersBtn.classList.toggle('hidden', !hasActiveFilters);

  state.filteredBooks = state.books.filter((book) => {
    if (category !== 'All' && book.category !== category) return false;
    if (status !== 'All' && book.status !== status) return false;
    if (query) {
      const haystack = [book.id, book.title, book.author, book.isbn, book.category, book.description]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const shown = state.filteredBooks.length;
  const total = state.books.length;
  if (total === 0) {
    resultsText.textContent = 'Your library catalog is empty.';
  } else if (hasActiveFilters) {
    resultsText.textContent = `Showing ${shown} of ${total} ${total === 1 ? 'book' : 'books'}`;
  } else {
    resultsText.textContent = `Displaying all ${total} ${total === 1 ? 'book' : 'books'}`;
  }

  renderCatalog(hasActiveFilters);
}

function renderCatalog(hasActiveFilters) {
  if (state.filteredBooks.length === 0) {
    bookGrid.classList.add('hidden');
    bookTableWrapper.classList.add('hidden');
    emptyState.classList.remove('hidden');

    if (state.books.length === 0) {
      emptyStateTitle.textContent = 'Your library is empty';
      emptyStateMessage.textContent = 'Start building your catalog by adding your first book record using the web form.';
      emptyAddBtn.classList.remove('hidden');
    } else if (hasActiveFilters) {
      emptyStateTitle.textContent = 'No matching books found';
      emptyStateMessage.textContent = 'Try a different keyword or clear the active category and status filters.';
      emptyAddBtn.classList.add('hidden');
    }
    return;
  }

  emptyState.classList.add('hidden');

  if (state.viewMode === 'grid') {
    bookGrid.classList.remove('hidden');
    bookTableWrapper.classList.add('hidden');
    renderGridView();
  } else {
    bookGrid.classList.add('hidden');
    bookTableWrapper.classList.remove('hidden');
    renderTableView();
  }
}

function renderGridView() {
  bookGrid.innerHTML = state.filteredBooks
    .map((book) => {
      const spineColor = CATEGORY_COLORS[book.category] || CATEGORY_COLORS.Other;
      const statusClass = getStatusClass(book.status);
      const description = book.description || 'No description added for this edition yet.';
      const yearLabel = book.year ? String(book.year) : '—';
      const isbnLabel = book.isbn || '—';

      return `
        <article class="book-card" style="--spine-color: ${escapeHtml(spineColor)}">
          <div class="card-top">
            <span class="category-tag">${escapeHtml(book.category)}</span>
            <button
              type="button"
              class="status-badge ${statusClass}"
              data-action="cycle-status"
              data-id="${escapeHtml(book.id)}"
              title="Click to change status (sends PUT request)"
            >${escapeHtml(book.status)}</button>
          </div>

          <div>
            <h3 class="book-title">${escapeHtml(book.title)}</h3>
            <p class="book-author">by ${escapeHtml(book.author)}</p>
          </div>

          <p class="book-description">${escapeHtml(description)}</p>

          <div class="book-meta">
            <div class="meta-item">
              <span class="meta-label">ISBN</span>
              <span class="meta-value meta-isbn" title="${escapeHtml(isbnLabel)}">${escapeHtml(isbnLabel)}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Year</span>
              <span class="meta-value">${escapeHtml(yearLabel)}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Copies</span>
              <span class="meta-value">${escapeHtml(book.copies)}</span>
            </div>
          </div>

          <div class="card-actions">
            <span class="book-id-tag">${escapeHtml(book.id)}</span>
            <div class="action-group">
              <button type="button" class="action-btn action-btn-edit" data-action="edit" data-id="${escapeHtml(book.id)}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
                <span>Edit</span>
              </button>
              <button type="button" class="action-btn action-btn-delete" data-action="delete" data-id="${escapeHtml(book.id)}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 6h18" />
                  <path d="M8 6V4h8v2" />
                  <path d="M19 6l-1 14H6L5 6" />
                </svg>
                <span>Delete</span>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderTableView() {
  bookTableBody.innerHTML = state.filteredBooks
    .map((book) => {
      const statusClass = getStatusClass(book.status);
      return `
        <tr>
          <td>
            <div class="table-book-title">${escapeHtml(book.title)}</div>
            <div class="table-book-author">${escapeHtml(book.author)} · <span class="table-mono">${escapeHtml(book.id)}</span></div>
          </td>
          <td><span class="category-tag">${escapeHtml(book.category)}</span></td>
          <td class="table-mono">${escapeHtml(book.isbn || '—')}</td>
          <td>${escapeHtml(book.year || '—')}</td>
          <td>${escapeHtml(book.copies)}</td>
          <td>
            <button
              type="button"
              class="status-badge ${statusClass}"
              data-action="cycle-status"
              data-id="${escapeHtml(book.id)}"
              title="Click to change status (sends PUT request)"
            >${escapeHtml(book.status)}</button>
          </td>
          <td class="col-actions">
            <div class="action-group">
              <button type="button" class="action-btn action-btn-edit" data-action="edit" data-id="${escapeHtml(book.id)}">Edit</button>
              <button type="button" class="action-btn action-btn-delete" data-action="delete" data-id="${escapeHtml(book.id)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

function openAddModal() {
  bookForm.reset();
  bookIdInput.value = '';
  bookCopiesInput.value = '1';
  bookStatusInput.value = 'Available';
  bookCategoryInput.value = 'Technology';
  bookModalTitle.textContent = 'Add a New Book';
  modalMethodBadge.textContent = 'POST';
  modalMethodBadge.className = 'method-chip method-post';
  saveBookBtn.textContent = 'Add Book';
  hideFormError();
  bookModal.classList.remove('hidden');
  setTimeout(() => bookTitleInput.focus(), 40);
}

function openEditModal(book) {
  bookIdInput.value = book.id;
  bookTitleInput.value = book.title || '';
  bookAuthorInput.value = book.author || '';
  bookIsbnInput.value = book.isbn || '';
  bookCategoryInput.value = ensureSelectOption(bookCategoryInput, book.category || 'Other');
  bookStatusInput.value = book.status || 'Available';
  bookYearInput.value = book.year ?? '';
  bookCopiesInput.value = book.copies ?? 1;
  bookDescriptionInput.value = book.description || '';

  bookModalTitle.textContent = 'Update Book Details';
  modalMethodBadge.textContent = 'PUT';
  modalMethodBadge.className = 'method-chip method-put';
  saveBookBtn.textContent = 'Update Book';
  hideFormError();
  bookModal.classList.remove('hidden');
  setTimeout(() => bookTitleInput.focus(), 40);
}

function ensureSelectOption(selectEl, value) {
  const exists = [...selectEl.options].some((option) => option.value === value);
  if (!exists) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    selectEl.appendChild(option);
  }
  return value;
}

function closeBookModal() {
  bookModal.classList.add('hidden');
  hideFormError();
}

function showFormError(message) {
  formError.textContent = message;
  formError.classList.remove('hidden');
}

function hideFormError() {
  formError.textContent = '';
  formError.classList.add('hidden');
}

function openDeleteModal(book) {
  state.pendingDeleteId = book.id;
  deleteBookTitle.textContent = `"${book.title}"`;
  deleteModal.classList.remove('hidden');
}

function closeDeleteModal() {
  state.pendingDeleteId = null;
  deleteModal.classList.add('hidden');
}

// POST / PUT submit handler
async function handleBookFormSubmit(event) {
  event.preventDefault();
  hideFormError();

  const id = bookIdInput.value.trim();
  const payload = {
    title: bookTitleInput.value.trim(),
    author: bookAuthorInput.value.trim(),
    isbn: bookIsbnInput.value.trim(),
    category: bookCategoryInput.value,
    status: bookStatusInput.value,
    year: bookYearInput.value === '' ? null : Number(bookYearInput.value),
    copies: bookCopiesInput.value === '' ? 1 : Number(bookCopiesInput.value),
    description: bookDescriptionInput.value.trim(),
  };

  if (!payload.title || !payload.author) {
    showFormError('Please enter both a book title and an author name.');
    return;
  }

  saveBookBtn.disabled = true;
  const isEditing = Boolean(id);
  const method = isEditing ? 'PUT' : 'POST';
  const endpoint = isEditing ? `${API_BASE}/${encodeURIComponent(id)}` : API_BASE;

  try {
    const result = await apiRequest(method, endpoint, payload);
    if (isEditing) {
      const idx = state.books.findIndex((b) => b.id === id);
      if (idx !== -1) state.books[idx] = result.book;
      showToast(`Updated "${result.book.title}".`, 'success', 'PUT');
    } else {
      state.books.unshift(result.book);
      showToast(`Added "${result.book.title}" to library.`, 'success', 'POST');
    }

    populateCategoryFilter();
    updateStats();
    applyFiltersAndRender();
    closeBookModal();
  } catch (err) {
    showFormError(err.message);
    showToast(err.message, 'error', method);
  } finally {
    saveBookBtn.disabled = false;
  }
}

// Quick status toggle via PUT /api/books/:id
async function handleQuickStatusToggle(id) {
  const book = state.books.find((b) => b.id === id);
  if (!book) return;

  const currentIdx = STATUS_CYCLE.indexOf(book.status);
  const nextStatus = STATUS_CYCLE[(currentIdx + 1) % STATUS_CYCLE.length];

  try {
    const result = await apiRequest('PUT', `${API_BASE}/${encodeURIComponent(id)}`, {
      status: nextStatus,
    });
    const idx = state.books.findIndex((b) => b.id === id);
    if (idx !== -1) state.books[idx] = result.book;
    updateStats();
    applyFiltersAndRender();
    showToast(`Marked "${book.title}" as ${nextStatus}.`, 'success', 'PUT');
  } catch (err) {
    showToast(err.message, 'error', 'PUT');
  }
}

// DELETE /api/books/:id
async function handleConfirmDelete() {
  const id = state.pendingDeleteId;
  if (!id) return;

  confirmDeleteBtn.disabled = true;
  try {
    const result = await apiRequest('DELETE', `${API_BASE}/${encodeURIComponent(id)}`);
    state.books = state.books.filter((b) => b.id !== id);
    populateCategoryFilter();
    updateStats();
    applyFiltersAndRender();
    closeDeleteModal();
    showToast(`Removed "${result.book?.title || 'book'}" from library.`, 'success', 'DELETE');
  } catch (err) {
    showToast(err.message, 'error', 'DELETE');
  } finally {
    confirmDeleteBtn.disabled = false;
  }
}

// Event delegation for Edit, Delete, and Quick Status actions
function handleCatalogClick(event) {
  const trigger = event.target.closest('[data-action]');
  if (!trigger) return;

  const { action, id } = trigger.dataset;
  const book = state.books.find((b) => b.id === id);
  if (!book) return;

  if (action === 'edit') {
    openEditModal(book);
  } else if (action === 'delete') {
    openDeleteModal(book);
  } else if (action === 'cycle-status') {
    handleQuickStatusToggle(id);
  }
}

function setViewMode(mode) {
  state.viewMode = mode;
  gridViewBtn.classList.toggle('active', mode === 'grid');
  gridViewBtn.setAttribute('aria-pressed', String(mode === 'grid'));
  tableViewBtn.classList.toggle('active', mode === 'table');
  tableViewBtn.setAttribute('aria-pressed', String(mode === 'table'));
  renderCatalog(
    searchInput.value.trim() !== '' ||
      categoryFilter.value !== 'All' ||
      statusFilter.value !== 'All'
  );
}

// Wire up listeners
openAddBookBtn.addEventListener('click', openAddModal);
emptyAddBtn.addEventListener('click', openAddModal);
refreshBtn.addEventListener('click', () => fetchBooks(true));

searchInput.addEventListener('input', applyFiltersAndRender);
categoryFilter.addEventListener('change', applyFiltersAndRender);
statusFilter.addEventListener('change', applyFiltersAndRender);

clearFiltersBtn.addEventListener('click', () => {
  searchInput.value = '';
  categoryFilter.value = 'All';
  statusFilter.value = 'All';
  applyFiltersAndRender();
});

gridViewBtn.addEventListener('click', () => setViewMode('grid'));
tableViewBtn.addEventListener('click', () => setViewMode('table'));

bookGrid.addEventListener('click', handleCatalogClick);
bookTableBody.addEventListener('click', handleCatalogClick);

bookForm.addEventListener('submit', handleBookFormSubmit);
closeBookModalBtn.addEventListener('click', closeBookModal);
cancelBookModalBtn.addEventListener('click', closeBookModal);

closeDeleteModalBtn.addEventListener('click', closeDeleteModal);
cancelDeleteBtn.addEventListener('click', closeDeleteModal);
confirmDeleteBtn.addEventListener('click', handleConfirmDelete);

bookModal.addEventListener('click', (e) => {
  if (e.target === bookModal) closeBookModal();
});
deleteModal.addEventListener('click', (e) => {
  if (e.target === deleteModal) closeDeleteModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!bookModal.classList.contains('hidden')) closeBookModal();
    if (!deleteModal.classList.contains('hidden')) closeDeleteModal();
  }
});

toggleLogBtn.addEventListener('click', () => {
  const expanded = toggleLogBtn.getAttribute('aria-expanded') === 'true';
  toggleLogBtn.setAttribute('aria-expanded', String(!expanded));
  activityBody.classList.toggle('hidden', expanded);
});

// Initial load (GET /api/books)
fetchBooks();
