const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  let decoded;
  try {
    decoded = jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    // Reject tokens of deleted users
    if (!(await User.exists({ _id: decoded.userId }))) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.userId = decoded.userId;
    next();
  } catch (error) {
    console.error("Auth Error:", error.message);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = protect;