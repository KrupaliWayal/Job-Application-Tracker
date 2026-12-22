
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: [100, "Company name cannot exceed 100 characters"]
    },

    role: {
      type: String,
      required: [true, "Job role is required"],
      trim: true,
      maxlength: [100, "Job role cannot exceed 100 characters"]
    },

    status: {
      type: String,
      enum: {
        values: ["Applied", "Interview", "Offer", "Rejected"],
        message: "Invalid application status"
      },
      default: "Applied",
      required: true
    },

    appliedDate: {
      type: Date,
      default: Date.now
    },

    followUpDate: {
      type: Date,
      default: null
    },

    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
      default: ""
    }
  },
  {
    timestamps: true
  }
);

const Application = mongoose.model("Application", applicationSchema);

module.exports = Application;
