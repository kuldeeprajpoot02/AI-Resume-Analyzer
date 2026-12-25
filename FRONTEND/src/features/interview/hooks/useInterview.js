
import { useContext } from "react";

import { InterviewContext } from "../interview.context";

import {
  generateInterviewReport,
  getInterviewReportById,
  getAllInterviewReports,
  deleteInterviewReport,
} from "../services/interview.api";

export const useInterview = () => {
  const {
    loading,
    setLoading,
    report,
    setReport,
    reports,
    setReports,
  } = useContext(InterviewContext);

  // Generate Interview + ATS Report
  const generateReport = async (formData) => {
    try {
      setLoading(true);

      const response = await generateInterviewReport(formData);

      const generatedReport = response.data.interviewReport;

      setReport(generatedReport);

      setReports((prevReports) => [
        generatedReport,
        ...prevReports,
      ]);

      return generatedReport;
    } catch (error) {
      console.error("Generate Report Error:", error);

      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Get Single Report
  const getReportById = async (reportId) => {
    try {
      setLoading(true);

      const response = await getInterviewReportById(reportId);

      const fetchedReport = response.data.interviewReport;

      setReport(fetchedReport);

      return fetchedReport;
    } catch (error) {
      console.error("Get Report Error:", error);

      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Get All Reports
  const getReports = async () => {
    try {
      setLoading(true);

      const response = await getAllInterviewReports();

      const fetchedReports = response.data.interviewReports || [];

      setReports(fetchedReports);

      return fetchedReports;
    } catch (error) {
      console.error("Get Reports Error:", error);

      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Delete Report
  const deleteReport = async (reportId) => {
    try {
      setLoading(true);

      await deleteInterviewReport(reportId);

      setReports((prevReports) =>
        prevReports.filter(
          (item) => item._id !== reportId
        )
      );

      if (report?._id === reportId) {
        setReport(null);
      }

      return true;
    } catch (error) {
      console.error("Delete Report Error:", error);

      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    report,
    reports,
    generateReport,
    getReportById,
    getReports,
    deleteReport,
  };
};
