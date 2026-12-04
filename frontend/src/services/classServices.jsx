import api from "./api";

// CREATE CLASS
export const createTeacherClass = async (classData) => {
    const response = await api.post("/teacher/classes", classData);
    return response.data;
};

// GET TEACHER CLASSES
export const getTeacherClasses = async () => {
    const response = await api.get("/teacher/classes");
    return response.data;
};