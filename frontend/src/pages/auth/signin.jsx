import { useState } from "react";
import { useNavigate } from "react-router-dom";
import schoolImg from "../../assets/schoolImg.jpg";
import "./Login.css"
import { registerUser } from "../../services/authServices";

function Signin() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "student",
        grade: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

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
    };

    // HANDLE SIGNUP
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const { name, email, password, confirmPassword, role, grade} = formData;

        if (!name.trim() || !email.trim() || !password) {
            setError("Please fill in all required fields.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        if (role === "student" && !grade.trim()) {
            setError("Please enter your grade");
            return;
        }

        try {
            setLoading(true);

            //CREATE FIREBASE ACCOUNT
            const result = await registerUser(
                email.trim(),
                password
            );

            if(!result.success){
                setError(result.message)
                return
            }

            //GET FIREBASE TOKEN
            const token = result.token

            //SAVE PROFILE IN MONGODB
            const response = await fetch(`${import.meta.env.VITE__API__URL}/auth/register`,{
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization : `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: name.trim(),
                    role,
                    grade:role === "student" ? grade : ""
                })
            })

            const data = await response.json()

            if(!response.ok){
                setError(data.message || "Profile registration failed")
                return
            }
            setSuccess(data.message)

            // Navigate to login after successful registration
            setTimeout(() => {
                navigate("/");
            }, 1200);

        } catch (error) {
            console.error("Registration Error:", error);

            setError(
                error.response?.data?.message ||
                error.message ||
                "Registration failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="signin">

            <div className="signin__left">

                <p className="capLogo">
                    <i className="fa-solid fa-graduation-cap"></i>
                </p>
                <h1>Smart School Connect</h1>
                <p>Learn • Connect • Grow</p>
                <img src={schoolImg} alt="school" />

            </div>

            <div className="signin__right">
                <div className="signin__container">
                    <h2>Create Account</h2>
                    <p>Welcome to Smart School Connect</p>

                    <form onSubmit={handleSubmit}>
                        <input
                            type="text"
                            name="name"
                            placeholder="Full name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />

                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />

                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />

                        <input
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirm Password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                        />

                        <label>Select Role:</label>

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

                        {formData.role === "student" && (
                            <input
                                type="text"
                                name="grade"
                                placeholder="Grade / Class"
                                value={formData.grade}
                                onChange={handleChange}
                            />
                        )}

                        {error && (
                            <p className="auth__error">{error}</p>
                        )}

                        {success && (
                            <p className="auth__success">{success}</p>
                        )}

                        <button
                            type="submit"
                            className="btn"
                            disabled={loading}
                        >
                            {loading ? "Creating Account..." : "Sign In"}
                        </button>

                    </form>

                    <p className="link">
                        Already have an account?{" "}
                        <span onClick={() => navigate("/")}>
                            Login
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Signin;