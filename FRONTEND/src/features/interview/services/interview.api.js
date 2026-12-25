
import axios from "axios";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://ai-resume-analyzer-j5vh.onrender.com"
).replace(/\/+$/, "");

const interviewAPI = axios.create({
  baseURL: `${API_URL}/api/interview`,
  withCredentials: true,
});

// ========================================
// GENERATE INTERVIEW + ATS REPORT
// ========================================

export const generateInterviewReport = async (formData) => {
  return await interviewAPI.post("/", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// ========================================
// GET SINGLE REPORT
// ========================================

export const getInterviewReportById = async (reportId) => {
  return await interviewAPI.get(`/${reportId}`);
};

// ========================================
// GET ALL REPORTS
// ========================================

export const getAllInterviewReports = async () => {
  return await interviewAPI.get("/");
};

// ========================================
// DELETE REPORT
// ========================================

export const deleteInterviewReport = async (reportId) => {
  return await interviewAPI.delete(`/${reportId}`);
};

// ========================================
// DOWNLOAD GENERATED RESUME PDF
// ========================================

export const downloadResumePDF = async (reportId) => {
  return await interviewAPI.get(`/${reportId}/resume-pdf`, {
    responseType: "blob",
  });
};

// ========================================
// EXPORT API
// ========================================

export default interviewAPI;
