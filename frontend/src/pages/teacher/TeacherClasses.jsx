import { useEffect, useState } from "react";
import { createTeacherClass, getTeacherClasses } from "../../services/classServices";
import "./TeacherClasses.css";

function TeacherClasses() {
    const [classes, setClasses] = useState([]);

    const [formData, setFormData] = useState({
        className: "",
        section: "A"
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // FETCH CLASSES
    const fetchClasses = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getTeacherClasses();
            setClasses(response.classes || []);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to load classes"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClasses();
    }, []);

    // HANDLE INPUT
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // CREATE CLASS
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const response = await createTeacherClass(formData);

            setSuccess(response.message || "Class created successfully");

            setFormData({
                className: "",
                section: "A"
            });

            await fetchClasses();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to create class"
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="teacher-classes">

            <div className="teacher-classes__header">
                <h2>My Classes</h2>
                <p>Create and manage your classes</p>
            </div>

            {/* CREATE CLASS FORM */}
            <div className="teacher-classes__form">
                <h3>Create New Class</h3>

                <form onSubmit={handleSubmit}>

                    <div className="teacher-classes__field">
                        <label>Class Name</label>

                        <input
                            type="text"
                            name="className"
                            placeholder="Example: Class 5"
                            value={formData.className}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="teacher-classes__field">
                        <label>Section</label>

                        <select
                            name="section"
                            value={formData.section}
                            onChange={handleChange}
                        >
                            <option value="A">Section A</option>
                            <option value="B">Section B</option>
                            <option value="C">Section C</option>
                            <option value="D">Section D</option>
                        </select>
                    </div>

                    <button type="submit" disabled={saving}>
                        {saving ? "Creating..." : "Create Class"}
                    </button>

                </form>

                {error && <p className="teacher-classes__error">{error}</p>}
                {success && <p className="teacher-classes__success">{success}</p>}
            </div>

            {/* CLASS LIST */}
            <div className="teacher-classes__list">
                <h3>Created Classes</h3>

                {loading ? (
                    <p>Loading classes...</p>
                ) : classes.length === 0 ? (
                    <p>No classes created yet.</p>
                ) : (
                    <div className="teacher-classes__grid">
                        {classes.map((item) => (
                            <div className="teacher-classes__card" key={item._id}>
                                <h4>{item.className}</h4>
                                <p>Section: {item.section}</p>
                                <p>Students: {item.students?.length || 0}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </div>
    );
}

export default TeacherClasses;