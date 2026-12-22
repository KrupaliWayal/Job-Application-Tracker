
const express = require("express");
const router = express.Router();
const { body, query } = require("express-validator");

const protect = require("../middleware/authMiddleware");

const {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication
} = require("../controllers/applicationController");

const validStatuses = [
  "Applied",
  "Interview",
  "Offer",
  "Rejected"
];

// Create validation
const createValidation = [
  body("company")
    .trim()
    .notEmpty()
    .withMessage("Company name is required")
    .isLength({ max: 100 })
    .withMessage("Company name cannot exceed 100 characters"),

  body("role")
    .trim()
    .notEmpty()
    .withMessage("Job role is required")
    .isLength({ max: 100 })
    .withMessage("Job role cannot exceed 100 characters"),

  body("status")
    .optional()
    .isIn(validStatuses)
    .withMessage("Invalid application status"),

  body("appliedDate")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("Invalid applied date"),

  body("followUpDate")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("Invalid follow-up date"),

  body("notes")
    .optional()
    .isString()
    .withMessage("Notes must be a string")
    .isLength({ max: 1000 })
    .withMessage("Notes cannot exceed 1000 characters")
];

// Update validation
const updateValidation = [
  body("company")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Company name cannot be empty")
    .isLength({ max: 100 })
    .withMessage("Company name cannot exceed 100 characters"),

  body("role")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Job role cannot be empty")
    .isLength({ max: 100 })
    .withMessage("Job role cannot exceed 100 characters"),

  body("status")
    .optional()
    .isIn(validStatuses)
    .withMessage("Invalid application status"),

  body("appliedDate")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("Invalid applied date"),

  body("followUpDate")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("Invalid follow-up date"),

  body("notes")
    .optional()
    .isString()
    .withMessage("Notes must be a string")
    .isLength({ max: 1000 })
    .withMessage("Notes cannot exceed 1000 characters")
];

// Create application
router.post(
  "/",
  protect,
  createValidation,
  createApplication
);

// Get all applications with filters
router.get(
  "/",
  protect,
  [
    query("status")
      .optional()
      .isIn(validStatuses)
      .withMessage("Invalid application status"),

    query("search")
      .optional()
      .isString()
      .isLength({ max: 100 })
      .withMessage("Search cannot exceed 100 characters")
  ],
  getApplications
);

// Get one application
router.get("/:id", protect, getApplicationById);

// Update application
router.put(
  "/:id",
  protect,
  updateValidation,
  updateApplication
);

// Delete application
router.delete("/:id", protect, deleteApplication);

module.exports = router;
