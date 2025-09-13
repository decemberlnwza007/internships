const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const run = (client, text, params = []) => (client ?? db).query(text, params);

const getAllUsers = async (client) => {
  const r = await run(client, 'SELECT * FROM users ORDER BY id ASC');
  return r.rows;
};

const loginUser = async (student_id, password, client) => {
  const r = await run(client, 'SELECT * FROM users WHERE student_id = $1', [student_id]);
  if (r.rows.length === 0) throw new Error('ไม่พบผู้ใช้งานนี้');

  const user = r.rows[0];
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error('รหัสผ่านไม่ถูกต้อง');
  if (!user.isactive) throw new Error('บัญชีนี้ถูกปิดการใช้งาน');

  const token = jwt.sign({ id: user.id }, 'secretkey', { expiresIn: '1d' });
  return { user, token };
};

const getUserById = async (id, client) => {
  const r = await run(client, 'SELECT * FROM users WHERE id = $1', [id]);
  return r.rows[0];
};

const createUser = async (username, password, firstname, lastname, status, isactive, student_id, client) => {
  const hashed = await bcrypt.hash(password, 10);
  const r = await run(
    client,
    `INSERT INTO users (username, password, firstname, lastname, status, isactive, student_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [username, hashed, firstname, lastname, status, isactive, student_id]
  );
  return r.rows[0];
};

const updateUser = async (id, username, firstname, lastname, client) => {
  const r = await run(
    client,
    `UPDATE users SET username=$1, firstname=$2, lastname=$3, updated_at=now()
     WHERE id=$4 RETURNING *`,
    [username, firstname, lastname, id]
  );
  return r.rows[0];
};

const updateUserStatusDisable = async (id, client) => {
  const r = await run(client, 'UPDATE users SET isactive=0, updated_at=now() WHERE id=$1 RETURNING *', [id]);
  return r.rows[0];
};

const updateUserStatusEnable = async (id, client) => {
  const r = await run(client, 'UPDATE users SET isactive=1, updated_at=now() WHERE id=$1 RETURNING *', [id]);
  return r.rows[0];
};

const deleteUser = async (id, client) => {
  await run(client, 'DELETE FROM users WHERE id = $1', [id]);
};

const setProfileImage = async (userId, dataUrl, client) => {
  const r = await run(
    client,
    `UPDATE users SET profile_image=$1, updated_at=now()
     WHERE id=$2 RETURNING id, username, firstname, lastname, profile_image`,
    [dataUrl, userId]
  );
  return r.rows[0];
};

const getProfileImageByUserId = async (userId, client) => {
  const r = await run(client, 'SELECT profile_image FROM users WHERE id=$1', [userId]);
  return r.rows[0]?.profile_image ?? null;
};

const num = (v) => {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const baseCols = [
  'student_code','academic_year_th',
  'firstname_th','lastname_th',
  'firstname_en','lastname_en',
  'major','department','class_year',
  'last_term_gpa','cumulative_gpa',
  'citizen_id','idcard_issued_at','idcard_issued_date','idcard_expiry_date',
  'ethnicity','nationality','religion',
  'congenital_disease','regular_medication',
  'phone','mobile','fax','email',
  'school_name','internship_start','internship_end'
];

const buildParams = (d) => ([
  d.student_code, num(d.academic_year_th),
  d.firstname_th, d.lastname_th,
  d.firstname_en ?? null, d.lastname_en ?? null,
  d.major ?? null, d.department ?? null, num(d.class_year),
  num(d.last_term_gpa), num(d.cumulative_gpa),
  d.citizen_id ?? null, d.idcard_issued_at ?? null, d.idcard_issued_date ?? null, d.idcard_expiry_date ?? null,
  d.ethnicity ?? null, d.nationality ?? null, d.religion ?? null,
  d.congenital_disease ?? null, d.regular_medication ?? null,
  d.phone ?? null, d.mobile ?? null, d.fax ?? null, d.email ?? null,
  d.school_name ?? 'วิทยาลัยเทคนิคสมุทรสาคร', d.internship_start ?? null, d.internship_end ?? null
]);

const createStudentInsert = async (data, client) => {
  const params = buildParams(data);
  const placeholders = baseCols.map((_, i) => `$${i + 1}`).join(',');
  const sql = `
    INSERT INTO students (${baseCols.join(',')})
    VALUES (${placeholders})
    RETURNING (xmax = 0) AS inserted, *;
  `;
  const r = await run(client, sql, params);
  return r.rows[0];
};

const createStudentUpsertByCID = async (data, client) => {
  const params = buildParams(data);
  const placeholders = baseCols.map((_, i) => `$${i + 1}`).join(',');
  const sql = `
    INSERT INTO students (${baseCols.join(',')})
    VALUES (${placeholders})
    ON CONFLICT (citizen_id) DO UPDATE SET
      student_code=EXCLUDED.student_code,
      academic_year_th=EXCLUDED.academic_year_th,
      firstname_th=EXCLUDED.firstname_th,
      lastname_th=EXCLUDED.lastname_th,
      firstname_en=EXCLUDED.firstname_en,
      lastname_en=EXCLUDED.lastname_en,
      major=EXCLUDED.major,
      department=EXCLUDED.department,
      class_year=EXCLUDED.class_year,
      last_term_gpa=EXCLUDED.last_term_gpa,
      cumulative_gpa=EXCLUDED.cumulative_gpa,
      idcard_issued_at=EXCLUDED.idcard_issued_at,
      idcard_issued_date=EXCLUDED.idcard_issued_date,
      idcard_expiry_date=EXCLUDED.idcard_expiry_date,
      ethnicity=EXCLUDED.ethnicity,
      nationality=EXCLUDED.nationality,
      religion=EXCLUDED.religion,
      congenital_disease=EXCLUDED.congenital_disease,
      regular_medication=EXCLUDED.regular_medication,
      phone=EXCLUDED.phone,
      mobile=EXCLUDED.mobile,
      fax=EXCLUDED.fax,
      email=EXCLUDED.email,
      school_name=EXCLUDED.school_name,
      internship_start=EXCLUDED.internship_start,
      internship_end=EXCLUDED.internship_end,
      updated_at=now()
    RETURNING (xmax = 0) AS inserted, *;
  `;
  const r = await run(client, sql, params);
  return r.rows[0];
};

const createStudentUpsertByCode = async (data, client) => {
  const params = buildParams(data);
  const placeholders = baseCols.map((_, i) => `$${i + 1}`).join(',');
  const sql = `
    INSERT INTO students (${baseCols.join(',')})
    VALUES (${placeholders})
    ON CONFLICT (student_code) DO UPDATE SET
      academic_year_th=EXCLUDED.academic_year_th,
      firstname_th=EXCLUDED.firstname_th,
      lastname_th=EXCLUDED.lastname_th,
      firstname_en=EXCLUDED.firstname_en,
      lastname_en=EXCLUDED.lastname_en,
      major=EXCLUDED.major,
      department=EXCLUDED.department,
      class_year=EXCLUDED.class_year,
      last_term_gpa=EXCLUDED.last_term_gpa,
      cumulative_gpa=EXCLUDED.cumulative_gpa,
      citizen_id=EXCLUDED.citizen_id,
      idcard_issued_at=EXCLUDED.idcard_issued_at,
      idcard_issued_date=EXCLUDED.idcard_issued_date,
      idcard_expiry_date=EXCLUDED.idcard_expiry_date,
      ethnicity=EXCLUDED.ethnicity,
      nationality=EXCLUDED.nationality,
      religion=EXCLUDED.religion,
      congenital_disease=EXCLUDED.congenital_disease,
      regular_medication=EXCLUDED.regular_medication,
      phone=EXCLUDED.phone,
      mobile=EXCLUDED.mobile,
      fax=EXCLUDED.fax,
      email=EXCLUDED.email,
      school_name=EXCLUDED.school_name,
      internship_start=EXCLUDED.internship_start,
      internship_end=EXCLUDED.internship_end,
      updated_at=now()
    RETURNING (xmax = 0) AS inserted, *;
  `;
  const r = await run(client, sql, params);
  return r.rows[0];
};

const showAllStudent = async (client) => {
  const r = await run(client, 'SELECT * FROM students');
  return r.rows;
};

const createParentsInsert = async (student_id, data, client) => {
  const sql = `
    INSERT INTO parents (
      student_id, father_name, father_age, father_job, father_phone, father_address,
      mother_name, mother_age, mother_job, mother_phone, mother_address
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
    RETURNING *;
  `;
  const vals = [
    student_id,
    data.father_name, num(data.father_age), data.father_job, data.father_phone, data.father_address,
    data.mother_name, num(data.mother_age), data.mother_job, data.mother_phone, data.mother_address
  ];
  const r = await run(client, sql, vals);
  return r.rows[0];
};

const createStudentWorkReport = async (data, client) => {
  const sql = `
    INSERT INTO student_work_report (
      student_id, first_name, last_name, company_name, position, duties,
      tasks_matching_competency, other_tasks, problems, solutions, lessons_learned,
      work_image_1, work_image_2, mentor_first_name, mentor_last_name
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
    RETURNING *;
  `;
  const vals = [
    data.student_id, data.first_name, data.last_name, data.company_name, data.position, data.duties,
    data.tasks_matching_competency, data.other_tasks, data.problems, data.solutions, data.lessons_learned,
    data.work_image_1, data.work_image_2, data.mentor_first_name, data.mentor_last_name
  ];
  const r = await run(client, sql, vals);
  return r.rows[0];
};

module.exports = {
  getAllUsers,
  loginUser,
  getUserById,
  createUser,
  updateUser,
  updateUserStatusDisable,
  updateUserStatusEnable,
  deleteUser,
  setProfileImage,
  getProfileImageByUserId,

  createStudentInsert,
  createStudentUpsertByCID,
  createStudentUpsertByCode,
  showAllStudent,

  createParentsInsert,

  createStudentWorkReport
};
