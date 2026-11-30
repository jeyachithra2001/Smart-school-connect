import { useEffect, useState } from "react";
import {
    getParentHomework,
    createParentSubtask
} from "../../services/parentHomeworkServices";

import "./ParentHomework.css";

function ParentHomework() {

    const [homework, setHomework] = useState([]);
    const [children, setChildren] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [selectedChild, setSelectedChild] = useState("");

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [subject, setSubject] = useState("");
    const [dueDate, setDueDate] = useState("");

    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState("");

    // FETCH PARENT HOMEWORK
    const fetchHomework = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getParentHomework();

            if (data.success) {
                setHomework(data.homework || []);
                setChildren(data.children || []);
            } else {
                setError(data.message || "Unable to load homework");
            }

        } catch (error) {
            console.error("Parent homework error:", error);
            setError("Unable to load homework. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHomework();
    }, []);

    // OPEN SUBTASK FORM
    const handleOpenForm = (task) => {
        setSelectedTask(task);
        setSubject(task.subject || "");
        setTitle("");
        setDescription("");
        setDueDate("");
        setSelectedChild("");
        setSuccess("");
        setShowForm(true);
    };

    // CLOSE SUBTASK FORM
    const handleCloseForm = () => {
        setShowForm(false);
        setSelectedTask(null);
    };

    // CREATE SUBTASK
    const handleCreateSubtask = async (e) => {
        e.preventDefault();

        if (!selectedChild || !title.trim() || !subject.trim()) {
            setError("Please fill all required fields.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const taskData = {
                studentId: selectedChild,
                title: title.trim(),
                description: description.trim(),
                subject: subject.trim(),
                dueDate: dueDate || null
            };

            const data = await createParentSubtask(
                selectedTask._id,
                taskData
            );

            if (data.success) {
                setSuccess("Subtask assigned successfully!");

                handleCloseForm();

                setTitle("");
                setDescription("");
                setDueDate("");
                setSelectedChild("");

                await fetchHomework();
            } else {
                setError(data.message || "Failed to assign subtask.");
            }

        } catch (error) {
            console.error("Subtask error:", error);

            setError(
                error.response?.data?.message ||
                error.message ||
                "Failed to assign subtask."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="parent__homework">

            {/* PAGE HEADER */}
            <div className="parent__homework__header">
                <div>
                    <h1>Teacher Assignments</h1>
                    <p>
                        View homework assigned by teachers and
                        divide it into smaller tasks for your children.
                    </p>
                </div>

                <div className="homework__total">
                    <span>Total Assignments</span>
                    <h2>{homework.length}</h2>
                </div>
            </div>

            {/* SUCCESS MESSAGE */}
            {success && (
                <div className="homework__success">
                    {success}
                </div>
            )}

            {/* ERROR MESSAGE */}
            {error && (
                <div className="homework__error">
                    {error}
                </div>
            )}

            {/* LOADING */}
            {loading && (
                <div className="homework__loading">
                    <div className="homework__spinner"></div>
                    <p>Loading assignments...</p>
                </div>
            )}

            {/* HOMEWORK LIST */}
            {!loading && homework.length > 0 && (
                <div className="parent__homework__list">

                    <div className="homework__section__header">
                        <h2>Assigned Homework</h2>
                        <span>{homework.length} Tasks</span>
                    </div>

                    <div className="homework__grid">

                        {homework.map((task) => (
                            <div
                                className="homework__card"
                                key={task._id}
                            >

                                <div className="homework__card__top">
                                    <div className="homework__icon">
                                        <i className="fa-solid fa-book-open"></i>
                                    </div>

                                    <span className="homework__badge">
                                        Teacher Task
                                    </span>
                                </div>

                                <h3>{task.title}</h3>

                                <p className="homework__description">
                                    {task.description ||
                                        "No description provided."}
                                </p>

                                <div className="homework__details">

                                    <div>
                                        <i className="fa-solid fa-book"></i>
                                        <span>
                                            {task.subject || "No subject"}
                                        </span>
                                    </div>

                                    <div>
                                        <i className="fa-solid fa-school"></i>
                                        <span>
                                            {task.classId?.className || "Unknown"}
                                        </span>
                                    </div>

                                    <div>
                                        <i className="fa-solid fa-user"></i>
                                        <span>
                                            {task.teacherId?.name || "Unknown"}
                                        </span>
                                    </div>

                                    <div>
                                        <i className="fa-solid fa-calendar"></i>
                                        <span>
                                            {task.dueDate
                                                ? new Date(task.dueDate)
                                                    .toLocaleDateString()
                                                : "No due date"}
                                        </span>
                                    </div>

                                </div>

                                <button
                                    className="homework__divide__btn"
                                    onClick={() => handleOpenForm(task)}
                                >
                                    <i className="fa-solid fa-list-check"></i>
                                    Divide into Subtasks
                                </button>

                            </div>
                        ))}

                    </div>
                </div>
            )}

            {/* EMPTY STATE */}
            {!loading && homework.length === 0 && !error && (
                <div className="homework__empty">

                    <div className="homework__empty__icon">
                        <i className="fa-solid fa-book-open"></i>
                    </div>

                    <h2>No Assignments Yet</h2>

                    <p>
                        Teacher assignments will appear here
                        when they are shared with your children.
                    </p>

                </div>
            )}

            {/* SUBTASK FORM */}
            {showForm && selectedTask && (
                <div className="subtask__overlay">

                    <div className="subtask__form__container">

                        <div className="subtask__form__header">
                            <div>
                                <h2>Assign Subtask</h2>
                                <p>
                                    Divide the teacher's assignment
                                    into smaller tasks.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="subtask__close"
                                onClick={handleCloseForm}
                                disabled={saving}
                            >
                                &times;
                            </button>
                        </div>

                        <div className="original__task">
                            <span>Original Homework</span>
                            <h3>{selectedTask.title}</h3>
                        </div>

                        <form onSubmit={handleCreateSubtask}>

                            <label>Select Child *</label>

                            <select
                                value={selectedChild}
                                onChange={(e) =>
                                    setSelectedChild(e.target.value)
                                }
                                required
                            >
                                <option value="">Choose your child</option>

                                {children.map((child) => (
                                    <option
                                        key={child._id}
                                        value={child._id}
                                    >
                                        {child.name}
                                    </option>
                                ))}
                            </select>

                            <label>Subtask Title *</label>

                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Enter subtask title"
                                required
                            />

                            <label>Description</label>

                            <textarea
                                value={description}
                                onChange={(e) =>
                                    setDescription(e.target.value)
                                }
                                placeholder="Enter task description"
                            />

                            <label>Subject *</label>

                            <input
                                type="text"
                                value={subject}
                                onChange={(e) =>
                                    setSubject(e.target.value)
                                }
                                placeholder="Enter subject"
                                required
                            />

                            <label>Due Date</label>

                            <input
                                type="date"
                                value={dueDate}
                                onChange={(e) =>
                                    setDueDate(e.target.value)
                                }
                            />

                            <div className="subtask__form__buttons">

                                <button
                                    type="button"
                                    className="subtask__cancel"
                                    onClick={handleCloseForm}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="subtask__submit"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Assigning..."
                                        : "Assign Subtask"}
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            )}

        </div>
    );
}

export default ParentHomework;