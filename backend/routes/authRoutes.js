
const express = require("express");
const router = express.Router();
const { body } = require("express-validator");

const { signup, login } = require("../controllers/authController");

router.post(
  "/signup",

  // Validate name
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required"),

  // Validate email
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email"),

  // Validate password
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long"),

  // Call signup controller
  signup
);

// Login API
router.post(
  "/login",

  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email"),

  body("password")
    .notEmpty()
    .withMessage("Password is required"),

  login
);

module.exports = router;
