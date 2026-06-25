const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');

router.post('/', studentController.createStudent);          // Create [cite: 45]
router.get('/', studentController.getAllStudents);         // Read All with Pagination [cite: 46, 61]
router.get('/:id', studentController.getStudentById);       // Read One (With Marks) [cite: 47]
router.put('/:id', studentController.updateStudent);       // Update [cite: 48]
router.delete('/:id', studentController.deleteStudent);    // Delete [cite: 49]
router.post('/:id/marks', studentController.addStudentMarks);

module.exports = router;