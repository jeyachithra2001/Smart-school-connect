import { useEffect, useState } from "react";
import {
    getTeacherClasses, getTeacherHomework, createTeacherHomework, updateTeacherHomework, deleteTeacherHomework
} from "../../services/teacherHomeworkService";
import "./TeacherHomework.css";

function TeacherHomework() {
    const [homeworks, setHomeworks] = useState([]);
    const [classes, setClasses] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        classId: "",
        subject: "Mathematics",
        dueDate: ""
    });

    const [classFilter, setClassFilter] = useState("All");
    const [subjectFilter, setSubjectFilter] = useState("All");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // FETCH CLASSES AND HOMEWORK
    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [classResponse, homeworkResponse] =
                await Promise.all([
                    getTeacherClasses(),
                    getTeacherHomework()
                ]);

            setClasses(classResponse.classes || []);
            setHomeworks(homeworkResponse.homework || []);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to load homework"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // RESET FORM
    const resetForm = () => {
        setFormData({
            title: "",
            description: "",
            classId: "",
            subject: "Mathematics",
            dueDate: ""
        });

        setEditingId(null);
        setShowForm(false);
    };

    // HANDLE INPUT CHANGES
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // CREATE OR UPDATE HOMEWORK
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            if (editingId) {
                await updateTeacherHomework(editingId, formData);
            } else {
                await createTeacherHomework(formData);
            }

            await fetchData();
            resetForm();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to save homework"
            );
        } finally {
            setSaving(false);
        }
    };

    // EDIT HOMEWORK
    const handleEdit = (homework) => {
        setFormData({
            title: homework.title || "",
            description: homework.description || "",
            classId: homework.classId?._id || "",
            subject: homework.subject || "Mathematics",
            dueDate: homework.dueDate
                ? new Date(homework.dueDate)
                    .toISOString()
                    .slice(0, 10)
                : ""
        });

        setEditingId(homework._id);
        setShowForm(true);
    };

    // DELETE HOMEWORK
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this homework?"
        );

        if (!confirmed) return;

        try {
            setError("");

            await deleteTeacherHomework(id);
            await fetchData();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to delete homework"
            );
        }
    };

    // FILTER HOMEWORK
    const filteredHomeworks = homeworks.filter((homework) => {
        const matchesClass =
            classFilter === "All" ||
            homework.classId?._id === classFilter;

        const matchesSubject =
            subjectFilter === "All" ||
            homework.subject === subjectFilter;

        return matchesClass && matchesSubject;
    });

    // FORMAT DATE
    const formatDate = (date) => {
        return date
            ? new Date(date).toLocaleDateString()
            : "No deadline";
    };

    return (
        <div className="teacher__homework">

            <div className="teacher__homework__header">
                <div>
                    <h1 className="page-title">Manage Homework</h1>
                    <p>Create and manage student assignments</p>
                </div>

                <button
                    className="create__homework__btn"
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                    }}
                >
                    +  Create Homework
                </button>
            </div>

            {error && (
                <p className="homework__error">{error}</p>
            )}

            {/* HOMEWORK FORM */}
            {showForm && (
                <form
                    className="homework__form"
                    onSubmit={handleSubmit}
                >
                    <h2>
                        {editingId ? "Edit Homework" : "Create Homework"}
                    </h2>

                    <label>Homework Title</label>
                    <input type="text" name="title" value={formData.title} onChange={handleChange}
                        placeholder="Enter homework title" required/>

                    <label>Description</label>
                    <textarea name="description" value={formData.description} onChange={handleChange}
                        placeholder="Enter homework description"/>

                    <label>Class</label>
                    <select name="classId" value={formData.classId} onChange={handleChange} required>
                        <option value="">Select Class</option>

                        {classes.map((item) => (
                            <option key={item._id} value={item._id}>
                                {item.className} - {item.section}
                            </option>
                        ))}
                    </select>

                    <label>Subject</label>
                    <select name="subject" value={formData.subject} onChange={handleChange} required>
                        <option value="Mathematics">Mathematics</option>
                        <option value="English">English</option>
                        <option value="Science">Science</option>
                        <option value="Social Science">Social Science</option>
                    </select>

                    <label>Due Date</label>
                    <input type="date" name="dueDate" value={formData.dueDate} onChange={handleChange} required/>

                    <div className="homework__form__actions">
                        <button type="submit" disabled={saving}>
                            {saving ? "Saving..." : editingId ? "Update Homework" : "Create Homework"}
                        </button>

                        <button type="button" onClick={resetForm}> Cancel </button>
                    </div>
                </form>
            )}

            {/* FILTERS */}
            <div className="homework__filters">

                <select
                    value={classFilter}
                    onChange={(e) => setClassFilter(e.target.value)}
                >
                    <option value="All">All Classes</option>

                    {classes.map((item) => (
                        <option key={item._id} value={item._id}>
                            {item.className} - {item.section}
                        </option>
                    ))}
                </select>

                <select
                    value={subjectFilter}
                    onChange={(e) => setSubjectFilter(e.target.value)}
                >
                    <option value="All">All Subjects</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="English">English</option>
                    <option value="Science">Science</option>
                    <option value="Social Science">Social Science</option>
                </select>

            </div>

            {/* HOMEWORK LIST */}
            <div className="homework__list">

                {loading ? (<p>Loading homework...</p>) : filteredHomeworks.length > 0 ? (
                    filteredHomeworks.map((homework) => (
                        <div className="homework__card" key={homework._id}>
                            <div>
                                <h3>{homework.title}</h3>
                                <p>{homework.classId?.className} {" - "} {homework.classId?.section} {" · "} {homework.subject}</p>
                                <p> Due Date: {formatDate(homework.dueDate)} </p>
                            </div>

                            <div className="homework__card__actions">
                                <span className="homework__status">{homework.status}</span>
                                <button onClick={() => handleEdit(homework)}>Edit</button>
                                <button onClick={() => handleDelete(homework._id)}>Delete</button>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="no__homework"> No homework Found</p>
                )}
            </div>
        </div>
    );
}

export default TeacherHomework;