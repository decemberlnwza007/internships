const Course = require('./../models/courseModel');

exports.GetCourseController = async (req, res) => {
    try {
        const course = await Course.getCourse();

        res.status(200).json(course);
    } catch (error) {
        console.error(error);
    }
}

exports.CreateCourseController = async (req, res) => {
  try {
    const newCourse = await Course.createCourse(req.body);
    res.status(201).json(newCourse);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'failed to create course' });
  }
};