const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public")); // serve frontend

// ===== MongoDB Connection =====
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ DB Error:", err));

// ===== Schemas =====
const Contact = mongoose.model("Contact", {
  name: String,
  email: String,
  message: String,
  date: { type: Date, default: Date.now },
});

const Project = mongoose.model("Project", {
  title: String,
  description: String,
  tech: [String],
  github: String,
  live: String,
});

// ===== API Routes =====

// Get all projects
app.get("/api/projects", async (req, res) => {
  const projects = await Project.find();
  res.json(projects);
});

// Add a project (admin use)
app.post("/api/projects", async (req, res) => {
  const project = await Project.create(req.body);
  res.json(project);
});

// Submit contact form
app.post("/api/contact", async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message)
      return res.status(400).json({ error: "All fields required" });

    await Contact.create({ name, email, message });
    res.json({ success: true, message: "Message saved!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// View all messages (applicants)
app.get("/api/contacts", async (req, res) => {
  const contacts = await Contact.find().sort({ date: -1 });
  res.json(contacts);
});

// Fallback: serve frontend
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));