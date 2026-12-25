
const { GoogleGenAI } = require("@google/genai");
const puppeteer = require("puppeteer");

const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-3.8-flash";

// ===============================
// GOOGLE AI CLIENT
// ===============================

function getAIClient() {
    const apiKey = process.env.GOOGLE_GENAI_API_KEY?.trim();

    if (!apiKey) {
        throw new Error("GOOGLE_GENAI_API_KEY is missing.");
    }

    return new GoogleGenAI({ apiKey });
}

// ===============================
// INTERVIEW REPORT SCHEMA
// ===============================

const interviewReportSchema = {
    type: "OBJECT",
    properties: {
        title: { type: "STRING" },
        matchScore: { type: "NUMBER" },

        technicalQuestions: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    question: { type: "STRING" },
                    intention: { type: "STRING" },
                    answer: { type: "STRING" }
                },
                required: ["question", "intention", "answer"]
            }
        },

        behavioralQuestions: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    question: { type: "STRING" },
                    intention: { type: "STRING" },
                    answer: { type: "STRING" }
                },
                required: ["question", "intention", "answer"]
            }
        },

        skillGaps: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    skill: { type: "STRING" },
                    severity: {
                        type: "STRING",
                        enum: ["low", "medium", "high"]
                    }
                },
                required: ["skill", "severity"]
            }
        },

        preparationPlan: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    day: { type: "INTEGER" },
                    focus: {
                        type: "ARRAY",
                        items: { type: "STRING" }
                    },
                    task: {
                        type: "ARRAY",
                        items: { type: "STRING" }
                    }
                },
                required: ["day", "focus", "task"]
            }
        }
    },

    required: [
        "title",
        "matchScore",
        "technicalQuestions",
        "behavioralQuestions",
        "skillGaps",
        "preparationPlan"
    ]
};

// ===============================
// ADVANCED ATS ANALYSIS SCHEMA
// ===============================

const atsAnalysisSchema = {
    type: "OBJECT",
    properties: {
        atsScore: {
            type: "NUMBER"
        },

        keywordAnalysis: {
            type: "OBJECT",
            properties: {
                matchedKeywords: {
                    type: "ARRAY",
                    items: { type: "STRING" }
                },
                missingKeywords: {
                    type: "ARRAY",
                    items: { type: "STRING" }
                },
                importantKeywords: {
                    type: "ARRAY",
                    items: { type: "STRING" }
                }
            },
            required: [
                "matchedKeywords",
                "missingKeywords",
                "importantKeywords"
            ]
        },

        skillAnalysis: {
            type: "OBJECT",
            properties: {
                matchedSkills: {
                    type: "ARRAY",
                    items: { type: "STRING" }
                },
                missingSkills: {
                    type: "ARRAY",
                    items: { type: "STRING" }
                },
                transferableSkills: {
                    type: "ARRAY",
                    items: { type: "STRING" }
                }
            },
            required: [
                "matchedSkills",
                "missingSkills",
                "transferableSkills"
            ]
        },

        sectionAnalysis: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    section: { type: "STRING" },
                    status: {
                        type: "STRING",
                        enum: [
                            "good",
                            "needs_improvement",
                            "missing"
                        ]
                    },
                    feedback: { type: "STRING" }
                },
                required: [
                    "section",
                    "status",
                    "feedback"
                ]
            }
        },

        strengths: {
            type: "ARRAY",
            items: { type: "STRING" }
        },

        weaknesses: {
            type: "ARRAY",
            items: { type: "STRING" }
        },

        improvementSuggestions: {
            type: "ARRAY",
            items: { type: "STRING" }
        },

        formattingChecks: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    check: { type: "STRING" },
                    status: {
                        type: "STRING",
                        enum: ["pass", "warning", "fail"]
                    },
                    feedback: { type: "STRING" }
                },
                required: [
                    "check",
                    "status",
                    "feedback"
                ]
            }
        }
    },

    required: [
        "atsScore",
        "keywordAnalysis",
        "skillAnalysis",
        "sectionAnalysis",
        "strengths",
        "weaknesses",
        "improvementSuggestions",
        "formattingChecks"
    ]
};

// ===============================
// GEMINI RETRY HANDLER
// ===============================

async function generateWithRetry(prompt, config = {}) {
    const ai = getAIClient();
    const maxRetries = 3;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        const startTime = Date.now();

        try {
            console.log(
                `[AI] Model: ${MODEL_NAME}; attempt: ${attempt}/${maxRetries}`
            );

            const response = await ai.models.generateContent({
                model: MODEL_NAME,
                contents: prompt,
                config
            });

            console.log(
                `[TIMING] Gemini API: ${(
                    (Date.now() - startTime) / 1000
                ).toFixed(2)} seconds`
            );

            if (!response.text) {
                throw new Error("Gemini returned an empty response.");
            }

            return response;

        } catch (error) {
            const elapsed = (
                (Date.now() - startTime) / 1000
            ).toFixed(2);

            const status = error.status || error.statusCode || "unknown";
            const message = error.message || "Unknown Gemini API error";

            console.error("[AI ERROR]", {
                model: MODEL_NAME,
                attempt,
                status,
                elapsedSeconds: elapsed,
                message
            });

            const temporary =
                status === 429 ||
                status === 500 ||
                status === 502 ||
                status === 503 ||
                status === 504 ||
                message.includes("429") ||
                message.includes("500") ||
                message.includes("502") ||
                message.includes("503") ||
                message.includes("504") ||
                message.includes("UNAVAILABLE") ||
                message.toLowerCase().includes("high demand") ||
                message.toLowerCase().includes("timeout");

            if (!temporary || attempt === maxRetries) {
                throw error;
            }

            const retryDelay = 1000 * Math.pow(2, attempt - 1);

            console.log(
                `[AI] Retrying after ${retryDelay / 1000} second(s).`
            );

            await new Promise(resolve => setTimeout(resolve, retryDelay));
        }
    }

    throw new Error("AI request failed.");
}

// ===============================
// INTERVIEW REPORT GENERATION
// ===============================

async function generateInterviewReport({
    resume,
    selfDescription,
    jobDescription
}) {
    if (!resume || !jobDescription?.trim()) {
        throw new Error(
            "Resume text and job description are required."
        );
    }

    const prompt = `
You are an expert career coach and technical interviewer.

Analyze the candidate's resume against the job description.

RESUME:
${resume}

CANDIDATE DESCRIPTION:
${selfDescription || "Not provided"}

JOB DESCRIPTION:
${jobDescription}

Return a useful and honest report.

Instructions:
- Extract the job title.
- Calculate matchScore from 0 to 100 using evidence in the resume.
- Generate exactly 5 technical questions with answers and intentions.
- Generate exactly 5 behavioral questions with answers and intentions.
- Identify relevant skill gaps and assign low, medium, or high severity.
- Create a 7-day preparation plan.
- Each plan item must include day, focus array, and task array.
- Do not invent qualifications or experience.
`;

    const response = await generateWithRetry(prompt, {
        responseMimeType: "application/json",
        responseSchema: interviewReportSchema
    });

    let report;

    try {
        report = JSON.parse(response.text);
    } catch {
        throw new Error(
            "Gemini returned invalid JSON for the interview report."
        );
    }

    report.matchScore = Math.max(
        0,
        Math.min(100, Number(report.matchScore) || 0)
    );

    return report;
}

// ===============================
// ADVANCED ATS ANALYSIS
// ===============================

async function generateATSAnalysis({
    resume,
    jobDescription
}) {
    if (!resume || !jobDescription?.trim()) {
        throw new Error(
            "Resume text and job description are required."
        );
    }

    const prompt = `
You are an expert ATS resume analyst and career consultant.

Analyze the candidate's resume against the provided job description.

RESUME:
${resume}

JOB DESCRIPTION:
${jobDescription}

Your tasks:

1. Calculate an estimated ATS compatibility score from 0 to 100.
2. Identify keywords present in both resume and job description.
3. Identify important job keywords missing from the resume.
4. Identify critical keywords required by the job.
5. Analyze matched technical and professional skills.
6. Identify relevant missing skills.
7. Identify transferable skills supported by the resume.
8. Review these resume sections:
   - Contact Information
   - Professional Summary
   - Technical Skills
   - Work Experience
   - Projects
   - Education
   - Certifications

9. Identify resume strengths.
10. Identify resume weaknesses.
11. Provide practical resume improvement suggestions.
12. Check resume readability and formatting indicators.

Scoring guidance:

- Relevant skills and qualifications: 30 points
- Job keyword coverage: 25 points
- Relevant projects and experience: 20 points
- Resume section completeness: 15 points
- Readability and ATS-friendly structure: 10 points

Rules:

- Score must be between 0 and 100.
- Be honest and evidence-based.
- Never invent candidate qualifications.
- Do not assume a missing section is present.
- Distinguish missing information from confirmed lack of experience.
- Do not recommend adding a skill unless supported by candidate evidence.
- Missing keywords must be relevant to the job description.
- Formatting checks must be based on extracted text only.
- Do not claim to visually inspect the original PDF.
- ATS score is an estimated compatibility score, not a guaranteed score from a real ATS.
- Return valid JSON matching the required schema.
`;

    const response = await generateWithRetry(prompt, {
        responseMimeType: "application/json",
        responseSchema: atsAnalysisSchema
    });

    let analysis;

    try {
        analysis = JSON.parse(response.text);
    } catch {
        throw new Error(
            "Gemini returned invalid JSON for ATS analysis."
        );
    }

    analysis.atsScore = Math.max(
        0,
        Math.min(100, Number(analysis.atsScore) || 0)
    );

    return analysis;
}

// ===============================
// HTML TO PDF GENERATION
// ===============================

async function generatedPdfFromHtml(htmlContent) {
    let browser;

    try {
        browser = await puppeteer.launch({
            headless: true,
            args: [
                "--no-sandbox",
                "--disable-setuid-sandbox"
            ]
        });

        const page = await browser.newPage();

        await page.setContent(htmlContent, {
            waitUntil: "networkidle0"
        });

        const pdfBuffer = await page.pdf({
            format: "A4",
            printBackground: true
        });

        return Buffer.from(pdfBuffer);

    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

// ===============================
// AI RESUME PDF GENERATION
// ===============================

async function generateResumePdf({
    resume,
    selfDescription,
    jobDescription
}) {
    if (!resume || !jobDescription?.trim()) {
        throw new Error(
            "Resume text and job description are required."
        );
    }

    const prompt = `
Create a professional, ATS-friendly resume as a complete HTML document.

CANDIDATE RESUME / DETAILS:
${resume}

ADDITIONAL DESCRIPTION:
${selfDescription || "Not provided"}

TARGET JOB DESCRIPTION:
${jobDescription}

Requirements:
- Use clean, professional styling suitable for A4 printing.
- Use semantic HTML and embedded CSS.
- Keep the content truthful; do not invent degrees, jobs, dates, or skills.
- Tailor wording to the target job where supported by the provided details.
- Return JSON only in the form {"html":"complete HTML document"}.
`;

    const response = await generateWithRetry(prompt, {
        responseMimeType: "application/json",
        responseSchema: {
            type: "OBJECT",
            properties: {
                html: { type: "STRING" }
            },
            required: ["html"]
        }
    });

    let result;

    try {
        result = JSON.parse(response.text);
    } catch {
        throw new Error(
            "Gemini returned invalid JSON for the resume."
        );
    }

    if (
        typeof result.html !== "string" ||
        !result.html.toLowerCase().includes("<html")
    ) {
        throw new Error(
            "Gemini did not return a valid HTML resume."
        );
    }

    return generatedPdfFromHtml(result.html);
}

// ===============================
// EXPORT SERVICES
// ===============================

module.exports = {
    generateInterviewReport,
    generateATSAnalysis,
    generateResumePdf
};
