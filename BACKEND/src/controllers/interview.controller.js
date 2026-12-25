const pdfParse = require("pdf-parse");

const InterviewReport = require("../models/interviewReport.model");

const {
  generateInterviewReport,
  generateATSAnalysis,
  generateResumePdf,
} = require("../services/ai.services");

// ========================================
// GENERATE INTERVIEW + ATS REPORT
// ========================================

const generateInterviewReportController = async (req, res) => {
  try {
    const { selfDescription, jobDescription } = req.body;

    // Check uploaded resume
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload your resume PDF.",
      });
    }

    // Check job description
    if (!jobDescription || !jobDescription.trim()) {
      return res.status(400).json({
        success: false,
        message: "Job description is required.",
      });
    }

    // Extract text from PDF resume
    let resumeContent;

    try {
      const parsedPDF = await pdfParse(req.file.buffer);
      resumeContent = parsedPDF.text;
    } catch (pdfError) {
      console.error("Resume PDF parsing error:", pdfError);

      return res.status(400).json({
        success: false,
        message: "Unable to read resume PDF. Please upload a valid PDF.",
      });
    }

    // Check extracted resume text
    if (!resumeContent || !resumeContent.trim()) {
      return res.status(400).json({
        success: false,
        message: "No readable text found in resume PDF.",
      });
    }

    // Generate interview report and ATS analysis
    const [interviewReport, atsAnalysis] = await Promise.all([
      generateInterviewReport({
        resume: resumeContent,
        selfDescription: selfDescription || "",
        jobDescription,
      }),

      generateATSAnalysis({
        resume: resumeContent,
        jobDescription,
      }),
    ]);

    // Save report and ATS analysis in MongoDB
    const savedReport = await InterviewReport.create({
      user: req.user.id,
      resume: resumeContent,
      selfDescription: selfDescription || "",
      jobDescription,

      ...interviewReport,

      atsAnalysis,
    });

    return res.status(201).json({
      success: true,
      message: "Interview and ATS report generated successfully.",
      interviewReport: savedReport,
    });
  } catch (error) {
    console.error("Generate Interview Report Error:", error);

    if (
      error.message &&
      (
        error.message.includes("temporarily unavailable") ||
        error.message.includes("high demand") ||
        error.message.includes("503") ||
        error.message.includes("429")
      )
    ) {
      return res.status(503).json({
        success: false,
        message:
          "AI service is temporarily unavailable. Please try again later.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to generate interview and ATS report.",
      error: error.message,
    });
  }
};

// ========================================
// GET SINGLE INTERVIEW REPORT
// ========================================

const getInterviewReportController = async (req, res) => {
  try {
    const { interviewId } = req.params;

    const interviewReport = await InterviewReport.findOne({
      _id: interviewId,
      user: req.user.id,
    });

    if (!interviewReport) {
      return res.status(404).json({
        success: false,
        message: "Interview report not found.",
      });
    }

    return res.status(200).json({
      success: true,
      interviewReport,
    });
  } catch (error) {
    console.error("Get Interview Report Error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid interview report ID.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to fetch interview report.",
      error: error.message,
    });
  }
};

// ========================================
// GET ALL INTERVIEW REPORTS
// ========================================

const getAllInterviewReportsController = async (req, res) => {
  try {
    const interviewReports = await InterviewReport.find({
      user: req.user.id,
    })
      .select("-resume -selfDescription -jobDescription")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: interviewReports.length,
      interviewReports,
    });
  } catch (error) {
    console.error("Get All Interview Reports Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch interview reports.",
      error: error.message,
    });
  }
};

// ========================================
// DELETE INTERVIEW REPORT
// ========================================

const deleteInterviewReportController = async (req, res) => {
  try {
    const { interviewId } = req.params;

    const interviewReport = await InterviewReport.findOneAndDelete({
      _id: interviewId,
      user: req.user.id,
    });

    if (!interviewReport) {
      return res.status(404).json({
        success: false,
        message: "Interview report not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Interview report deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Interview Report Error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid interview report ID.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete interview report.",
      error: error.message,
    });
  }
};

// ========================================
// GENERATE RESUME PDF
// ========================================

const generateResumePdfController = async (req, res) => {
  try {
    const { interviewId } = req.params;

    const interviewReport = await InterviewReport.findOne({
      _id: interviewId,
      user: req.user.id,
    });

    if (!interviewReport) {
      return res.status(404).json({
        success: false,
        message: "Interview report not found.",
      });
    }

    const pdfBuffer = await generateResumePdf({
      resume: interviewReport.resume,
      selfDescription: interviewReport.selfDescription,
      jobDescription: interviewReport.jobDescription,
    });

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=resume.pdf",
    });

    return res.send(pdfBuffer);
  } catch (error) {
    console.error("Generate Resume PDF Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate resume PDF.",
      error: error.message,
    });
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {
  generateInterviewReportController,
  getInterviewReportController,
  getAllInterviewReportsController,
  deleteInterviewReportController,
  generateResumePdfController,
};