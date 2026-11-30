import { useState, useEffect } from "react";
import "./TeacherAIAssistant.css";

import {
    getTeacherProgressReports,
    markProgressReportReviewed
} from "../../services/teacherProgressReportServices";

function TeacherAIAssistant() {
    const [prompt, setPrompt] = useState("");
    const [generatedMessage, setGeneratedMessage] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // REPORT STATES
    const [reports, setReports] = useState([]);
    const [reportsLoading, setReportsLoading] = useState(true);
    const [reportError, setReportError] = useState("");
    const [updatingId, setUpdatingId] = useState("");

    // GENERATE MESSAGE
    const handleGenerate = async () => {
        if (!prompt.trim()) {
            setError("Please enter your message or instructions.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            // Temporary response until real AI integration
            setGeneratedMessage(
                `Dear Parents,\n\n${prompt.trim()}\n\nThank you for your support.\n\nRegards,\nTeacher`
            );

        } catch (error) {
            setError("Unable to generate message. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // COPY GENERATED MESSAGE
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(generatedMessage);
            setError("Message copied successfully!");
        } catch {
            setError("Unable to copy message.");
        }
    };

    // CLEAR INPUT
    const handleClear = () => {
        setPrompt("");
        setGeneratedMessage("");
        setError("");
    };

    // FETCH PROGRESS REPORTS
    const fetchReports = async () => {
        try {
            setReportsLoading(true);
            setReportError("");

            const data = await getTeacherProgressReports();

            if (data.success) {
                setReports(data.reports || []);
            } else {
                setReportError("Unable to load progress reports");
            }

        } catch (error) {
            console.error("Teacher reports error:", error);

            setReportError(
                error.response?.data?.message ||
                "Unable to load progress reports"
            );

        } finally {
            setReportsLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    // MARK REPORT AS REVIEWED
    const handleReview = async (reportId) => {
        try {
            setUpdatingId(reportId);
            setReportError("");

            const data = await markProgressReportReviewed(reportId);

            if (data.success) {
                setReports(previousReports =>
                    previousReports.map(report =>
                        report._id === reportId
                            ? { ...report, status: "reviewed" }
                            : report
                    )
                );
            } else {
                setReportError("Unable to update report status");
            }

        } catch (error) {
            console.error("Review report error:", error);

            setReportError(
                error.response?.data?.message ||
                "Unable to mark report as reviewed"
            );

        } finally {
            setUpdatingId("");
        }
    };

    const pendingReports = reports.filter(
        report => report.status === "sent"
    ).length;

    const reviewedReports = reports.filter(
        report => report.status === "reviewed"
    ).length;

    return (
        <div className="teacher-ai-page">

            {/* AI ASSISTANT HEADER */}
            <div className="teacher-ai-header">
                <h1>AI Assistant</h1>
                <p>
                    Generate clear and professional school messages with AI
                </p>
            </div>

            {/* AI MESSAGE GENERATOR */}
            <div className="teacher-ai-container">

                <div className="teacher-ai-intro">
                    <div className="teacher-ai-icon">
                        <i className="fa-solid fa-robot"></i>
                    </div>

                    <div>
                        <h2>How can I help you today?</h2>
                        <p>
                            Enter your instructions and generate a polished
                            message for students or parents.
                        </p>
                    </div>
                </div>

                <div className="teacher-ai-input">

                    <label>Enter your message or instructions</label>

                    <textarea
                        rows="6"
                        value={prompt}
                        onChange={(e) => {
                            setPrompt(e.target.value);
                            setError("");
                        }}
                        placeholder="Example: Write a reminder to parents about submitting the science homework by Friday..."
                    />

                    <div className="teacher-ai-actions">

                        <button
                            className="generate-ai-btn"
                            onClick={handleGenerate}
                            disabled={loading}
                        >
                            <i className="fa-solid fa-wand-magic-sparkles"></i> {loading ? "Generating..." : "Generate Message"}
                        </button>

                        <button
                            className="clear-ai-btn"
                            onClick={handleClear}
                        >
                            Clear
                        </button>

                    </div>
                </div>

                {error && (
                    <p className="teacher-ai-feedback">{error}</p>
                )}

                {generatedMessage && (
                    <div className="generated-message">

                        <div className="generated-message-header">
                            <h2>Generated Message</h2>

                            <button onClick={handleCopy}>
                                <i className="fa-regular fa-copy"></i>
                                Copy
                            </button>
                        </div>

                        <p>{generatedMessage}</p>

                    </div>
                )}

            </div>

            {/* PARENT PROGRESS REPORT INBOX */}
            <section className="teacher-report-inbox">

                <div className="teacher-report-header">
                    <div>
                        <h2>Parent Progress Reports</h2>
                        <p>Review your students' learning progress</p>
                    </div>

                    <button
                        className="refresh-report-btn"
                        onClick={fetchReports}
                        disabled={reportsLoading}
                    >
                        <i className="fa-solid fa-rotate"></i> {reportsLoading ? "Loading..." : "Refresh"}
                    </button>
                </div>

                {/* REPORT STATISTICS */}
                <div className="teacher-report-stats">

                    <div className="teacher-report-stat">
                        <h3>{reportsLoading ? "..." : reports.length}</h3>
                        <p>Total Reports</p>
                    </div>

                    <div className="teacher-report-stat">
                        <h3>{reportsLoading ? "..." : pendingReports}</h3>
                        <p>Pending Review</p>
                    </div>

                    <div className="teacher-report-stat">
                        <h3>{reportsLoading ? "..." : reviewedReports}</h3>
                        <p>Reviewed</p>
                    </div>

                </div>

                {reportsLoading && (
                    <p>Loading progress reports...</p>
                )}

                {reportError && (
                    <p className="error__message">{reportError}</p>
                )}

                {!reportsLoading && !reportError && reports.length === 0 && (
                    <p className="teacher-empty-reports">
                        No parent progress reports received yet.
                    </p>
                )}

                {/* REPORT CARDS */}
                {!reportsLoading && reports.map(report => (

                    <div className="teacher-report-card" key={report._id}>

                        <div className="teacher-report-card-header">

                            <div>
                                <h3>
                                    {report.studentId?.name || "Unknown Student"}
                                </h3>

                                <p>
                                    Grade: {report.studentId?.grade || "Not available"}
                                    {" "} | Section: {report.studentId?.section || "Not available"}
                                </p>
                            </div>

                            <span className={`report-status ${
                                report.status === "reviewed"
                                    ? "reviewed"
                                    : "pending"
                            }`}>
                                {report.status === "reviewed"
                                    ? "Reviewed"
                                    : "Pending"}
                            </span>

                        </div>

                        <div className="teacher-report-parent">
                            <p>
                                <strong>Parent:</strong>{" "}
                                {report.parentId?.name || "Unknown Parent"}
                            </p>

                            <p>
                                <strong>Received:</strong>{" "}
                                {new Date(report.createdAt).toLocaleDateString()}
                            </p>
                        </div>

                        <div className="teacher-report-summary">

                            <h4>AI Progress Summary</h4>

                            <p>{report.aiSummary}</p>

                        </div>

                        {report.status !== "reviewed" && (

                            <button
                                className="review-report-btn"
                                onClick={() => handleReview(report._id)}
                                disabled={updatingId === report._id}
                            >
                                {updatingId === report._id
                                    ? "Updating..."
                                    : "Mark as Reviewed"}
                            </button>

                        )}

                    </div>

                ))}

            </section>

        </div>
    );
}

export default TeacherAIAssistant;