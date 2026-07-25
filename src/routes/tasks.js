const express = require("express");
const router = express.Router();
const taskService = require("../services/taskService");
const {
  validateCreateTask,
  validateUpdateTask,
} = require("../utils/validators");

// Returning task statistics like total todo, done and overdue tasks.
router.get("/stats", (req, res) => {
  const stats = taskService.getStats();
  res.json(stats);
});

// Fetch all tasks.
// Supports filtering by status and pagination.
router.get("/", (req, res) => {
  const { status, page, limit } = req.query;

  if (status) {
    const tasks = taskService.getByStatus(status);
    return res.json(tasks);
  }

  if (page !== undefined || limit !== undefined) {
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const tasks = taskService.getPaginated(pageNum, limitNum);
    return res.json(tasks);
  }

  res.json(taskService.getAll());
});

// Creating a new task after validating the request body.
router.post("/", (req, res) => {
  const error = validateCreateTask(req.body);

  if (error) {
    return res.status(400).json({ error });
  }

  const task = taskService.create(req.body);

  res.status(201).json(task);
});

// Updating an existing task.
router.put("/:id", (req, res) => {
  const error = validateUpdateTask(req.body);

  if (error) {
    return res.status(400).json({ error });
  }

  const task = taskService.update(req.params.id, req.body);

  if (!task) {
    return res.status(404).json({
      error: "Task not found",
    });
  }

  res.json(task);
});

// Delete a task.
router.delete("/:id", (req, res) => {
  const deleted = taskService.remove(req.params.id);

  if (!deleted) {
    return res.status(404).json({
      error: "Task not found",
    });
  }

  res.status(204).send();
});

// Assigning a task to a user.
// Keeping the validation simple because this endpoint
// only accepts one field.
router.patch("/:id/assign", (req, res) => {
  const { assignee } = req.body;

  if (
    typeof assignee !== "string" ||
    assignee.trim() === ""
  ) {
    return res.status(400).json({
      error: "assignee must be a non-empty string",
    });
  }

  const task = taskService.assignTask(
    req.params.id,
    assignee.trim()
  );

  if (!task) {
    return res.status(404).json({
      error: "Task not found",
    });
  }

  if (task.error) {
    return res.status(400).json(task);
  }

  res.json(task);
});

// Mark a task as completed.
router.patch("/:id/complete", (req, res) => {
  const task = taskService.completeTask(req.params.id);

  if (!task) {
    return res.status(404).json({
      error: "Task not found",
    });
  }

  res.json(task);
});

module.exports = router;