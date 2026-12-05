import api from "./api";

// LINK CHILD TO PARENT
export const linkChild = async (studentCode) => {
    const response = await api.post("/parent/link-child", {
        studentCode
    });

    return response.data;
};

// GET LINKED CHILDREN
export const getMyChildren = async () => {
    const response = await api.get("/parent/my-children");

    return response.data;
};