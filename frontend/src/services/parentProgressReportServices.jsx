import api from "./api";

// Send approved progress report to teacher
export const sendProgressReport = async (reportData) => {
    const response = await api.post(
        "/parent/progress-reports",
        reportData
    );

    return response.data;
};

// Get parent's previous progress reports
export const getParentProgressReports = async () => {
    const response = await api.get(
        "/parent/progress-reports"
    );

    return response.data;
};