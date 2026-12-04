import api from "./api"; 

// GET TEACHER CLASSES
export const getTeacherClasses = async () => {
    const response = await api.get("/teacher/classes");
    return response.data;
};

// CREATE HOMEWORK
export const createTeacherHomework = async (homeworkData) => {
    const response = await api.post("/student/homework/teacher", homeworkData);
    return response.data;
};

// GET HOMEWORK
export const getTeacherHomework = async (filters = {}) => {
    const response = await api.get("/student/homework/teacher", {
        params: filters
    });
    return response.data;
};

// UPDATE HOMEWORK
export const updateTeacherHomework = async (id, homeworkData) => {
    const response = await api.put(
        `/student/homework/teacher/${id}`,
        homeworkData
    );
    return response.data;
};

// DELETE HOMEWORK
export const deleteTeacherHomework = async (id) => {
    const response = await api.delete(`/student/homework/teacher/${id}`);
    return response.data;
};

//SEND MESSAGE
export const sendClassMessage = async (messageData) => {
    const response = await api.post("/messages/teacher/class", messageData)
    return response.data
}