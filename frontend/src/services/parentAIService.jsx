import api from "./api";

// Generate AI progress summary
export const generateProgressSummary = async (reportData) => {
    const response = await api.post(
        "/parent/ai/generate-summary",
        reportData
    );

    return response.data;
};