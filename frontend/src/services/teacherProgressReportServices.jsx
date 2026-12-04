import api from "./api"; 

// GET TEACHER REPORTS
export const getTeacherProgressReports = async () => {
  const response = await api.get("/teacher/progress-reports");
  return response.data;
};

// MARK REPORT AS REVIEWED
export const markProgressReportReviewed = async (reportId) => {
  const response = await api.patch(
    `/teacher/progress-reports/${reportId}/review`
  );

  return response.data;
};