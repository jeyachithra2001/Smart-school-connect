import api from "./api" 

export const askAI = async (question) => {
    const response = await api.post("/student/ai",{question})
    return response.data
}
