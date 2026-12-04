import api from "./api";

// Generate teacher message using AI
export const generateTeacherMessage = async (prompt) => {
    const response = await api.post(
        "/teacher/ai/generate-message",
        { prompt }
    );

    return response.data;
};