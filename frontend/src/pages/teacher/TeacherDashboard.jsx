import "./TeacherDashboard.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getTeacherProgressReports } from "../../services/teacherProgressReportServices";

function TeacherDashboard() {
    const navigate = useNavigate();

    const [reports, setReports] = useState([]);
    const [reportLoading, setReportLoading] = useState(true);
    const [reportError, setReportError] = useState("");

    // FETCH TEACHER PROGRESS REPORTS
    useEffect(() => {
        const fetchReports = async () => {
            try {
                setReportLoading(true);
                setReportError("");

                const data = await getTeacherProgressReports();

                if (data.success) {
                    setReports(data.reports || []);
                } else {
                    setReportError("Unable to load reports");
                }
            } catch (error) {
                console.error("Dashboard reports error:", error);
                setReportError("Unable to load progress reports");
            } finally {
                setReportLoading(false);
            }
        };

        fetchReports();
    }, []);

    // CALCULATE REPORT STATISTICS
    const pendingReports = reports.filter(
        (report) => report.status === "sent"
    );

    const pendingReportCount = pendingReports.length;

    const recentReports = reports.slice(0, 5);

    // DASHBOARD STATISTICS
    const statistics = [
        {
            id: 1,
            title: "Classes",
            count: 4,
            icon: "fa-users",
            color: "teacher-violet"
        },
        {
            id: 2,
            title: "Homework",
            count: 12,
            icon: "fa-book-open",
            color: "teacher-purple"
        },
        {
            id: 3,
            title: "Messages",
            count: 8,
            icon: "fa-envelope",
            color: "teacher-violet"
        },
        {
            id: 4,
            title: "Pending Reports",
            count: reportLoading ? "..." : pendingReportCount,
            icon: "fa-file-lines",
            color: "teacher-green"
        }
    ];

    // RECENT ACTIVITIES
    const activities = [
        {
            id: 1,
            title: "Math homework assigned to Grade 8",
            time: "2h ago"
        },
        {
            id: 2,
            title: "Science homework assigned to Grade 8",
            time: "2h ago"
        },
        {
            id: 3,
            title: "English homework assigned to Grade 8",
            time: "2h ago"
        }
    ];

    return (
        <div className="teacher__dashboard">

            {/* WELCOME SECTION */}
            <section className="teacher__welcome">
                <div>
                    <h1>Welcome back, Ms. Priya 👋</h1>
                    <p>Manage Your classes and activities</p>
                </div>

                <div className="teacher__welcome__icon">
                    <i className="fa-solid fa-chalkboard-user"></i>
                </div>
            </section>

            {/* STATISTICS SECTION */}
            <section className="teacher__stats">
                {statistics.map((item) => (
                    <div className="teacher__stat__card" key={item.id}>
                        <div className={`teacher__stat__icon ${item.color}`}>
                            <i className={`fa-solid ${item.icon}`}></i>
                        </div>

                        <h2>{item.count}</h2>
                        <p>{item.title}</p>
                    </div>
                ))}
            </section>

            {/* RECENT ACTIVITIES */}
            <section className="teacher__activities">
                <div className="teacher__activities__header">
                    <h2>Recent Activities</h2>

                    <button
                        onClick={() => navigate("/teacher/homework")}
                    >
                        View all ➜
                    </button>
                </div>

                <div className="teacher__activities__content">
                    {activities.map((activity) => (
                        <div className="teacher__activity" key={activity.id}>
                            <div className="teacher__activity__icon">
                                <i className="fa-solid fa-book-open"></i>
                            </div>

                            <p>{activity.title}</p>
                            <span>{activity.time}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* RECENT PARENT REPORTS */}
            <section className="teacher__reports">

                <div className="teacher__reports__header">
                    <h2>Recent Parent Reports</h2>

                    <button
                        onClick={() => navigate("/teacher/aiassistant")}
                    >
                        View all ➜
                    </button>
                </div>

                {reportLoading ? (
                    <p className="teacher__reports__message">
                        Loading reports...
                    </p>
                ) : reportError ? (
                    <p className="teacher__reports__message teacher__reports__error">
                        {reportError}
                    </p>
                ) : reports.length === 0 ? (
                    <p className="teacher__reports__message">
                        No parent reports received yet.
                    </p>
                ) : (
                    <div className="teacher__reports__content">

                        {recentReports.map((report) => (
                            <div
                                className="teacher__report__card"
                                key={report._id}
                            >
                                <div className="teacher__report__details">
                                    <h3>
                                        {report.studentId?.name || "Unknown Student"}
                                    </h3>

                                    <p>
                                        Parent: {report.parentId?.name || "Unknown Parent"}
                                    </p>

                                    <p>
                                        Received:{" "}
                                        {new Date(report.createdAt).toLocaleDateString()}
                                    </p>
                                </div>

                                <span
                                    className={`teacher__report__status ${
                                        report.status === "reviewed"
                                            ? "reviewed"
                                            : "pending"
                                    }`}
                                >
                                    {report.status === "reviewed"
                                        ? "Reviewed"
                                        : "Pending Review"}
                                </span>

                                <button
                                    onClick={() =>
                                        navigate("/teacher/aiassistant")
                                    }
                                >
                                    View Report
                                </button>
                            </div>
                        ))}

                    </div>
                )}

            </section>

        </div>
    );
}

export default TeacherDashboard;