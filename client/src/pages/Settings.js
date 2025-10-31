// pages/Settings.js
import { useEffect, useState } from "react";

export default function Settings() {
  const [ageThreshold, setAgeThreshold] = useState(0.5);
  const [genderThreshold, setGenderThreshold] = useState(0.5);
  const [emotionThreshold, setEmotionThreshold] = useState(0.5);
  const [autoCapture, setAutoCapture] = useState(false);
  const [resolution, setResolution] = useState("640x480");

  // Load saved settings
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("appSettings"));
    if (saved) {
      setAgeThreshold(saved.ageThreshold ?? 0.5);
      setGenderThreshold(saved.genderThreshold ?? 0.5);
      setEmotionThreshold(saved.emotionThreshold ?? 0.5);
      setAutoCapture(saved.autoCapture ?? false);
      setResolution(saved.resolution ?? "640x480");
    }
  }, []);

  // Save settings
  const saveSettings = () => {
    const settings = {
      ageThreshold,
      genderThreshold,
      emotionThreshold,
      autoCapture,
      resolution,
    };
    localStorage.setItem("appSettings", JSON.stringify(settings));
    alert("Settings saved!");
  };

  return (
    <div
      className="page-container"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
      }}
    >
      <div
        className="main-card"
        style={{
          width: "80%",
          maxWidth: "600px",
          color: "white",
          textAlign: "center",
        }}
      >
        <h1 className="section-title" style={{ marginBottom: "20px" }}>
          Settings
        </h1>

        {/* Age Threshold */}
        <div className="form-group" style={{ marginBottom: "20px" }}>
          <label>Age Confidence Threshold: {ageThreshold}</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={ageThreshold}
            onChange={(e) => setAgeThreshold(parseFloat(e.target.value))}
            style={{ width: "100%" }}
          />
        </div>

        {/* Gender Threshold */}
        <div className="form-group" style={{ marginBottom: "20px" }}>
          <label>Gender Confidence Threshold: {genderThreshold}</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={genderThreshold}
            onChange={(e) => setGenderThreshold(parseFloat(e.target.value))}
            style={{ width: "100%" }}
          />
        </div>

        {/* Emotion Threshold */}
        <div className="form-group" style={{ marginBottom: "20px" }}>
          <label>Emotion Confidence Threshold: {emotionThreshold}</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={emotionThreshold}
            onChange={(e) => setEmotionThreshold(parseFloat(e.target.value))}
            style={{ width: "100%" }}
          />
        </div>

        {/* Auto Capture */}
        <div className="form-group" style={{ marginBottom: "20px" }}>
          <label>
            <input
              type="checkbox"
              checked={autoCapture}
              onChange={(e) => setAutoCapture(e.target.checked)}
              style={{ marginRight: "8px" }}
            />
            Enable Auto Capture by Default
          </label>
        </div>

        {/* Camera Resolution */}
        <div className="form-group" style={{ marginBottom: "20px" }}>
          <label>
            Camera Resolution:{" "}
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              style={{ marginLeft: "10px" }}
            >
              <option value="640x480">640x480</option>
              <option value="1280x720">1280x720</option>
              <option value="1920x1080">1920x1080</option>
            </select>
          </label>
        </div>

        {/* Save Button */}
        <button className="primary-btn" onClick={saveSettings}>
          Save Settings
        </button>
      </div>
    </div>
  );
}