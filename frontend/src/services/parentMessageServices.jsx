import api from "./api";

// Get messages received by the parent from teachers
export const getParentMessages = async () => {
    const response = await api.get("/messages/parent");
    return response.data;
};

// Mark a teacher's message as read
export const markParentMessageAsRead = async (messageId) => { 
    const response = await api.patch(
        `/messages/parent/${messageId}/read`
    );
    return response.data;
};

// Send a reply from parent to teacher
export const sendParentReply = async (messageId, content) => {
    const response = await api.post(
        `/messages/parent/${messageId}/reply`,
        { content }
    );
    return response.data;
};