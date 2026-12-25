
import axios from "axios";

// ========================================
// API BASE URL
// ========================================

const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

// ========================================
// AXIOS INSTANCE
// ========================================

const authApi = axios.create({
    baseURL: `${API_URL}/api/auth`,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 15000,
});

// ========================================
// API ERROR HANDLER
// ========================================

const handleApiError = (error, apiName) => {
    console.error(`${apiName} API ERROR`);
    console.error("Error Message:", error.message);
    console.error("Error Code:", error.code);
    console.error("Error Status:", error.response?.status);
    console.error("Error Response:", error.response?.data);

    if (error.code === "ECONNABORTED") {
        console.error("Request Timeout: Backend did not respond in time.");
    }

    if (!error.response) {
        console.error(
            "Network Error: Backend unreachable or CORS/request connection failed."
        );
    }

    throw error;
};

// ========================================
// REGISTER
// ========================================

export const register = async (userData) => {
    try {
        const response = await authApi.post("/register", userData);
        return response.data;
    } catch (error) {
        handleApiError(error, "REGISTER");
    }
};

// ========================================
// LOGIN
// ========================================

export const login = async (credentials) => {
    try {
        const response = await authApi.post("/login", credentials);
        return response.data;
    } catch (error) {
        handleApiError(error, "LOGIN");
    }
};

// ========================================
// LOGOUT
// ========================================

export const logout = async () => {
    try {
        const response = await authApi.get("/logout");
        return response.data;
    } catch (error) {
        handleApiError(error, "LOGOUT");
    }
};

// ========================================
// GET CURRENT USER
// ========================================

export const getMe = async () => {
    try {
        const response = await authApi.get("/get-me");
        return response.data;
    } catch (error) {
        handleApiError(error, "GET CURRENT USER");
    }
};

// ========================================
// FORGOT PASSWORD
// ========================================

export const forgotPassword = async (email) => {
    try {
        const normalizedEmail = email.trim().toLowerCase();

        console.log("FORGOT PASSWORD FUNCTION CALLED");
        console.log("API URL:", `${API_URL}/api/auth/forgot-password`);
        console.log("Sending forgot password request...");

        const response = await authApi.post("/forgot-password", {
            email: normalizedEmail,
        });

        console.log("FORGOT PASSWORD STATUS:", response.status);
        console.log("FORGOT PASSWORD RESPONSE:", response.data);

        return response.data;
    } catch (error) {
        handleApiError(error, "FORGOT PASSWORD");
    }
};

// ========================================
// RESET PASSWORD
// ========================================

export const resetPassword = async (token, password) => {
    try {
        console.log("RESET PASSWORD REQUEST STARTED");

        const response = await authApi.post("/reset-password", {
            token,
            password,
        });

        console.log("RESET PASSWORD STATUS:", response.status);
        console.log("RESET PASSWORD RESPONSE:", response.data);

        return response.data;
    } catch (error) {
        handleApiError(error, "RESET PASSWORD");
    }
};

// ========================================
// EXPORT API
// ========================================

export default authApi;
