const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// ================= MYSQL CONNECTION =================
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "swift_wheels",
});

db.connect((err) => {
  if (err) {
    console.log("❌ DB CONNECTION ERROR:", err);
  } else {
    console.log("✅ MySQL Connected");
  }
});

// ================= TEST ROUTE =================
app.get("/", (req, res) => {
  res.send("🚗 Server is running fine");
});

// ================= GET ALL VEHICLES =================
app.get("/vehicles", (req, res) => {
  db.query("SELECT * FROM vehicles", (err, result) => {
    if (err) {
      console.log("❌ GET ERROR:", err);
      return res.status(500).json({ error: err });
    }

    res.json(result);
  });
});

// ================= ADD VEHICLE =================
app.post("/vehicles", (req, res) => {
  console.log("📩 REQUEST BODY:", req.body);

  const { name, model, status } = req.body;

  if (!name || !model) {
    return res.status(400).json({
      message: "❌ Name and model are required",
      received: req.body,
    });
  }

  const finalStatus = status || "active";

  const sql =
    "INSERT INTO vehicles (name, model, status) VALUES (?, ?, ?)";

  db.query(sql, [name, model, finalStatus], (err, result) => {
    if (err) {
      console.log("❌ INSERT ERROR:", err);
      return res.status(500).json({ error: err });
    }

    res.json({
      message: "✅ Vehicle added successfully",
      id: result.insertId,
    });
  });
});

// ================= UPDATE VEHICLE =================
app.put("/vehicles/:id", (req, res) => {
  const { id } = req.params;
  const { name, model, status } = req.body;

  const sql =
    "UPDATE vehicles SET name=?, model=?, status=? WHERE id=?";

  db.query(sql, [name, model, status, id], (err, result) => {
    if (err) {
      console.log("❌ UPDATE ERROR:", err);
      return res.status(500).json({ error: err });
    }

    res.json({ message: "✅ Vehicle updated" });
  });
});

// ================= DELETE VEHICLE =================
app.delete("/vehicles/:id", (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM vehicles WHERE id=?", [id], (err, result) => {
    if (err) {
      console.log("❌ DELETE ERROR:", err);
      return res.status(500).json({ error: err });
    }

    res.json({ message: "✅ Vehicle deleted" });
  });
});

// ================= START SERVER =================
app.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});