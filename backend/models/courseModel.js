const pool = require('./../config/db');

const getCourse = async () => {
  const result = await pool.query(`
    SELECT c.*,
           COALESCE(json_agg(cc.competency_text) FILTER (WHERE cc.id IS NOT NULL),'[]') AS competencies
    FROM courses c
    LEFT JOIN course_competencies cc ON cc.course_id = c.id
    GROUP BY c.id
    ORDER BY c.id DESC
  `);
  return result.rows;
};

const createCourse = async (course) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const {
      course_code,
      name_th,
      name_en,
      credits,
      theory,
      practice,
      description,
      competencies = []
    } = course;

    const result = await client.query(
      `INSERT INTO courses 
       (course_code, name_th, name_en, credits, theory, practice, description) 
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [course_code, name_th, name_en, credits, theory, practice, description]
    );

    const newCourse = result.rows[0];

    if (Array.isArray(competencies) && competencies.length) {
      for (const comp of competencies.filter(Boolean)) {
        await client.query(
          `INSERT INTO course_competencies (course_id, competency_text) VALUES ($1,$2)`,
          [newCourse.id, comp]
        );
      }
    }

    await client.query('COMMIT');
    return { ...newCourse, competencies: competencies.filter(Boolean) };
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  getCourse,
  createCourse
};
