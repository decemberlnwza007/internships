const db = require('./../config/db');

const getDepartment = async () => {
    try {
        const result = await db.query('SELECT * FROM department');

        return result.rows;
    } catch (error) {
        console.error(error);
    }
}

module.exports = {
    getDepartment
}