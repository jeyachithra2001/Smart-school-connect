import api from "./api";
 
//GET TEACHER HOMEWORK FOR LINKED CHILDREN
export const getParentHomework = async () => {
    const response = await api.get("/parent/homework")
    return response.data
}

//ASSIGN A SUBTASK TO A CHILD
export const createParentSubtask = async (teacherTaskId, taskData) => {
    const response = await api.post(`/parent/homework/${teacherTaskId}/subtasks`, taskData)
    return response.data
}