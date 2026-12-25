
const express = require("express");

const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const {
    forgotPasswordController,
    resetPasswordController,
} = require("../controllers/passwordReset.controller");

const authRouter = express.Router();

// ========================================
// REGISTER
// ========================================

authRouter.post(
    "/register",
    authController.registerUserController
);

// ========================================
// LOGIN
// ========================================

authRouter.post(
    "/login",
    authController.loginUserController
);

// ========================================
// LOGOUT
// ========================================

authRouter.get(
    "/logout",
    authController.logoutUserController
);

// ========================================
// FORGOT PASSWORD
// ========================================

authRouter.post(
    "/forgot-password",
    (req, res, next) => {
        console.log("================================");
        console.log("FORGOT PASSWORD API HIT");
        console.log("Email received:", req.body?.email);
        console.log("Request method:", req.method);
        console.log("Request path:", req.originalUrl);
        console.log("================================");

        next();
    },
    forgotPasswordController
);

// ========================================
// RESET PASSWORD
// ========================================

authRouter.post(
    "/reset-password",
    (req, res, next) => {
        console.log("RESET PASSWORD API HIT");
        next();
    },
    resetPasswordController
);

// ========================================
// GET CURRENT USER
// ========================================

authRouter.get(
    "/get-me",
    authMiddleware.authUser,
    authController.getMeController
);

// ========================================
// UPDATE PROFILE
// ========================================

authRouter.put(
    "/update-profile",
    authMiddleware.authUser,
    authController.updateProfileController
);

module.exports = authRouter;
