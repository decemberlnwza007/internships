const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');

router.get('/get', departmentController.GetDepartmentController);

module.exports = router;