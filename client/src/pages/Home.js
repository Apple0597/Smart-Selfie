// pages/Home.js
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh", // full screen height
        padding: "20px",
      }}
    >
      <div className="card" style={{ maxWidth: "600px", textAlign: "center" }}>
        <h1>Welcome to Smart Selfie</h1>
        <p style={{ marginTop: "15px", lineHeight: "1.6" }}>
          Smart Selfie is an AI-powered project that helps you capture smarter 
          selfies with real-time analysis.  
        </p>

        <ul
          style={{
            marginTop: "15px",
            lineHeight: "1.8",
            textAlign: "left", // keep bullets aligned left inside card
          }}
        >
          <li>📸 Capture selfies manually or automatically based on emotions</li>
          <li>😊 Detect emotions like happiness, sadness, anger, and more</li>
          <li>🎯 Estimate age and gender with confidence levels</li>
          <li>🖼 Save, delete, and manage captured selfies in your gallery</li>
          <li>⚙ Customize thresholds and camera settings in the Settings page</li>
        </ul>

        <div style={{ marginTop: "30px" }}>
          <button className="primary-btn" onClick={() => navigate("/start")}>
            Start Session
          </button>
        </div>
      </div>
    </div>
  );
}