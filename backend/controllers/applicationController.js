
const { validationResult } = require("express-validator");
const mongoose = require("mongoose");
const Application = require("../models/Application");

const allowedFields = [
  "company",
  "role",
  "status",
  "appliedDate",
  "followUpDate",
  "notes"
];

// Create application
const createApplication = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array()
      });
    }

    const {
      company,
      role,
      status,
      appliedDate,
      followUpDate,
      notes
    } = req.body;

    const application = await Application.create({
      user: req.userId,
      company,
      role,
      status,
      appliedDate,
      followUpDate,
      notes
    });

    return res.status(201).json({
      message: "Application created successfully",
      application
    });

  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: error.message
      });
    }

    console.error("Create Application Error:", error.message);

    return res.status(500).json({
      message: "Server error while creating application"
    });
  }
};


// Get all applications
const getApplications = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array()
      });
    }

    const { status, search } = req.query;

    const filter = {
      user: req.userId
    };

    if (status) {
      filter.status = status;
    }

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { company: { $regex: escapedSearch, $options: "i" } },
        { role: { $regex: escapedSearch, $options: "i" } }
      ];
    }

    const applications = await Application.find(filter).sort({
      createdAt: -1
    });

    return res.status(200).json({
      count: applications.length,
      applications
    });

  } catch (error) {
    console.error("Get Applications Error:", error.message);

    return res.status(500).json({
      message: "Server error while fetching applications"
    });
  }
};


// Get application by ID
const getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid application ID"
      });
    }

    const application = await Application.findOne({
      _id: id,
      user: req.userId
    });

    if (!application) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    return res.status(200).json({
      application
    });

  } catch (error) {
    console.error("Get Application Error:", error.message);

    return res.status(500).json({
      message: "Server error while fetching application"
    });
  }
};


// Update application
const updateApplication = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array()
      });
    }

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid application ID"
      });
    }

    // Reject fields that are not allowed
    const invalidFields = Object.keys(req.body).filter(
      field => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        message: "Invalid fields provided",
        fields: invalidFields
      });
    }

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update"
      });
    }

    const application = await Application.findOneAndUpdate(
      {
        _id: id,
        user: req.userId
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!application) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    return res.status(200).json({
      message: "Application updated successfully",
      application
    });

  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: error.message
      });
    }

    console.error("Update Application Error:", error.message);

    return res.status(500).json({
      message: "Server error while updating application"
    });
  }
};


// Delete application
const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid application ID"
      });
    }

    const application = await Application.findOneAndDelete({
      _id: id,
      user: req.userId
    });

    if (!application) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    return res.status(200).json({
      message: "Application deleted successfully"
    });

  } catch (error) {
    console.error("Delete Application Error:", error.message);

    return res.status(500).json({
      message: "Server error while deleting application"
    });
  }
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication
};
