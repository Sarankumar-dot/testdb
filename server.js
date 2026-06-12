require("dotenv").config();

const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");

const app = express();

const PORT = process.env.port || 3000;

app.use(express.json());
app.use(cors());

let db;

// Connect Railway MySQL
async function connectDB() {
  try {
    db = await mysql.createPool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,

      connectionLimit: 10,
    });

    console.log("Database Connected");
  } catch (e) {
    console.log(e.message);
  }
}

connectDB();

// ====================================
// Test Database Connection
// ====================================

app.get("/testdb", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM students");

    res.status(200).json({
      message: "Database Connected Successfully",
      data: rows,
    });
  } catch (e) {
    res.status(500).json({
      message: e.message,
    });
  }
});

// ====================================
// Add Student
// ====================================

app.post("/addStudent", async (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({
      message: "Name and Email are required",
    });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO students(name,email) VALUES(?,?)",
      [name, email],
    );

    res.status(201).json({
      message: "Student Added Successfully",
      studentId: result.insertId,
    });
  } catch (e) {
    res.status(500).json({
      message: e.message,
    });
  }
});

// ====================================
// Get All Students
// ====================================

app.get("/students", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM students");

    res.status(200).json(rows);
  } catch (e) {
    res.status(500).json({
      message: e.message,
    });
  }
});

// ====================================
// Get Student By ID
// ====================================

app.get("/students/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query("SELECT * FROM students WHERE id = ?", [id]);

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Student Not Found",
      });
    }

    res.status(200).json(rows[0]);
  } catch (e) {
    res.status(500).json({
      message: e.message,
    });
  }
});

// ====================================
// Server
// ====================================

app.listen(PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
