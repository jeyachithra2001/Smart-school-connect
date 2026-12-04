import api from "./api"; 

export const getParentDashboard = async () => {
    const response = await api.get("/parent/dashboard")
    return response.data
}