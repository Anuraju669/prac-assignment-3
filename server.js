const express = require("express");
const fs = require("fs-extra");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_FILE = path.join(__dirname, "data", "tasks.json");

// Middleware
app.use(cors());
app.use(express.json());

// Ensure tasks.json exists
fs.ensureFileSync(DATA_FILE);
if (!fs.existsSync(DATA_FILE)) {
  fs.writeJsonSync(DATA_FILE, []);
}

// ✅ Task 1: Create a new task (POST)
app.post("/api/tasks", async (req, res) => {
  try {
    const { title, description, priority } = req.body;

    // Validation
    if (!title || !priority) {
      return res.status(400).json({ error: "Title and priority are required" });
    }

    const validPriorities = ["low", "medium", "high", "urgent"];
    if (!validPriorities.includes(priority)) {
      return res.status(400).json({ error: "Invalid priority value" });
    }

    // Create new task
    const newTask = {
      taskId: "TASK-" + Date.now(),
      title,
      description: description || "",
      priority,
      status: "pending",
      createdAt: new Date().toISOString()
    };

    // Save to file
    let tasks = await fs.readJson(DATA_FILE);
    tasks.push(newTask);
    await fs.writeJson(DATA_FILE, tasks, { spaces: 2 });

    res.status(201).json(newTask);
  } catch (error) {
    res.status(500).json({ error: "Failed to create task" });
  }
});

// ✅ Task 2: Get all tasks (GET)
app.get("/api/tasks", async (req, res) => {
  try {
    const tasks = await fs.readJson(DATA_FILE);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: "Failed to read tasks" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
