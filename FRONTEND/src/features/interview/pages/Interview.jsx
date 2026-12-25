
import { useEffect, useContext, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { InterviewContext } from "../interview.context";
import { useInterview } from "../hooks/useInterview";

const cardStyle = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "14px",
  padding: "24px",
  marginBottom: "24px",
};

const headingStyle = {
  fontSize: "22px",
  fontWeight: "700",
  marginBottom: "18px",
  color: "#111827",
};

const badgeStyle = {
  display: "inline-block",
  background: "#eff6ff",
  color: "#2563eb",
  padding: "6px 12px",
  borderRadius: "20px",
  fontSize: "13px",
  margin: "5px",
};

const listStyle = {
  paddingLeft: "20px",
  lineHeight: "1.8",
  color: "#374151",
};

function ATSScore({ score }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));

  return (
    <div
      style={{
        width: "150px",
        height: "150px",
        borderRadius: "50%",
        background: `conic-gradient(#2563eb ${safeScore}%, #e5e7eb ${safeScore}%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "20px auto",
      }}
    >
      <div
        style={{
          width: "120px",
          height: "120px",
          borderRadius: "50%",
          background: "#ffffff",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <strong style={{ fontSize: "32px", color: "#2563eb" }}>
          {safeScore}
        </strong>

        <span style={{ fontSize: "13px", color: "#6b7280" }}>
          ATS Score
        </span>
      </div>
    </div>
  );
}

function KeywordList({ title, items, color }) {
  return (
    <div style={{ marginBottom: "20px" }}>
      <h3 style={{ fontSize: "17px", fontWeight: "600" }}>
        {title}
      </h3>

      {items?.length ? (
        <div style={{ marginTop: "10px" }}>
          {items.map((item, index) => (
            <span
              key={`${item}-${index}`}
              style={{
                ...badgeStyle,
                background: color,
              }}
            >
              {item}
            </span>
          ))}
        </div>
      ) : (
        <p style={{ color: "#6b7280" }}>No items found.</p>
      )}
    </div>
  );
}

function Interview() {
  const { interviewId } = useParams();
  const navigate = useNavigate();

  const { report } = useContext(InterviewContext);
  const { getReportById } = useInterview();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadReport = async () => {
      try {
        setLoading(true);
        setError("");

        await getReportById(interviewId);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load interview report."
        );
      } finally {
        setLoading(false);
      }
    };

    if (interviewId) {
      loadReport();
    }
  }, [interviewId]);

  if (loading) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        Loading your report...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h2>{error}</h2>

        <button onClick={() => navigate("/reports")}>
          Back to Reports
        </button>
      </div>
    );
  }

  if (!report) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h2>Report not found.</h2>

        <button onClick={() => navigate("/reports")}>
          Back to Reports
        </button>
      </div>
    );
  }

  const ats = report.atsAnalysis || {};
  const keywordAnalysis = ats.keywordAnalysis || {};
  const skillAnalysis = ats.skillAnalysis || {};

  return (
    <div
      className="interview-page"
      style={{
        maxWidth: "1200px",
        margin: "auto",
        padding: "30px 20px",
        color: "#111827",
      }}
    >
      <div className="no-print" style={{ marginBottom: "25px" }}>
        <button
          onClick={() => navigate("/reports")}
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            border: "1px solid #d1d5db",
            background: "#ffffff",
            cursor: "pointer",
          }}
        >
          Back to Reports
        </button>

        <button
          onClick={() => window.print()}
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            border: "none",
            background: "#2563eb",
            color: "#ffffff",
            marginLeft: "12px",
            cursor: "pointer",
          }}
        >
          Download PDF
        </button>
      </div>

      <header style={cardStyle}>
        <h1 style={{ fontSize: "30px", fontWeight: "800" }}>
          {report.title || "Resume Analysis Report"}
        </h1>

        <p style={{ color: "#6b7280" }}>
          AI-powered Interview Preparation & ATS Resume Analysis
        </p>
      </header>

      {/* ATS ANALYSIS */}

      <section style={cardStyle}>
        <h2 style={headingStyle}>
          Advanced ATS Resume Analyzer
        </h2>

        <ATSScore score={ats.atsScore} />

        <p style={{ textAlign: "center", color: "#6b7280" }}>
          Estimated resume compatibility with the provided job description.
        </p>

        <KeywordList
          title="Matched Keywords"
          items={keywordAnalysis.matchedKeywords}
          color="#dcfce7"
        />

        <KeywordList
          title="Missing Keywords"
          items={keywordAnalysis.missingKeywords}
          color="#fee2e2"
        />

        <KeywordList
          title="Important Job Keywords"
          items={keywordAnalysis.importantKeywords}
          color="#dbeafe"
        />
      </section>

      {/* SKILL ANALYSIS */}

      <section style={cardStyle}>
        <h2 style={headingStyle}>
          Skill Analysis
        </h2>

        <KeywordList
          title="Matched Skills"
          items={skillAnalysis.matchedSkills}
          color="#dcfce7"
        />

        <KeywordList
          title="Missing Skills"
          items={skillAnalysis.missingSkills}
          color="#fee2e2"
        />

        <KeywordList
          title="Transferable Skills"
          items={skillAnalysis.transferableSkills}
          color="#fef3c7"
        />
      </section>

      {/* RESUME SECTION ANALYSIS */}

      <section style={cardStyle}>
        <h2 style={headingStyle}>
          Resume Section Analysis
        </h2>

        {ats.sectionAnalysis?.length ? (
          ats.sectionAnalysis.map((section, index) => (
            <div
              key={`${section.section}-${index}`}
              style={{
                padding: "15px",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <h3 style={{ fontWeight: "700" }}>
                {section.section}
              </h3>

              <p>
                Status:{" "}
                <strong>
                  {section.status?.replace("_", " ")}
                </strong>
              </p>

              <p style={{ color: "#6b7280" }}>
                {section.feedback}
              </p>
            </div>
          ))
        ) : (
          <p>No section analysis available.</p>
        )}
      </section>

      {/* STRENGTHS */}

      <section style={cardStyle}>
        <h2 style={headingStyle}>
          Resume Strengths
        </h2>

        <ul style={listStyle}>
          {ats.strengths?.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </section>

      {/* WEAKNESSES */}

      <section style={cardStyle}>
        <h2 style={headingStyle}>
          Resume Weaknesses
        </h2>

        <ul style={listStyle}>
          {ats.weaknesses?.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </section>

      {/* IMPROVEMENTS */}

      <section style={cardStyle}>
        <h2 style={headingStyle}>
          Resume Improvement Suggestions
        </h2>

        <ul style={listStyle}>
          {ats.improvementSuggestions?.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </section>

      {/* FORMATTING */}

      <section style={cardStyle}>
        <h2 style={headingStyle}>
          Formatting & Readability Checks
        </h2>

        {ats.formattingChecks?.length ? (
          ats.formattingChecks.map((check, index) => (
            <div
              key={`${check.check}-${index}`}
              style={{
                padding: "12px 0",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <h3 style={{ fontWeight: "600" }}>
                {check.check}
              </h3>

              <p>Status: {check.status}</p>

              <p style={{ color: "#6b7280" }}>
                {check.feedback}
              </p>
            </div>
          ))
        ) : (
          <p>No formatting checks available.</p>
        )}
      </section>

      {/* INTERVIEW MATCH SCORE */}

      <section style={cardStyle}>
        <h2 style={headingStyle}>
          Interview Match Score
        </h2>

        <ATSScore score={report.matchScore} />

        <h2 style={headingStyle}>
          Technical Interview Questions
        </h2>

        {report.technicalQuestions?.map((item, index) => (
          <div
            key={item._id || index}
            style={{
              padding: "18px 0",
              borderBottom: "1px solid #e5e7eb",
            }}
          >
            <h3 style={{ fontWeight: "700" }}>
              {index + 1}. {item.question}
            </h3>

            <p style={{ color: "#6b7280", marginTop: "8px" }}>
              <strong>Purpose:</strong> {item.intention}
            </p>

            <p style={{ marginTop: "10px" }}>
              <strong>Suggested Answer:</strong>
            </p>

            <p style={{ lineHeight: "1.7" }}>
              {item.answer}
            </p>
          </div>
        ))}
      </section>

      {/* BEHAVIORAL QUESTIONS */}

      <section style={cardStyle}>
        <h2 style={headingStyle}>
          Behavioral Interview Questions
        </h2>

        {report.behavioralQuestions?.map((item, index) => (
          <div
            key={item._id || index}
            style={{
              padding: "18px 0",
              borderBottom: "1px solid #e5e7eb",
            }}
          >
            <h3 style={{ fontWeight: "700" }}>
              {index + 1}. {item.question}
            </h3>

            <p style={{ color: "#6b7280", marginTop: "8px" }}>
              <strong>Purpose:</strong> {item.intention}
            </p>

            <p style={{ marginTop: "10px" }}>
              <strong>Suggested Answer:</strong>
            </p>

            <p style={{ lineHeight: "1.7" }}>
              {item.answer}
            </p>
          </div>
        ))}
      </section>

      {/* SKILL GAPS */}

      <section style={cardStyle}>
        <h2 style={headingStyle}>
          Interview Skill Gaps
        </h2>

        {report.skillGaps?.map((item, index) => (
          <div
            key={index}
            style={{
              padding: "15px 0",
              borderBottom: "1px solid #e5e7eb",
            }}
          >
            <h3 style={{ fontWeight: "700" }}>
              {item.skill}
            </h3>

            <p>
              Severity: {item.severity}
            </p>
          </div>
        ))}
      </section>

      {/* PREPARATION ROADMAP */}

      <section style={cardStyle}>
        <h2 style={headingStyle}>
          7-Day Interview Preparation Roadmap
        </h2>

        {report.preparationPlan?.map((item, index) => (
          <div
            key={index}
            style={{
              padding: "18px 0",
              borderBottom: "1px solid #e5e7eb",
            }}
          >
            <h3 style={{ fontSize: "18px", fontWeight: "700" }}>
              Day {item.day}: {item.focus?.join(", ")}
            </h3>

            <ul style={listStyle}>
              {item.task?.map((task, taskIndex) => (
                <li key={taskIndex}>{task}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

    </div>
  );
}

export default Interview;
