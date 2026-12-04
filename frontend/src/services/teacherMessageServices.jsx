import api from "./api"; 

// Get teacher classes
export const getTeacherClasses = async () => {
    const response = await api.get("/teacher/classes");
    return response.data;
};

// Send message to class parents
export const sendClassMessage = async (messageData) => {
    const response = await api.post(
        "/messages/teacher/class",
        messageData
    );
    return response.data;
};

export const getTeacherMessages = async () => {
    const response = await api.get("/messages/teacher");
    return response.data;
};

export const markTeacherMessageAsRead = async (messageId) => {
    const response = await api.patch(
        `/messages/teacher/${messageId}/read`
    );
    return response.data;
};