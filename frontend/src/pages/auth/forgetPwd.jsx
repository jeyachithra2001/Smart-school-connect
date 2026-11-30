import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { resetPassword } from "../../services/authServices";

function ForgetPwd() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // HANDLE EMAIL INPUT
    const handleChange = (e) => {
        setEmail(e.target.value);
        setError("");
        setSuccess("");
    };

    // HANDLE PASSWORD RESET
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        setLoading(true);
        try {
            const result = await resetPassword(email.trim())
            if (result.success) {
                setSuccess(result.message)
            } else {
                setError(result.message)
            }
        } catch (error) {
            console.error("Password Reset Error:", error);

            if (error.code === "auth/user-not-found") {
                setError("No account found with this email address.");
            } else if (error.code === "auth/invalid-email") {
                setError("Please enter a valid email address.");
            } else if (error.code === "auth/too-many-requests") {
                setError("Too many requests. Please try again later.");
            } else {
                setError(
                    error.message ||
                    "Unable to send reset link. Please try again."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="forget__section">

            <h1>Reset Your Password</h1>

            <div className="forget__container">

                <p className="forget__container__p">
                    Forgotten Your Password? Enter your Email address
                    below and we'll email instructions for setting a new one.
                </p>

                <form onSubmit={handleSubmit}>

                    <label htmlFor="email">
                        Email Address
                    </label>

                    <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={handleChange}
                        required
                    />

                    {error && (
                        <p className="auth__error">
                            {error}
                        </p>
                    )}

                    {success && (
                        <p className="auth__success">
                            {success}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Sending..."
                            : "Reset my Password"}
                    </button>

                </form>

                <p className="backToSignin">
                    Back to{" "}
                    <span onClick={() => navigate("/")}>
                        Login
                    </span>
                </p>

            </div>

        </div>
    );
}

export default ForgetPwd;