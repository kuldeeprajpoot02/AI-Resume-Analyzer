
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");

const User = require("../models/user.model");
const PasswordReset = require("../models/passwordReset.model");

// ========================================
// EMAIL TRANSPORTER
// ========================================

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",

    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },

    logger: true,
    debug: false,
});

// ========================================
// FORGOT PASSWORD
// ========================================

const forgotPasswordController = async (req, res) => {
    try {
        console.log("========================================");
        console.log("FORGOT PASSWORD REQUEST RECEIVED");
        console.log("========================================");

        const email = req.body.email?.trim().toLowerCase();

        if (!email) {
            console.log("Forgot Password: Email missing.");

            return res.status(400).json({
                success: false,
                message: "Email is required.",
            });
        }

        console.log("Forgot Password: Email received.");

        const user = await User.findOne({ email });

        if (!user) {
            console.log("Forgot Password: Account not found.");

            return res.status(200).json({
                success: true,
                message:
                    "If an account exists with this email, a reset link will be sent.",
            });
        }

        console.log("Forgot Password: Account found.");
        console.log("Forgot Password: Preparing reset token.");

        await PasswordReset.deleteMany({
            user: user._id,
        });

        const resetToken = crypto.randomBytes(32).toString("hex");

        const tokenHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        await PasswordReset.create({
            user: user._id,
            tokenHash,
            expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        });

        const frontendURL = process.env.FRONTEND_URL;

        if (!frontendURL) {
            throw new Error("FRONTEND_URL is not configured.");
        }

        const resetLink =
            `${frontendURL.replace(/\/$/, "")}/reset-password?token=${resetToken}`;

        console.log("Forgot Password: Reset token stored.");
        console.log("Forgot Password: Starting SMTP email send.");

        console.log("SMTP Host:", process.env.SMTP_HOST);
        console.log("SMTP Port:", process.env.SMTP_PORT || 587);
        console.log("SMTP Secure:", process.env.SMTP_SECURE);
        console.log("SMTP User configured:", Boolean(process.env.SMTP_USER));
        console.log("SMTP Password configured:", Boolean(process.env.SMTP_PASS));
        console.log("SMTP From configured:", Boolean(process.env.SMTP_FROM));

        const mailResult = await transporter.sendMail({
            from: process.env.SMTP_FROM || process.env.SMTP_USER,
            to: user.email,

            subject: "Reset Your AI Resume Analyzer Password",

            html: `
                <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:25px">
                    <h2>Password Reset Request</h2>

                    <p>We received a request to reset your account password.</p>

                    <p>Click the button below to create a new password.</p>

                    <a href="${resetLink}"
                       style="display:inline-block;background:#2563eb;color:white;padding:12px 22px;text-decoration:none;border-radius:8px">
                       Reset Password
                    </a>

                    <p>This link expires in 15 minutes.</p>

                    <p>If you did not request this, you can safely ignore this email.</p>
                </div>
            `,
        });

        console.log("========================================");
        console.log("FORGOT PASSWORD SMTP RESULT");
        console.log("========================================");

        console.log("SMTP Send Completed:", true);
        console.log("Message ID:", mailResult.messageId);
        console.log("Accepted Recipients:", mailResult.accepted);
        console.log("Rejected Recipients:", mailResult.rejected);
        console.log("Pending Recipients:", mailResult.pending);

        if (mailResult.rejected && mailResult.rejected.length > 0) {
            console.error("SMTP rejected one or more recipients.");
        }

        console.log("Forgot Password: Controller completed.");

        return res.status(200).json({
            success: true,
            message:
                "If an account exists with this email, a reset link will be sent.",
        });

    } catch (error) {
        console.error("========================================");
        console.error("FORGOT PASSWORD SMTP ERROR");
        console.error("========================================");

        console.error("Error Message:", error.message);
        console.error("Error Code:", error.code || "Not provided");
        console.error("SMTP Command:", error.command || "Not provided");
        console.error("SMTP Response:", error.response || "Not provided");

        return res.status(500).json({
            success: false,
            message: "Unable to process password reset request.",
        });
    }
};

// ========================================
// RESET PASSWORD
// ========================================

const resetPasswordController = async (req, res) => {
    try {
        console.log("RESET PASSWORD REQUEST RECEIVED");

        const { token, password } = req.body;

        if (
            typeof token !== "string" ||
            typeof password !== "string" ||
            !token.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Reset token and new password are required.",
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long.",
            });
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const resetRecord = await PasswordReset.findOne({
            tokenHash,
            expiresAt: { $gt: new Date() },
        });

        if (!resetRecord) {
            console.log("Reset Password: Token invalid or expired.");

            return res.status(400).json({
                success: false,
                message: "Reset link is invalid or expired.",
            });
        }

        const user = await User.findById(resetRecord.user);

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Account not found.",
            });
        }

        user.password = await bcrypt.hash(password, 12);

        await user.save();

        await PasswordReset.deleteMany({
            user: user._id,
        });

        console.log("Reset Password: Password updated successfully.");

        return res.status(200).json({
            success: true,
            message:
                "Password reset successfully. You can now login with your new password.",
        });

    } catch (error) {
        console.error("Reset Password Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to reset password.",
        });
    }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {
    forgotPasswordController,
    resetPasswordController,
};
