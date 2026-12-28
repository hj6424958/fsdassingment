require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Parse incoming JSON payloads
app.use(express.json({ limit: '100kb' }));

// Root overview route
app.get('/', (req, res) => {
  res.status(200).json({
    service: 'Student Records REST API (Assignment 5)',
    status: 'running',
    endpoints: {
      createStudent: 'POST /students',
      getAllStudents: 'GET /students (optional ?minAge=20)',
      getStudentById: 'GET /students/:id',
      updateStudent: 'PUT /students/:id',
      deleteStudent: 'DELETE /students/:id',
    },
  });
});

// Mount Student REST API routes
app.use('/students', studentRoutes);

// 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler (including malformed JSON)
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload provided.' });
  }
  console.error('Unhandled error:', err);
  return res.status(500).json({ error: 'An unexpected server error occurred.' });
});

// Connect to MongoDB and start listening
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Student Records API running at http://localhost:${PORT}`);
  });
});
