import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import API from "../api/axiosConfig";
import "./Login.css";

function ForgotPassword() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const initialType =
        searchParams.get("type") === "hospital" ? "hospital" : "donor";

    const [userType, setUserType] = useState(initialType);
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const basePath = userType === "hospital" ? "/hospitals" : "/donors";
    const loginPath =
        userType === "hospital" ? "/hospital-login" : "/donor-login";

    const handleSendOtp = async (e) => {
        e.preventDefault();
        const trimmedEmail = email.trim();
        if (!trimmedEmail) {
            setError("Please enter your email address");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const res = await API.post(`${basePath}/forgot-password`, {
                email: trimmedEmail,
            });

            if (res.data.success) {
                setSuccess(res.data.message || "OTP sent to your email");
                setStep(2);
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to send reset OTP"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        const trimmedEmail = email.trim();
        const trimmedOtp = otp.trim();
        const trimmedPassword = newPassword.trim();

        if (!trimmedOtp || !trimmedPassword || !confirmPassword.trim()) {
            setError("Please fill all fields");
            return;
        }

        if (trimmedPassword.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        if (trimmedPassword !== confirmPassword.trim()) {
            setError("Passwords do not match");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const res = await API.post(`${basePath}/reset-password`, {
                email: trimmedEmail,
                otp: trimmedOtp,
                newPassword: trimmedPassword,
            });

            if (res.data.success) {
                setSuccess(
                    res.data.message || "Password reset successful! Redirecting..."
                );
                setTimeout(() => {
                    navigate(loginPath, { replace: true });
                }, 1500);
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to reset password"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <form
                className="login-box"
                onSubmit={step === 1 ? handleSendOtp : handleResetPassword}
            >
                <h1>🔐 Forgot Password</h1>

                {error && <p className="error-message">{error}</p>}
                {success && <p className="success-message">{success}</p>}

                {step === 1 ? (
                    <>
                        <select
                            value={userType}
                            onChange={(e) => {
                                setUserType(e.target.value);
                                setError("");
                            }}
                        >
                            <option value="donor">Donor Account</option>
                            <option value="hospital">Hospital Account</option>
                        </select>

                        <input
                            type="email"
                            placeholder="Registered Email Address"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setError("");
                            }}
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? "Sending OTP..." : "Send Reset OTP"}
                        </button>
                    </>
                ) : (
                    <>
                        <input
                            type="text"
                            placeholder="Enter 6-digit OTP"
                            value={otp}
                            onChange={(e) => {
                                setOtp(e.target.value);
                                setError("");
                            }}
                            maxLength={6}
                            required
                        />

                        <div className="password-box">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="New Password (min 6 chars)"
                                value={newPassword}
                                onChange={(e) => {
                                    setNewPassword(e.target.value);
                                    setError("");
                                }}
                                required
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "🙈" : "👁️"}
                            </button>
                        </div>

                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Confirm New Password"
                            value={confirmPassword}
                            onChange={(e) => {
                                setConfirmPassword(e.target.value);
                                setError("");
                            }}
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? "Resetting..." : "Reset Password"}
                        </button>

                        <button
                            type="button"
                            className="secondary-btn"
                            onClick={() => {
                                setStep(1);
                                setError("");
                                setSuccess("");
                            }}
                        >
                            Change Email / Resend OTP
                        </button>
                    </>
                )}

                <p>
                    Remember your password?{" "}
                    <Link to={loginPath}>Back to Login</Link>
                </p>
            </form>
        </div>
    );
}

export default ForgotPassword;
