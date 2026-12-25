
const mongoose = require("mongoose");

// ===============================
// INTERVIEW QUESTION SCHEMA
// ===============================

const questionSchema = new mongoose.Schema(
    {
        question: {
            type: String,
            required: true
        },

        intention: {
            type: String,
            default: ""
        },

        answer: {
            type: String,
            default: ""
        }
    },
    {
        _id: true
    }
);

// ===============================
// SKILL GAP SCHEMA
// ===============================

const skillGapSchema = new mongoose.Schema(
    {
        skill: {
            type: String,
            required: true
        },

        severity: {
            type: String,
            enum: ["low", "medium", "high"],
            default: "medium"
        }
    },
    {
        _id: true
    }
);

// ===============================
// PREPARATION PLAN SCHEMA
// ===============================

const preparationPlanSchema = new mongoose.Schema(
    {
        day: {
            type: Number,
            required: true
        },

        focus: {
            type: [String],
            default: []
        },

        task: {
            type: [String],
            default: []
        }
    },
    {
        _id: true
    }
);

// ===============================
// ATS KEYWORD ANALYSIS
// ===============================

const keywordAnalysisSchema = new mongoose.Schema(
    {
        matchedKeywords: {
            type: [String],
            default: []
        },

        missingKeywords: {
            type: [String],
            default: []
        },

        importantKeywords: {
            type: [String],
            default: []
        }
    },
    {
        _id: false
    }
);

// ===============================
// ATS SKILL ANALYSIS
// ===============================

const skillAnalysisSchema = new mongoose.Schema(
    {
        matchedSkills: {
            type: [String],
            default: []
        },

        missingSkills: {
            type: [String],
            default: []
        },

        transferableSkills: {
            type: [String],
            default: []
        }
    },
    {
        _id: false
    }
);

// ===============================
// RESUME SECTION ANALYSIS
// ===============================

const sectionAnalysisSchema = new mongoose.Schema(
    {
        section: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: [
                "good",
                "needs_improvement",
                "missing"
            ],
            default: "needs_improvement"
        },

        feedback: {
            type: String,
            default: ""
        }
    },
    {
        _id: true
    }
);

// ===============================
// ATS FORMATTING CHECKS
// ===============================

const formattingCheckSchema = new mongoose.Schema(
    {
        check: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: ["pass", "warning", "fail"],
            default: "warning"
        },

        feedback: {
            type: String,
            default: ""
        }
    },
    {
        _id: true
    }
);

// ===============================
// COMPLETE ATS ANALYSIS SCHEMA
// ===============================

const atsAnalysisSchema = new mongoose.Schema(
    {
        atsScore: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },

        keywordAnalysis: {
            type: keywordAnalysisSchema,
            default: () => ({})
        },

        skillAnalysis: {
            type: skillAnalysisSchema,
            default: () => ({})
        },

        sectionAnalysis: {
            type: [sectionAnalysisSchema],
            default: []
        },

        strengths: {
            type: [String],
            default: []
        },

        weaknesses: {
            type: [String],
            default: []
        },

        improvementSuggestions: {
            type: [String],
            default: []
        },

        formattingChecks: {
            type: [formattingCheckSchema],
            default: []
        }
    },
    {
        _id: false
    }
);

// ===============================
// MAIN INTERVIEW REPORT MODEL
// ===============================

const interviewReportSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },

        resume: {
            type: String,
            required: true
        },

        selfDescription: {
            type: String,
            default: ""
        },

        jobDescription: {
            type: String,
            required: true
        },

        title: {
            type: String,
            default: "Interview Report"
        },

        matchScore: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },

        technicalQuestions: {
            type: [questionSchema],
            default: []
        },

        behavioralQuestions: {
            type: [questionSchema],
            default: []
        },

        skillGaps: {
            type: [skillGapSchema],
            default: []
        },

        preparationPlan: {
            type: [preparationPlanSchema],
            default: []
        },

        // Advanced ATS Analysis
        atsAnalysis: {
            type: atsAnalysisSchema,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "interviewReport",
    interviewReportSchema
);
