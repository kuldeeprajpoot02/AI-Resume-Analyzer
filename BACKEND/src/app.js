
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();

// ========================================
// REQUEST DEBUG LOGGER
// ========================================

app.use((req, res, next) => {
    console.log(
        `[REQUEST] ${req.method} ${req.originalUrl} | Origin: ${req.headers.origin || "unknown"}`
    );

    next();
});

// ========================================
// CORS CONFIGURATION
// ========================================

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:5176",
    "http://localhost:5177",
    "http://localhost:5178",

    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://127.0.0.1:5175",
    "http://127.0.0.1:5176",
    "http://127.0.0.1:5177",
    "http://127.0.0.1:5178",

    "http://localhost:3000",

    // Vercel Production Frontend
    "https://ai-resume-analyzer-mu-sand.vercel.app",
];

app.use(
    cors({
        origin: function (origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            console.log("CORS blocked origin:", origin);

            return callback(new Error("Not allowed by CORS"));
        },

        credentials: true,

        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS",
        ],

        allowedHeaders: [
            "Content-Type",
            "Authorization",
        ],
    })
);

// ========================================
// MIDDLEWARE
// ========================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ========================================
// HEALTH CHECK
// ========================================

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "AI Resume Analyzer backend is running",
    });
});

// ========================================
// AUTH ROUTES
// ========================================

app.use("/api/auth", require("./routes/auth.routes"));

// ========================================
// INTERVIEW ROUTES
// ========================================

app.use("/api/interview", require("./routes/interview.routes"));

// ========================================
// 404 HANDLER
// ========================================

app.use((req, res) => {
    console.log("Route not found:", req.method, req.originalUrl);

    res.status(404).json({
        success: false,
        message: "API route not found",
    });
});

// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use((err, req, res, next) => {
    console.error("Global Backend Error:", err.message);

    if (res.headersSent) {
        return next(err);
    }

    res.status(err.status || 500).json({
        success: false,
        message: "Internal server error",
    });
});

// ========================================
// EXPORT APP
// ========================================

module.exports = app;
