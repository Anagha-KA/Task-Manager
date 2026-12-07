const mongoose = require("mongoose");
const Task = require("../models/Task");

const validStatuses = ["Pending", "Completed"];

function validateTaskFields(body, { partial = false } = {}) {
  const fields = {};

  if (!partial || Object.hasOwn(body, "title")) {
    if (typeof body.title !== "string") {
      return { error: "Title is required" };
    }

    const title = body.title.trim();
    if (!title || title.length > 120) {
      return { error: "Title must be between 1 to 120 characters" };
    }
    fields.title = title;
  }

  if (!partial || Object.hasOwn(body, "description")) {
    const description = body.description ?? "";
    if (typeof description !== "string" || description.length > 2000) {
      return { error: "Description must be 2000 characters or fewer" };
    }
    fields.description = description.trim();
  }

  if (Object.hasOwn(body, "status")) {
    if (!validStatuses.includes(body.status)) {
      return { error: "Status must be Pending or Completed" };
    }
    fields.status = body.status;
  } else if (!partial) {
    fields.status = "Pending";
  }

  return { fields };
}

async function listTasks(req, res, next) {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ tasks });
  } catch (error) {
    next(error);
  }
}

async function createTask(req, res, next) {
  try {
    const { fields, error } = validateTaskFields(req.body);
    if (error) return res.status(400).json({ message: error });

    const task = await Task.create({ ...fields, user: req.user._id });
    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
}

async function updateTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const { fields, error } = validateTaskFields(req.body, { partial: true });
    if (error) return res.status(400).json({ message: error });
    if (Object.keys(fields).length === 0) {
      return res.status(400).json({ message: "Provide at least one field to update" });
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: fields },
      { new: true, runValidators: true }
    );

    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ task });
  } catch (error) {
    next(error);
  }
}

async function deleteTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (error) {
    next(error);
  }
}

module.exports = { listTasks, createTask, updateTask, deleteTask };