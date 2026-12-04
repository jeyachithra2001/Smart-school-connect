import api from "./api"; 

//FETCH STUDENT MESSAGES
export const getStudentMessages = async () => {
    const response = await api.get("/student/messages")
    return response.data
}

//MARK MESSAGE AS READ
export const markMessageAsRead = async (id) => {
    const response = await api.patch(`/student/messages/${id}/read`)
    return response.data
}