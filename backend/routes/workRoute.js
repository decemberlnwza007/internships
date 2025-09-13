const express = require('express');
const router = express.Router();
const workController = require('../controllers/workReportController');
const upload = require('../middleware/upload');

router.post(
  "/work/report",
  upload.fields([
    { name: "work_photo_1", maxCount: 1 },
    { name: "work_photo_2", maxCount: 1 },
  ]),
  workController.postWorkReport
);
router.post('/work/get', workController.getWorkReportController);
router.get('/work/get_id/:student_id_code', workController.getWorkReportByStudentIdCodeController);

router.post('/accommodation', workController.postAccommodation);
router.get('/accommodation', workController.getAccommodationController);
router.get('/accommodation/:student_id', workController.getAccommodationByStudentIdController);

const mapWeeklyImages = (req, res, next) => {
  if (req.files?.image1?.[0]) req.body.image1_url = req.files.image1[0].path || req.files.image1[0].filename;
  if (req.files?.image2?.[0]) req.body.image2_url = req.files.image2[0].path || req.files.image2[0].filename;
  next();
};

router.post(
  '/weekly-task-reports',
  upload.fields([
    { name: 'image1', maxCount: 1 },
    { name: 'image2', maxCount: 1 },
  ]),
  mapWeeklyImages,
  workController.postWeeklyTaskReport
);

router.get('/weekly-task-reports', workController.getWeeklyTaskReportController);

router.get(
  '/weekly-task-reports/:student_id/:academic_year',
  workController.getWeeklyTaskReportsByStudentYearController
);

router.get(
  '/weekly-task-reports/:student_id/:academic_year/:week_no',
  workController.getWeeklyTaskReportByKeysController
);

router.get('/work/get/:id', workController.GetWorkReportByIdController);

module.exports = router;
