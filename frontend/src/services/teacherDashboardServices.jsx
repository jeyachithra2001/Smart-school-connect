import api from "./api";

// GET TEACHER DASHBOARD
export const getTeacherDashboard = async () => {
    const response = await api.get("/teacher/dashboard");
    return response.data;
};