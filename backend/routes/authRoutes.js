const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const rateLimit = require("express-rate-limit");

const { signup, login } = require("../controllers/authController");

// Allow only 5 login requests per IP in 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: { message: "Too many login attempts. Try again later." },
});

router.post(
  "/signup",

  // Validate name
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ max: 50 })
    .withMessage("Name cannot exceed 50 characters"),

  // Validate email
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email")
    .isLength({ max: 100 })
    .withMessage("Email cannot exceed 100 characters"),

    // Validate password
  body("password")
    .isString()
    .withMessage("Password must be text")
    .bail()
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long")
    .custom((value) => Buffer.byteLength(value) <= 72)
    .withMessage("Password is too long"),

  signup
);

// Login API
router.post(
  "/login",
  loginLimiter,

  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email"),

    body("password")
    .isString()
    .withMessage("Password must be text")
    .bail()
    .notEmpty()
    .withMessage("Password is required")
    .custom((value) => Buffer.byteLength(value) <= 72)
    .withMessage("Password is too long"),

  login
);

module.exports = router;