const db = require('../config/db');

const getStudentByDepartmentsIT = async () => {
    try {
        const result = await db.query(
            "SELECT * FROM students WHERE department = 'IT'"
        );
        return result.rows;
    } catch (err) {
        console.error(err);
        throw err;
    }
};

const getStudentByDepartmentsMecha = async () => {
    try {
        const result = await db.query(
            "SELECT * FROM students WHERE department = 'Mecha'"
        );
        return result.rows;
    } catch (err) {
        console.error(err);
        throw err;
    }
}

const getStudentDataById = async (student_code) => {
    try {
        const result = await db.query(
            'SELECT * FROM students WHERE student_code = $1',
            [student_code]
        );
        return result.rows[0];
    } catch (err) {
        console.error(err);
        throw err;
    }
}
 
module.exports = { getStudentByDepartmentsIT, getStudentByDepartmentsMecha, getStudentDataById };