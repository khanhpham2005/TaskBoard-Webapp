const pool = require("../database/db");

const validStatus = ["todo", "in_progress", "done"];
const validPriority = ["low", "medium", "high"];
const validCategory = ["personal", "study", "work", "shopping"];
const taskSelect = "SELECT tasks.*, CAST(UNIX_TIMESTAMP(completed_at) * 1000 AS UNSIGNED) AS completed_at_ms FROM tasks";

function validateTask(data, partial = false) {
  const errors = [];

  if (!partial || data.title !== undefined) {
    if (!data.title || !data.title.trim()) errors.push("Title is required");
  }

  if (data.status !== undefined && !validStatus.includes(data.status)) {
    errors.push("Status must be todo, in_progress, or done");
  }

  if (data.priority !== undefined && !validPriority.includes(data.priority)) {
    errors.push("Priority must be low, medium, or high");
  }

  if (data.category !== undefined && !validCategory.includes(data.category)) {
    errors.push("Category must be personal, study, work, or shopping");
  }

  return errors;
}

async function getTasks(req, res) {
  const { search, status, priority, category } = req.query;
  const values = [req.user.id];
  const clauses = ["user_id = ?"];

  if (search) {
    clauses.push("title LIKE ?");
    values.push(`%${search}%`);
  }

  if (status) {
    clauses.push("status = ?");
    values.push(status);
  }

  if (priority) {
    clauses.push("priority = ?");
    values.push(priority);
  }

  if (category) {
    clauses.push("category = ?");
    values.push(category);
  }

  try {
    const [tasks] = await pool.query(
      `${taskSelect} WHERE ${clauses.join(" AND ")} ORDER BY due_date IS NULL, due_date ASC, created_at DESC`,
      values
    );
    return res.json(tasks);
  } catch (error) {
    return res.status(500).json({ message: "Could not fetch tasks" });
  }
}

async function createTask(req, res) {
  const errors = validateTask(req.body);
  if (errors.length) return res.status(400).json({ message: errors[0] });

  const {
    title,
    description = "",
    status = "todo",
    priority = "medium",
    category = "personal",
    due_date = null
  } = req.body;

  try {
    const [result] = await pool.query(
      `INSERT INTO tasks (user_id, title, description, status, priority, category, due_date, completed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, IF(? = 'done', CURRENT_TIMESTAMP, NULL))`,
      [req.user.id, title.trim(), description, status, priority, category, due_date || null, status]
    );
    const [rows] = await pool.query(`${taskSelect} WHERE id = ? AND user_id = ?`, [
      result.insertId,
      req.user.id
    ]);
    return res.status(201).json(rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Could not create task" });
  }
}

async function updateTask(req, res) {
  const errors = validateTask(req.body, true);
  if (errors.length) return res.status(400).json({ message: errors[0] });

  const allowed = ["title", "description", "status", "priority", "category", "due_date"];
  const fields = allowed.filter((field) => req.body[field] !== undefined);

  if (!fields.length) {
    return res.status(400).json({ message: "No task fields provided" });
  }

  try {
    const [existingRows] = await pool.query("SELECT status FROM tasks WHERE id = ? AND user_id = ?", [
      req.params.id,
      req.user.id
    ]);

    if (!existingRows.length) {
      return res.status(404).json({ message: "Task not found" });
    }

    const assignments = fields.map((field) => `${field} = ?`);
    const values = fields.map((field) => (field === "due_date" ? req.body[field] || null : req.body[field]));

    if (req.body.status !== undefined && existingRows[0].status !== req.body.status) {
      assignments.push(req.body.status === "done" ? "completed_at = CURRENT_TIMESTAMP" : "completed_at = NULL");
    }

    values.push(req.params.id, req.user.id);

    const [result] = await pool.query(
      `UPDATE tasks SET ${assignments.join(", ")} WHERE id = ? AND user_id = ?`,
      values
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Task not found" });
    }

    const [rows] = await pool.query(`${taskSelect} WHERE id = ? AND user_id = ?`, [
      req.params.id,
      req.user.id
    ]);
    return res.json(rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Could not update task" });
  }
}

async function deleteTask(req, res) {
  try {
    const [result] = await pool.query("DELETE FROM tasks WHERE id = ? AND user_id = ?", [
      req.params.id,
      req.user.id
    ]);

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Task not found" });
    }

    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ message: "Could not delete task" });
  }
}

module.exports = { getTasks, createTask, updateTask, deleteTask };
