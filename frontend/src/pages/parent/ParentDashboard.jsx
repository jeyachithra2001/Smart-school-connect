import { useEffect, useState } from "react";
import "./ParentDashboard.css";
import { getParentDashboard } from "../../services/parentDashboardServices";

function ParentDashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getParentDashboard();

                if (data.success) {
                    setDashboard(data.dashboard);
                } else {
                    setError(data.message || "Unable to load dashboard data");
                }
            } catch (error) {
                console.error("Dashboard error:", error);
                setError("Unable to load dashboard data");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) {
        return (
            <div className="parent__dashboard">
                <p className="dashboard__message">Loading dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="parent__dashboard">
                <p className="dashboard__error">{error}</p>
            </div>
        );
    }

    return (
        <div className="parent__dashboard">

            {/* Dashboard Header */}
            <div className="parent__dashboard__header">
                <h1>Welcome back, Parent</h1>
                <p>Track your child's learning progress</p>
            </div>

            {/* Statistics Cards */}
            <div className="parent__dashboard__cards">

                <div className="parent__card">
                    <h3>Linked Children</h3>
                    <h2>{dashboard?.totalChildren ?? 0}</h2>
                </div>

                <div className="parent__card">
                    <h3>Completed Tasks</h3>
                    <h2>{dashboard?.completedTasks ?? 0}</h2>
                </div>

                <div className="parent__card">
                    <h3>Pending Tasks</h3>
                    <h2>{dashboard?.pendingTasks ?? 0}</h2>
                </div>

                <div className="parent__card">
                    <h3>Unread Messages</h3>
                    <h2>{dashboard?.unreadMessages ?? 0}</h2>
                </div>

            </div>

            {/* Child Information */}
            <div className="parent__child__details">

                <h2 className="page-title">Child Information</h2>

                {dashboard?.children?.length > 0 ? (
                    <div className="parent__children__list">

                        {dashboard.children.map((child) => (
                            <div className="child__card" key={child._id}>

                                <h3>{child.name}</h3>

                                <p>
                                    <strong>Grade:</strong>{" "}
                                    {child.grade || "Not assigned"}
                                </p>

                                <p>
                                    <strong>Section:</strong>{" "}
                                    {child.section || "Not assigned"}
                                </p>

                                <p>
                                    <strong>Teacher:</strong>{" "}
                                    {child.teacher?.name || "Not assigned"}
                                </p>

                            </div>
                        ))}

                    </div>
                ) : (
                    <p className="dashboard__message">
                        No linked children found
                    </p>
                )}

            </div>

            {/* Recent Homework */}
            <div className="parent__recent__homework">

                <h2 className="page-title">Recent Homework Activity</h2>

                {dashboard?.recentHomework?.length > 0 ? (
                    <div className="parent__homework__list">

                        {dashboard.recentHomework.map((task) => (
                            <div className="homework__item" key={task._id}>

                                <h4>{task.title}</h4>

                                <p>
                                    <strong>Subject:</strong>{" "}
                                    {task.subject || "Not specified"}
                                </p>

                                <p>
                                    <strong>Student:</strong>{" "}
                                    {task.studentId?.name || "Unknown"}
                                </p>

                                <p>
                                    <strong>Status:</strong>{" "}
                                    <span className={`homework__status ${task.status}`}>
                                        {task.status}
                                    </span>
                                </p>

                            </div>
                        ))}

                    </div>
                ) : (
                    <p className="dashboard__message">
                        No homework activity available
                    </p>
                )}

            </div>

        </div>
    );
}

export default ParentDashboard;