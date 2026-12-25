
import { useState } from "react";
import { Link } from "react-router-dom";
import "../auth.form.scss";
import { forgotPassword } from "../services/auth.api";

const API_URL = (
    import.meta.env.VITE_API_URL ||
    "https://ai-resume-analyzer-j5vh.onrender.com"
).replace(/\/+$/, "");

const FORGOT_PASSWORD_URL = `${API_URL}/api/auth/forgot-password`;

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [debugInfo, setDebugInfo] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");
        setDebugInfo("");

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        try {
            setLoading(true);

            setDebugInfo(
                `Sending request to: ${FORGOT_PASSWORD_URL}`
            );

            const response = await forgotPassword(email.trim());

            setMessage(
                response?.message ||
                "If your email is registered, a password reset link will be sent."
            );

            setDebugInfo(
                "API Request Successful."
            );

        } catch (err) {
            console.error("Forgot Password Error:", err);

            const status = err?.response?.status;
            const backendMessage = err?.response?.data?.message;
            const errorMessage = err?.message;

            setError(
                backendMessage ||
                errorMessage ||
                "Unknown error occurred."
            );

            setDebugInfo(
                `Request Failed.
Status: ${status || "No response from backend"}
Error: ${errorMessage || "Unknown"}
API: ${FORGOT_PASSWORD_URL}`
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <main>
            <div className="form-container">
                <h1>Forgot Password</h1>

                <p>
                    Enter your registered email address to receive a
                    password reset link.
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="email">Email</label>

                        <input
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    {message && (
                        <p
                            role="status"
                            style={{
                                color: "green",
                                marginTop: "15px",
                            }}
                        >
                            {message}
                        </p>
                    )}

                    {error && (
                        <p
                            role="alert"
                            style={{
                                color: "red",
                                marginTop: "15px",
                                overflowWrap: "anywhere",
                            }}
                        >
                            {error}
                        </p>
                    )}

                    {debugInfo && (
                        <pre
                            style={{
                                marginTop: "15px",
                                padding: "12px",
                                background: "#f3f4f6",
                                color: "#111827",
                                fontSize: "12px",
                                whiteSpace: "pre-wrap",
                                overflowWrap: "anywhere",
                                borderRadius: "8px",
                            }}
                        >
                            {debugInfo}
                        </pre>
                    )}

                    <button
                        type="submit"
                        className="button primary-button"
                        disabled={loading}
                    >
                        {loading ? "Sending..." : "Send Reset Link"}
                    </button>
                </form>

                <p>
                    Remember your password? <Link to="/login">Login</Link>
                </p>
            </div>
        </main>
    );
};

export default ForgotPassword;
