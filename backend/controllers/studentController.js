const Student = require('../models/studentModel');

const { DownloadDocFromTemplateAndContext } = require('./../utility/main');

exports.GetStudentByDepartments = async (req, res) => {
    try {
        const student = await Student.getStudentByDepartmentsIT();

        res.json(student);
    } catch (error) {
        console.error(error);
    }
}

exports.GetStudentByDepartmentsMecha = async (req, res) => {
    try {
        const student = await Student.getStudentByDepartmentsMecha();

        res.json(student);
    } catch (error) {
        console.error(error);
    }
}

exports.GetStudentDownloadPDF = async (req, res) => {
    try {
        const { id: student_code } = req.params;
        const student = await Student.getStudentDataById(student_code);
        
        DownloadDocFromTemplateAndContext(res, "template.docx", student, student_code)

    } catch (error) {
        console.error(error);
    }
}