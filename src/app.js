const express = require('express');
const cors = require('cors');
const studentRoutes = require('./routes/studentRoutes');
const { testConnection } = require('./config/db');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Student Management REST API is running',
    endpoints: {
      health: 'GET /health',
      registerStudent: 'POST /api/students',
      getAllStudents: 'GET /api/students',
      getStudentById: 'GET /api/students/:id',
      updateStudent: 'PUT /api/students/:id',
      deleteStudent: 'DELETE /api/students/:id',
    },
  });
});

app.get('/health', async (req, res) => {
  try {
    await testConnection();
    return res.status(200).json({
      success: true,
      status: 'healthy',
      database: 'connected',
    });
  } catch (err) {
    return res.status(503).json({
      success: false,
      status: 'unhealthy',
      database: 'disconnected',
      error: err.message,
    });
  }
});

app.use('/api/students', studentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
