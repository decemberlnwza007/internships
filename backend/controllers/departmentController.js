const Department = require('./../models/departmentModel');

exports.GetDepartmentController = async (req, res) => {
    try {
        const department = await Department.getDepartment();

        res.json(department);
    } catch (error) {
        console.error(error);
    }
}