const { validationResult } = require("express-validator");
const mongoose = require("mongoose");
const Application = require("../models/Application");

const allowedFields = ["company", "role", "status", "appliedDate", "followUpDate", "notes"];

// Common error handler
const handleError = (res, error) => {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  console.error("Application Error:", error.message);
  return res.status(500).json({ message: "Server error" });
};

// Keep only the fields a user is allowed to set
const pickFields = (body) => {
  const data = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
};

const createApplication = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const application = await Application.create({ ...pickFields(req.body), user: req.userId });
    return res.status(201).json({ message: "Application created successfully", application });
  } catch (error) {
    return handleError(res, error);
  }
};

const getApplications = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { status, search } = req.query;
    const filter = { user: req.userId };
    if (status) filter.status = status;

    if (search) {
      const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { company: { $regex: escaped, $options: "i" } },
        { role: { $regex: escaped, $options: "i" } }
      ];
    }

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

    const [applications, total] = await Promise.all([
      Application.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Application.countDocuments(filter)
    ]);

    return res.status(200).json({
      count: applications.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      applications
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid application ID" });
    }

    const application = await Application.findOne({ _id: id, user: req.userId });
    if (!application) return res.status(404).json({ message: "Application not found" });

    return res.status(200).json({ application });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateApplication = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid application ID" });
    }

    const body = req.body || {};
    const invalidFields = Object.keys(body).filter((field) => !allowedFields.includes(field));
    if (invalidFields.length > 0) {
      return res.status(400).json({ message: "Invalid fields provided", fields: invalidFields });
    }

    const updates = pickFields(body);
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid fields provided for update" });
    }

    const application = await Application.findOneAndUpdate(
      { _id: id, user: req.userId },
      updates,
      { new: true, runValidators: true }
    );
    if (!application) return res.status(404).json({ message: "Application not found" });

    return res.status(200).json({ message: "Application updated successfully", application });
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid application ID" });
    }

    const application = await Application.findOneAndDelete({ _id: id, user: req.userId });
    if (!application) return res.status(404).json({ message: "Application not found" });

    return res.status(200).json({ message: "Application deleted successfully" });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication
};