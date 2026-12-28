const mongoose = require('mongoose');
const Student = require('../models/Student');

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === String(id);
}

function handleMongooseError(res, error) {
  if (error && error.code === 11000) {
    const field = Object.keys(error.keyPattern || error.keyValue || {})[0] || 'email';
    return res.status(400).json({
      error: `Duplicate ${field}: a student with this ${field} already exists.`,
    });
  }

  if (error && error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((err) => err.message);
    return res.status(400).json({
      error: messages.join(' '),
      details: messages,
    });
  }

  if (error && error.name === 'CastError') {
    return res.status(400).json({
      error: `Invalid ${error.path}: "${error.value}".`,
    });
  }

  console.error('Student controller error:', error);
  return res.status(500).json({ error: 'Internal server error.' });
}

// POST /students - Add a new student record (201 Created)
async function createStudent(req, res) {
  try {
    const { name, email, age, course, enrollmentDate } = req.body || {};

    const student = await Student.create({
      name,
      email,
      age,
      course,
      ...(enrollmentDate !== undefined ? { enrollmentDate } : {}),
    });

    return res.status(201).json({
      message: 'Student record created successfully.',
      student,
    });
  } catch (error) {
    return handleMongooseError(res, error);
  }
}

// GET /students - Get all students (supports optional ?minAge=20)
async function getStudents(req, res) {
  try {
    const filter = {};

    if (req.query.minAge !== undefined && req.query.minAge !== '') {
      const minAge = Number(req.query.minAge);
      if (Number.isNaN(minAge) || minAge < 0) {
        return res.status(400).json({
          error: 'Query parameter "minAge" must be a non-negative number.',
        });
      }
      filter.age = { $gte: minAge };
    }

    const students = await Student.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({
      count: students.length,
      students,
    });
  } catch (error) {
    return handleMongooseError(res, error);
  }
}

// GET /students/:id - Fetch a student by ID (404 if not found)
async function getStudentById(req, res) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        error: `Invalid MongoDB ObjectId: "${id}".`,
      });
    }

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({
        error: `Student with ID "${id}" not found.`,
      });
    }

    return res.status(200).json(student);
  } catch (error) {
    return handleMongooseError(res, error);
  }
}

// PUT /students/:id - Update a student's age or details (using $set)
async function updateStudent(req, res) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        error: `Invalid MongoDB ObjectId: "${id}".`,
      });
    }

    const allowedFields = ['name', 'email', 'age', 'course', 'enrollmentDate'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body && req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        error: 'Provide at least one valid field to update (name, email, age, course, enrollmentDate).',
      });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({
        error: `Student with ID "${id}" not found.`,
      });
    }

    return res.status(200).json({
      message: 'Student record updated successfully.',
      student: updatedStudent,
    });
  } catch (error) {
    return handleMongooseError(res, error);
  }
}

// DELETE /students/:id - Delete a student from the database
async function deleteStudent(req, res) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        error: `Invalid MongoDB ObjectId: "${id}".`,
      });
    }

    const deletedStudent = await Student.findByIdAndDelete(id);
    if (!deletedStudent) {
      return res.status(404).json({
        error: `Student with ID "${id}" not found.`,
      });
    }

    return res.status(200).json({
      message: 'Student record deleted successfully.',
      student: deletedStudent,
    });
  } catch (error) {
    return handleMongooseError(res, error);
  }
}

module.exports = {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
