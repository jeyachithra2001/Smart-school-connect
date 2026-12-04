import api from "./api"; 

//GET ALL STUDENT HOMEWORK
export const getAllHomework = async () => {
    const response = await api.get("/student/homework")
    return response.data
}

//GET INDIVIDUAL HOMEWORK
export const getHomeworkDetails = async (id) => {
    const response = await api.get(`/student/homework/${id}`)
    return response.data
}

export const completeHomework = async (id) => {
    const response = await api.patch(`/student/homework/${id}/complete`)
    return response.data
}