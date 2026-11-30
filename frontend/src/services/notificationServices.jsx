import api from "./api";

// GET NOTIFICATIONS
export const getTeacherNotifications = async () => {
  const response = await api.get("/notifications/teacher");
  return response.data;
};

// MARK AS READ
export const markNotificationAsRead = async (notificationId) => {
  const response = await api.patch(
    `/notifications/teacher/${notificationId}/read`
  );

  return response.data;
};