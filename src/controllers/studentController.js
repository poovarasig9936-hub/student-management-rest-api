const { pool } = require('../config/db');

/**
 * POST /api/students
 * Register a new student.
 */
async function registerStudent(req, res, next) {
  try {
    const {
      roll_number,
      first_name,
      last_name,
      email,
      phone = null,
      course,
      semester = 1,
      enrollment_date,
      status = 'active',
    } = req.body;

    const effectiveDate = enrollment_date || new Date().toISOString().slice(0, 10);

    const [result] = await pool.execute(
      `INSERT INTO students
        (roll_number, first_name, last_name, email, phone, course, semester, enrollment_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        roll_number.trim(),
        first_name.trim(),
        last_name.trim(),
        email.trim().toLowerCase(),
        phone ? String(phone).trim() : null,
        course.trim(),
        Number(semester),
        effectiveDate,
        status,
      ]
    );

    const [rows] = await pool.execute('SELECT * FROM students WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      data: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/students
 * Retrieve all students with optional filtering (?course=, ?status=, ?search=) and pagination (?page=, ?limit=).
 */
async function getAllStudents(req, res, next) {
  try {
    const { course, status, search } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (course) {
      conditions.push('course = ?');
      params.push(course.trim());
    }

    if (status) {
      conditions.push('status = ?');
      params.push(status.trim());
    }

    if (search) {
      conditions.push('(first_name LIKE ? OR last_name LIKE ? OR roll_number LIKE ? OR email LIKE ?)');
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total FROM students ${whereClause}`,
      params
    );
    const total = countRows[0].total;

    const [students] = await pool.query(
      `SELECT * FROM students ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return res.status(200).json({
      success: true,
      count: students.length,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
      data: students,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/students/:id
 * Retrieve a single student by ID.
 */
async function getStudentById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID',
      });
    }

    const [rows] = await pool.execute('SELECT * FROM students WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Student with ID ${id} not found`,
      });
    }

    return res.status(200).json({
      success: true,
      data: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/students/:id
 * Update an existing student's details.
 */
async function updateStudent(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID',
      });
    }

    const [existing] = await pool.execute('SELECT * FROM students WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Student with ID ${id} not found`,
      });
    }

    const allowedFields = [
      'roll_number',
      'first_name',
      'last_name',
      'email',
      'phone',
      'course',
      'semester',
      'enrollment_date',
      'status',
    ];

    const updates = [];
    const values = [];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates.push(`${field} = ?`);
        if (field === 'email') {
          values.push(req.body[field].trim().toLowerCase());
        } else if (field === 'semester') {
          values.push(Number(req.body[field]));
        } else if (req.body[field] === null) {
          values.push(null);
        } else if (typeof req.body[field] === 'string') {
          values.push(req.body[field].trim());
        } else {
          values.push(req.body[field]);
        }
      }
    }

    values.push(id);
    await pool.execute(`UPDATE students SET ${updates.join(', ')} WHERE id = ?`, values);

    const [updatedRows] = await pool.execute('SELECT * FROM students WHERE id = ?', [id]);

    return res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: updatedRows[0],
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/students/:id
 * Delete a student by ID.
 */
async function deleteStudent(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID',
      });
    }

    const [result] = await pool.execute('DELETE FROM students WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: `Student with ID ${id} not found`,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Student with ID ${id} deleted successfully`,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  registerStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
