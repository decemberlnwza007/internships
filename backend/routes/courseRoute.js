const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');

router.get('/get', courseController.GetCourseController);
router.post('/create', courseController.CreateCourseController);

module.exports = router;