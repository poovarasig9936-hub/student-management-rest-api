const express = require('express');
const {
  registerStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const { validateStudent } = require('../middleware/validateStudent');

const router = express.Router();

router.post('/', validateStudent(false), registerStudent);
router.get('/', getAllStudents);
router.get('/:id', getStudentById);
router.put('/:id', validateStudent(true), updateStudent);
router.delete('/:id', deleteStudent);

module.exports = router;
