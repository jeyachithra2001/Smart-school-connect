import { useEffect, useState } from "react";
import "./StudentDashboard.css";
import Girl from "../../assets/girl3.png";
import { getStudentDashboard } from "../../services/dashboardService";
import { useNavigate } from "react-router-dom";

function StudentDashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [copyMessage, setCopyMessage] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getStudentDashboard();
                setDashboard(response);
            } catch (error) {
                console.error("Student dashboard error:", error);
                setError(
                    error.response?.data?.message ||
                    "Unable to load dashboard"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    const student = dashboard?.student;
    const statistics = dashboard?.statistics;

    const upcomingTasks = dashboard?.upcomingTasks || [];
    const recentMessages = dashboard?.recentMessages || [];

    const studentName = student?.name || "Student";

    const copyStudentCode = async () => {
        if (!student?.studentCode) return;

        try {
            await navigator.clipboard.writeText(student.studentCode);
            setCopyMessage("Code copied!");
        } catch (copyError) {
            console.error("Copy Student Code Error:", copyError);
            setCopyMessage("Unable to copy code. Please copy it manually.");
        }
    };

    const openTasks = statistics?.openTasks ?? 0;
    const dueToday = statistics?.dueToday ?? 0;
    const unreadMessages = statistics?.unreadMessages ?? 0;
    const attendance = statistics?.attendancePercentage ?? 0;

    return (
        <div className="container">

            {/* Welcome Section */}
            <section className="welcome__sec">
                <div>
                     <h1><span>Welcome back, </span>{studentName}! 🎉</h1>
                    <p>Here's your school overview</p>
                </div>
                <div className="img">
                    <img src={Girl} alt="Student welcome illustration" />
                </div>
            </section>

            <section className="student-link-code">
                <div>
                    <h2>Student Linking Code</h2>
                    <p>Share this code with your parent to connect your account.</p>
                </div>
                <div className="student-link-code__value">
                    <strong>{loading ? "Loading..." : student?.studentCode || "Code unavailable"}</strong>
                    <button
                        type="button"
                        onClick={copyStudentCode}
                        disabled={!student?.studentCode}
                        aria-label="Copy student linking code"
                    >
                        <i className="fa-regular fa-copy"></i> Copy
                    </button>
                    {copyMessage && <small role="status">{copyMessage}</small>}
                </div>
            </section>

            {/* Statistics Section */}
            <section className="dashboard__center__sec">

                <div className="dashboard__center__sec__box">
                    <p className="box__logo violet"> <i className="fa-solid fa-book-open-reader"></i></p>
                    <h4>{loading ? "..." : openTasks}</h4>
                    <p>Open Tasks</p>
                </div>

                <div className="dashboard__center__sec__box">
                    <p className="box__logo yellow"> <i className="fa-solid fa-calendar"></i></p>
                    <h4>{loading ? "..." : dueToday}</h4>
                    <p>Due Today</p>
                </div>

                <div className="dashboard__center__sec__box">
                    <p className="box__logo violet"><i className="fa-solid fa-envelope"></i></p>
                    <h4>{loading ? "..." : unreadMessages}</h4>
                    <p>Unread Messages</p>
                </div>

                <div className="dashboard__center__sec__box">
                    <p className="box__logo green"><i className="fa-solid fa-square-check"></i></p>
                    <h4>{loading ? "..." : `${attendance}%`}</h4>
                    <p>Attendance</p>
                </div>

            </section>

            {/* Upcoming Homework */}
            <section className="dashboard__bottom__sec">

                <div className="dashboard__bottom__sec__title">
                    <h2 className="page-title"> Upcoming Homework</h2>
                    <button onClick={() => navigate("/student/homework")}> View All ➜ </button>
                </div>

                <div className="dashboard__bottom__sec__content">

                    {loading ? (
                        <p>Loading homework...</p>
                    ) : error ? (
                        <p className="dashboard__error">{error}</p>
                    ) : upcomingTasks.length > 0 ? (
                        upcomingTasks.map((task) => (
                            <div key={task._id} className="upcoming__work">

                                <span><i className="fa-solid fa-book-open-reader"></i></span>

                                <div className="upcoming__work__details">
                                    <p>{task.title}</p>
                                    <small>{task.subject || "Homework"}</small>
                                </div>

                                <p className="upcoming__work__time"> Due{" "}
                                    {task.dueDate
                                        ? new Date(task.dueDate).toLocaleDateString()
                                        : "No deadline"}
                                </p>

                            </div>
                        ))
                    ) : (
                        <p className="no-homework">No upcoming homework available</p>
                    )}
                </div>
            </section>

            {/* Recent Messages */}
            <section className="student__recent__messages">

                <div className="student__messages__header">
                     <h2 className="page-title">Recent Messages</h2>
                    <button onClick={() => navigate("/student/message")}> View All ➜</button>
                </div>

                <div className="student__messages__content">

                    {loading ? (
                        <p>Loading messages...</p>
                    ) : error ? (
                        <p className="dashboard__error">{error}</p>
                    ) : recentMessages.length > 0 ? (
                        recentMessages.map((message) => (
                            <div className="student__message__item" key={message._id}>
                                <span> <i className="fa-solid fa-envelope"></i> </span>

                                <div>
                                    <h4> {message.title || "New Message"} </h4>
                                    <p> {message.content || "No message content"} </p>
                                    <small> From: {message.senderId?.name || "School"} </small>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p>No recent messages available</p>
                    )}

                </div>
            </section>

        </div>
    );
}

export default StudentDashboard;