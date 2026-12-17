import "./TeacherDashboard.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getTeacherDashboard} from "../../services/teacherDashboardServices";
import { getTeacherProgressReports} from "../../services/teacherProgressReportServices";

function TeacherDashboard() {

    const navigate = useNavigate();

    // TEACHER NAME
    const [teacherName, setTeacherName] = useState("");

    // DASHBOARD STATISTICS
    const [statistics, setStatistics] = useState({
        totalClasses: 0,
        totalHomework: 0,
        totalMessages: 0
    });

    // RECENT ACTIVITIES
    const [activities, setActivities] = useState([]);

    const [dashboardLoading, setDashboardLoading] = useState(true);
    const [dashboardError, setDashboardError] = useState("");

    // PROGRESS REPORTS
    const [reports, setReports] = useState([]);
    const [reportLoading, setReportLoading] = useState(true);
    const [reportError, setReportError] = useState("");

   // FETCH TEACHER DASHBOARD DATA
useEffect(() => {
    const fetchDashboard = async () => {
        try {
            setDashboardLoading(true);
            setDashboardError("");

            const data = await getTeacherDashboard();

            if (data.success) {
                setTeacherName(data.teacherName);
                console.log(setStatistics(data.statistics));
                setActivities(data.activities || []);
            }

        } catch (error) {
            setDashboardError(
                error.response?.data?.message ||
                "Unable to load dashboard"
            );

        } finally {
            setDashboardLoading(false);
        }
    };

    fetchDashboard();

}, [location.key]);

    // FETCH TEACHER PROGRESS REPORTS
useEffect(() => {
    const fetchReports = async () => {
        try {
            setReportLoading(true);
            setReportError("");

            const data = await getTeacherProgressReports();

            if (data.success) {
                setReports(data.reports || []);
            }

        } catch (error) {
            setReportError(
                error.response?.data?.message ||
                "Unable to load reports"
            );

        } finally {
            setReportLoading(false);
        }
    };

    fetchReports();

}, [location.key]);

    // CALCULATE PENDING REPORTS
    const pendingReports = reports.filter(
        (report) => report.status === "sent"
    );

    const pendingReportCount = pendingReports.length;

    // GET RECENT REPORTS
    const recentReports = reports.slice(0, 5);

    // FORMAT DATE
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    return (

        <div className="teacher__dashboard">
            {/* WELCOME SECTION */}
            <section className="teacher__welcome">
                <div>
                    <h1> Welcome back, {teacherName || "Teacher"} 👋</h1>
                    <p> Manage Your classes and activities</p>
                </div>

                <div className="teacher__welcome__icon">
                    <i className="fa-solid fa-chalkboard-user"></i>
                </div>

            </section>


            {/* DASHBOARD STATISTICS */}

            <section className="teacher__stats">
                <div className="teacher__stat__card">
                    <div className="teacher__stat__icon teacher-violet">
                        <i className="fa-solid fa-users"></i>
                    </div>

                    <h2> {dashboardLoading ? "..." : statistics.totalClasses}</h2>
                    <p>Classes</p>
                </div>


                <div className="teacher__stat__card">
                    <div className="teacher__stat__icon teacher-purple">
                        <i className="fa-solid fa-book-open"></i>
                    </div>
                    <h2> {dashboardLoading ? "..." : statistics.totalHomework}</h2>
                    <p>Homework</p>
                </div>


                <div className="teacher__stat__card">
                    <div className="teacher__stat__icon teacher-violet">
                        <i className="fa-solid fa-envelope"></i>
                    </div>
                    <h2> {dashboardLoading ? "..." : statistics.totalMessages}</h2>
                    <p>Messages</p>
                </div>


                <div className="teacher__stat__card">
                    <div className="teacher__stat__icon teacher-green">
                        <i className="fa-solid fa-file-lines"></i>
                    </div>
                    <h2> {reportLoading ? "..." : pendingReportCount} </h2>
                    <p>Pending Reports</p>
                </div>

            </section>


            {dashboardError && (
                <p className="teacher__error"> {dashboardError}</p>
            )}


            {/* RECENT ACTIVITIES */}

            <section className="teacher__activities">
                <div className="teacher__activities__header">
                    <h2>Recent Activities</h2>
                    <button onClick={() => navigate("/teacher/homework")}>
                        View all
                    </button>
                </div>


                {dashboardLoading ? (
                    <p className="load__active">Loading activities...</p>
                ) : activities.length === 0 ? (
                    <p className="empty__Active">No recent activities found</p>
                ) : (

                    <div className="teacher__activities">
                        {activities.map((activity) => (

                            <div className="teacher__activity" key={activity.id}>
                                <div className="teacher__activity__icon">
                                    <i className="fa-solid fa-book"></i>
                                </div>

                                <div>
                                    <h3>{activity.title}</h3>
                                    <p> {formatDate(activity.time)}</p>
                                </div>
                            </div>
                        ))}

                    </div>
                )}
            </section>


            {/* RECENT PARENT REPORTS */}
            <section className="teacher__activities">
                <div className="teacher__activities__header">
                    <h2>Recent Parent Reports</h2>
                    <button onClick={() => navigate("/teacher/aiassistant")}>
                        View all
                    </button>
                </div>


                {reportError && (
                    <p className="teacher__error"> {reportError}</p>
                )}


                {reportLoading ? (
                    <p className="load__active">Loading reports...</p>
                ) : recentReports.length === 0 ? (
                    <p className="empty__active">No parent reports found</p>
                ) : (

                    <div className="teacher__reports">
                        {recentReports.map((report) => (
                            <div className="teacher__report" key={report._id}>

                                <div className="teacher__report__details">
                                    <h3> {report.studentId?.name || "Student"}</h3>
                                    <p> Parent: {report.parentId?.name || "Parent"}</p>
                                    <p> {formatDate(report.createdAt)}</p>
                                    <span>
                                        {report.status === "sent" ? "Pending" : "Reviewed"}
                                    </span>
                                </div>

                                <button onClick={() => navigate("/teacher/aiassistant")}>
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