import { useState } from "react";
import { useNavigate } from "react-router-dom";
import schoolImg from "../../assets/schoolImg.jpg";
import { loginUser } from "../../services/authServices";
import "../../pages/auth/login.css";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
        role: "student"
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // HANDLE INPUT CHANGES
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // HANDLE ROLE SELECTION
    const handleRoleChange = (role) => {
        setFormData((prev) => ({
            ...prev,
            role
        }));

        setError("");
    };

    // HANDLE LOGIN
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        const { email, password, role } = formData;

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            // FIREBASE LOGIN + MONGODB VERIFICATION
            const user = await loginUser(
                email.trim(),
                password
            );

            //CHECK SELECTED ROLE
            if(user.role !== role){
                setError(`This account is registered as ${user.role}.Please select the correct role`)
                return
            }

            // NAVIGATE BASED ON USER ROLE
            navigate(`/${user.role}`);

        } catch (error) {
            console.error("Login Error:", error);

            const errorCode = error.code;

            if (
                errorCode === "auth/invalid-credential" ||
                errorCode === "auth/wrong-password" ||
                errorCode === "auth/user-not-found"
            ) {
                setError("Invalid email or password.");
            } else if (errorCode === "auth/too-many-requests") {
                setError("Too many attempts. Please try again later.");
            } else if (error.response?.status === 403) {
                setError(
                    error.response.data.message ||
                    "Your account is inactive or not registered."
                );
            } else {
                setError(
                    error.response?.data?.message ||
                    error.message ||
                    "Login failed. Please try again."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login">

            {/* LEFT SECTION */}
            <div className="login__left">

                <p className="capLogo">
                    <i className="fa-solid fa-graduation-cap"></i>
                </p>
                <h1>Smart School Connect</h1>
                <p>Learn • Connect • Grow</p>
                <img src={schoolImg} alt="school" />

            </div>

            {/* RIGHT SECTION */}
            <div className="login__right">

                <div className="login__container">
                    <h2>Welcome Back!</h2>
                    <p>Login to your account</p>

                    <form onSubmit={handleSubmit}>

                        <input
                            type="email"
                            name="email"
                            placeholder="✉︎ Email Address"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />

                        <input
                            type="password"
                            name="password"
                            placeholder="ꗃ Password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />

                        <label htmlFor="role">
                            Select Role:
                        </label>

                        <div className="btn__sec">

                            {["student", "teacher", "parent"].map((role) => (
                                <button
                                    key={role}
                                    type="button"
                                    className={
                                        formData.role === role ? "active" : ""
                                    }
                                    onClick={() => handleRoleChange(role)}
                                >
                                    {role.charAt(0).toUpperCase() + role.slice(1)}
                                </button>
                            ))}

                        </div>

                        {error && (
                            <p className="auth__error">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="btn"
                            disabled={loading}
                        >
                            {loading ? "Logging in..." : "Login"}
                        </button>

                    </form>

                    <p className="forgetpwd">
                        <a onClick={() => navigate("/forgetpwd")}>
                            Forget Password
                        </a>
                    </p>

                    <p className="link">
                        New User?{" "}
                        <span onClick={() => navigate("/signin")}>
                            Register here.
                        </span>
                    </p>

                </div>

            </div>

        </div>
    );
}

export default Login;