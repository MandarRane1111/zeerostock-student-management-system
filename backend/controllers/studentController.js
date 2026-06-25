const pool = require('../config/db');

const createStudent = async (req, res) => {
    try {
        const { first_name, last_name, email } = req.body;

        if (!first_name || !last_name || !email) {
            return res.status(400).json({ error: "All fields are required" });
        }

        const query = `
            INSERT INTO students (first_name, last_name, email) 
            VALUES ($1, $2, $3) 
            RETURNING *;
        `;
        
        const newStudent = await pool.query(query, [first_name, last_name, email]);
        res.status(201).json(newStudent.rows[0]);

    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ error: "Email already exists" });
        }
        res.status(500).json({ error: "Server error creating student" });
    }
};

const getAllStudents = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const dataQuery = `SELECT * FROM students ORDER BY id DESC LIMIT $1 OFFSET $2;`;
        const studentResult = await pool.query(dataQuery, [limit, offset]);

        const countResult = await pool.query(`SELECT COUNT(*) FROM students;`);
        const totalRecords = parseInt(countResult.rows[0].count);
        const totalPages = Math.ceil(totalRecords / limit);

        res.json({
            data: studentResult.rows,
            meta: {
                total_records: totalRecords,
                current_page: page,
                total_pages: totalPages,
                limit: limit
            }
        });

    } catch (error) {
        res.status(500).json({ error: "Server error fetching students" });
    }
};

const getStudentById = async (req, res) => {
    try {
        const { id } = req.params;

        const studentQuery = `SELECT * FROM students WHERE id = $1;`;
        const studentResult = await pool.query(studentQuery, [id]);

        if (studentResult.rows.length === 0) {
            return res.status(404).json({ error: "Student record not found" });
        }

        const marksQuery = `SELECT id, subject_name, score, exam_date FROM marks WHERE student_id = $1;`;
        const marksResult = await pool.query(marksQuery, [id]);

        const studentInfo = studentResult.rows[0];
        studentInfo.marks = marksResult.rows;

        res.json(studentInfo);

    } catch (error) {
        res.status(500).json({ error: "Server error retrieving specific profile" });
    }
};

const updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { first_name, last_name, email } = req.body;

        const updateQuery = `
            UPDATE students 
            SET first_name = $1, last_name = $2, email = $3 
            WHERE id = $4 
            RETURNING *;
        `;
        const result = await pool.query(updateQuery, [first_name, last_name, email, id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "No student profile matches that ID" });
        }

        res.json(result.rows[0]);

    } catch (error) {
        res.status(500).json({ error: "Server error updating profile details" });
    }
};

const deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;

        const deleteQuery = `DELETE FROM students WHERE id = $1 RETURNING *;`;
        const result = await pool.query(deleteQuery, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Student profile not found" });
        }

        res.json({ message: "Student record and associated marks wiped successfully." });

    } catch (error) {
        res.status(500).json({ error: "Server error processing profile removal" });
    }
};

const addStudentMarks = async (req, res) => {
    try {
        const { id } = req.params;
        const { subject_name, score, exam_date } = req.body;

        if (!subject_name || score === undefined) {
            return res.status(400).json({ error: "Subject name and score are required" });
        }

        const query = `
            INSERT INTO marks (student_id, subject_name, score, exam_date)
            VALUES ($1, $2, $3, $4)
            RETURNING *;
        `;
        const result = await pool.query(query, [id, subject_name, score, exam_date || null]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Server error saving marks data" });
    }
};

module.exports = {
    createStudent,
    getAllStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
    addStudentMarks
};