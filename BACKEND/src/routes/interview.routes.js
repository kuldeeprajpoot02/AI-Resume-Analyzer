const express = require("express");
const router = express.Router();

const multer = require("multer");

const {
  generateInterviewReportController,
  getInterviewReportController,
  getAllInterviewReportsController,
  deleteInterviewReportController,
  generateResumePdfController,
} = require("../controllers/interview.controller");

const { authUser } = require("../middlewares/auth.middleware");

// ========================================
// MULTER CONFIGURATION
// ========================================

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 3 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF resume files are allowed."));
    }
  },
});

// ========================================
// INTERVIEW + ATS REPORT ROUTES
// ========================================

// Generate Interview Report + ATS Analysis
router.post(
  "/",
  authUser,
  upload.single("resume"),
  generateInterviewReportController
);

// Get all reports
router.get(
  "/",
  authUser,
  getAllInterviewReportsController
);

// Get single report
router.get(
  "/:interviewId",
  authUser,
  getInterviewReportController
);

// Delete report
router.delete(
  "/:interviewId",
  authUser,
  deleteInterviewReportController
);

// Generate resume PDF
router.get(
  "/:interviewId/resume-pdf",
  authUser,
  generateResumePdfController
);

// ========================================
// EXPORT ROUTER
// ========================================

module.exports = router;