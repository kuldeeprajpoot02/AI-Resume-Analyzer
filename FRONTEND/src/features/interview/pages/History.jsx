
import { useEffect, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";

import { InterviewContext } from "../interview.context";
import { useInterview } from "../hooks/useInterview";

function History() {
  const navigate = useNavigate();

  const { reports } = useContext(InterviewContext);

  const {
    getReports,
    deleteReport,
    loading,
  } = useInterview();

  const [error, setError] = useState("");

  useEffect(() => {
    const loadReports = async () => {
      try {
        setError("");
        await getReports();
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load reports."
        );
      }
    };

    loadReports();
  }, []);

  const handleDelete = async (reportId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this report?"
    );

    if (!confirmed) return;

    try {
      await deleteReport(reportId);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to delete report."
      );
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        Loading reports...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h2>{error}</h2>

        <button onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: "1200px",
        margin: "auto",
        padding: "30px 20px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
          marginBottom: "30px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "30px", fontWeight: "800" }}>
            Resume Analysis History
          </h1>

          <p style={{ color: "#6b7280", marginTop: "8px" }}>
            View your previous Interview and ATS Analysis reports.
          </p>
        </div>

        <button
          onClick={() => navigate("/")}
          style={{
            background: "#2563eb",
            color: "#ffffff",
            padding: "12px 20px",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
          }}
        >
          New Analysis
        </button>
      </div>

      {reports?.length === 0 ? (
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "14px",
            padding: "40px",
            textAlign: "center",
          }}
        >
          <h2 style={{ fontSize: "22px", fontWeight: "700" }}>
            No Reports Found
          </h2>

          <p style={{ color: "#6b7280", margin: "15px 0" }}>
            Generate your first resume and ATS analysis report.
          </p>

          <button
            onClick={() => navigate("/")}
            style={{
              background: "#2563eb",
              color: "#ffffff",
              padding: "12px 20px",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
            }}
          >
            Analyze Resume
          </button>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "20px",
          }}
        >
          {reports.map((item) => (
            <div
              key={item._id}
              style={{
                background: "#ffffff",
                border: "1px solid #e5e7eb",
                borderRadius: "14px",
                padding: "24px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
              }}
            >
              <h2
                style={{
                  fontSize: "20px",
                  fontWeight: "700",
                  marginBottom: "15px",
                }}
              >
                {item.title || "Resume Analysis Report"}
              </h2>

              <div style={{ marginBottom: "15px" }}>
                <p style={{ color: "#6b7280" }}>
                  Interview Match Score
                </p>

                <strong style={{ fontSize: "24px", color: "#2563eb" }}>
                  {item.matchScore ?? 0}/100
                </strong>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <p style={{ color: "#6b7280" }}>
                  ATS Compatibility Score
                </p>

                <strong style={{ fontSize: "24px", color: "#059669" }}>
                  {item.atsAnalysis?.atsScore ?? "N/A"}
                  {item.atsAnalysis ? "/100" : ""}
                </strong>
              </div>

              <p style={{ color: "#6b7280", fontSize: "13px" }}>
                Generated:{" "}
                {item.createdAt
                  ? new Date(item.createdAt).toLocaleDateString()
                  : "Unknown"}
              </p>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  marginTop: "20px",
                  flexWrap: "wrap",
                }}
              >
                <button
                  onClick={() => navigate(`/interview/${item._id}`)}
                  style={{
                    flex: "1",
                    background: "#2563eb",
                    color: "#ffffff",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  View Report
                </button>

                <button
                  onClick={() => handleDelete(item._id)}
                  style={{
                    background: "#fee2e2",
                    color: "#dc2626",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default History;
