import { useState, useEffect } from "react";
import "./ParentAIAssistant.css";
import { getParentDashboard } from "../../services/parentDashboardServices";
import { generateProgressSummary } from "../../services/parentAIService";
import { sendProgressReport, getParentProgressReports } from "../../services/parentProgressReportServices";

function ParentAIAssistant() {

    const [selectedChild, setSelectedChild] = useState("");
    const [progress, setProgress] = useState("");
    const [summary, setSummary] = useState("");
    const [children, setChildren] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [generating, setGenerating] = useState(false)
    const [aiError, setAiError] = useState("")
    const [provider, setProvider] = useState("")

    const fetchChildren = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getParentDashboard();
            if (data.success) {
                setChildren(data.dashboard.children || []);
            } else {
                setError("Unable to load children");
            }
        } catch (error) {
            console.error("Fetch children error:", error);
            setError("Unable to load children");
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateSummary = async () => {
        if (!selectedChild) {
            setAiError("Please select your child");
            return;
        }

        if (!progress.trim()) {
            setAiError("Please enter homework progress details");
            return;
        }

        if (progress.trim().length > 2000) {
            setAiError("Progress details must be 2000 characters or fewer");
            return;
        }

        try {
            setGenerating(true);
            setAiError("");
            setSummary("");
            setProvider("");

            const data = await generateProgressSummary({
                studentId: selectedChild,
                progress: progress
            });

            if (data.success) {
                setSummary(data.summary);
                setProvider(data.provider);
            } else {
                setAiError(data.message || "Unable to generate summary");
            }

        } catch (error) {
            console.error("Generate summary error:", error);

            setAiError(
                error.response?.data?.message ||
                "AI Assistant is temporarily unavailable"
            );
        } finally {
            setGenerating(false);
        }
    };
    const [reports, setReports] = useState([])
    const [historyLoading, setHistoryLoading] = useState(true)
    const [historyError, setHistoryError] = useState("")

    const fetchReports = async () => {
        try {
            setHistoryLoading(true);
            setHistoryError("");

            const data = await getParentProgressReports();

            if (data.success) {
                setReports(data.reports || []);
            } else {
                setHistoryError("Unable to load report history");
            }
        } catch (error) {
            console.error("Report history error:", error);
            setHistoryError("Unable to load report history");
        } finally {
            setHistoryLoading(false);
        }
    };

    const [sending, setSending] = useState(false)
    const [sendError, setSendError] = useState("")
    const [sendSuccess, setSendSuccess] = useState("")

    const handleSendReport = async () => {
        if (!selectedChild) {
            setSendError("Please select your child");
            return;
        }

        if (!progress.trim() || !summary.trim()) {
            setSendError("Please generate and review the summary first");
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to send this progress report to the teacher?"
        );

        if (!confirmed) return;

        try {
            setSending(true);
            setSendError("");
            setSendSuccess("");

            const data = await sendProgressReport({
                studentId: selectedChild,
                originalReport: progress.trim(),
                aiSummary: summary.trim()
            });

            if (data.success) {
                setSendSuccess("Progress report sent successfully!");

                // Clear the form after successful sending
                setProgress("");
                setSummary("");
                setSelectedChild("");
                setProvider("");

                await fetchReports()
            } else {
                setSendError(data.message || "Unable to send report");
            }

        } catch (error) {
            console.error("Send report error:", error);

            setSendError(
                error.response?.data?.message ||
                "Failed to send progress report"
            );
        } finally {
            setSending(false);
        }
    };

    useEffect(() => {
        fetchChildren(),
            fetchReports()
    }, []);

    return (
        <div className="parent__ai">

            <div className="parent__ai__header">
                <h2 className="page-title">Parent AI Assistant</h2>
                <p>
                    Create and share your child's homework
                    progress report with the teacher.
                </p>
            </div>

            <div className="parent__ai__form">
                <label>Select Child</label>
                <select value={selectedChild} onChange={(e) => setSelectedChild(e.target.value)} disabled={loading}>
                    <option value="">{loading ? "Loading Children..." : "Choose Child"}</option>
                    {children.map((child) => (
                        <option key={child._id} value={child._id}>
                            {child.name}
                        </option>
                    ))}
                </select>

                {error && <p className="error__message">{error}</p>}

                {!loading && children.length === 0 && !error && (
                    <p className="isChildLength">No linked children found.</p>
                )}

                <label>Homework Progress</label>
                <textarea value={progress} onChange={(e) => setProgress(e.target.value)}
                    placeholder="Describe your child's completed homework..." />

                <button type="button" onClick={handleGenerateSummary} disabled={generating}>
                    {generating ? "Generating Summary..." : "Generate AI Summary"}
                </button>
                {aiError && (
                    <p className="error__message">{aiError}</p>
                )}

                <label>AI Summary</label>
                <textarea value={summary} onChange={(e) => setSummary(e.target.value)}
                    placeholder="AI generated summary will appear here..." />
                {provider && (
                    <p className="ai__provider">Generated using {provider}</p>
                )}

                <button type="button" onClick={handleSendReport} disabled={sending || !summary.trim()}>
                    {sending ? "Sending Report" : "Send Report to Teacher"} </button>
                {sendError && (
                    <p className="error__message">{sendError}</p>
                )}
                {sendSuccess && (
                    <p className="success__message">{sendSuccess}</p>
                )}
            </div>
            <section className="report-history">
                <h2 className="page-title">Progress Report History</h2>

                {historyLoading && <p>Loading reports...</p>}

                {historyError && (
                    <p className="error__message">{historyError}</p>
                )}

                {!historyLoading && !historyError && reports.length === 0 && (
                    <p>No progress reports sent yet.</p>
                )}

                {!historyLoading && reports.map((report) => (
                    <div className="report-card" key={report._id}>
                        <h3>{report.studentId?.name || "Unknown Child"}</h3>
                        <p> **Teacher:** {report.teacherId?.name || "Unknown Teacher"}</p>
                        <p> **Sent on:**{" "} {new Date(report.createdAt).toLocaleDateString()}</p>
                        <p> **Status:** {report.status}</p>
                        <div className="report-summary">
                            <h4>Progress Summary</h4>
                            <p>{report.aiSummary}</p>
                        </div>
                    </div>
                ))}
            </section>
        </div >
    );
}

export default ParentAIAssistant;