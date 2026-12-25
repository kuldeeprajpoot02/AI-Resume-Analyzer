
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import "../auth.form.scss";
import { resetPassword } from "../services/auth.api";

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!token) {
            setError("Invalid or missing password reset token.");
            return;
        }

        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await resetPassword(token, password);

            alert(
                response.message ||
                "Password reset successfully. Please login."
            );

            navigate("/login");
        } catch (err) {
            setError(
                err?.response?.data?.message ||
                "Password reset failed. The link may be expired or invalid."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main>
            <div className="form-container">
                <h1>Reset Password</h1>

                <p>Enter your new password below.</p>

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="password">New Password</label>

                        <input
                            type="password"
                            id="password"
                            name="password"
                            placeholder="Enter New Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="new-password"
                            minLength={8}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="confirmPassword">
                            Confirm New Password
                        </label>

                        <input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            placeholder="Confirm New Password"
                            value={confirmPassword}
                            onChange={(e) =>
                                setConfirmPassword(e.target.value)
                            }
                            autoComplete="new-password"
                            minLength={8}
                            required
                        />
                    </div>

                    {error && (
                        <p
                            role="alert"
                            style={{
                                color: "red",
                                marginTop: "10px",
                            }}
                        >
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="button primary-button"
                        disabled={loading}
                    >
                        {loading ? "Resetting..." : "Reset Password"}
                    </button>
                </form>

                <p>
                    <Link to="/login">Back to Login</Link>
                </p>
            </div>
        </main>
    );
};

export default ResetPassword;
