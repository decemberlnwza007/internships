const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');

router.get('/student_department/it', studentController.GetStudentByDepartments);
router.get('/student_department/mecha', studentController.GetStudentByDepartmentsMecha);

router.get('/student_download_pdf/:id', studentController.GetStudentDownloadPDF);

module.exports = router;