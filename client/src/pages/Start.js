// pages/Start.js
import { useEffect, useRef, useState, useCallback } from "react";
import axios from "axios";

export default function Start() {
  const [cameraOn, setCameraOn] = useState(true);
  const [autoCapture, setAutoCapture] = useState(false); // ✅ new state
  const [info, setInfo] = useState({});
  const [gallery, setGallery] = useState(() => {
    return JSON.parse(localStorage.getItem("gallery")) || [];
  });
  const videoRef = useRef();

  // Capture photo
  const capturePhoto = useCallback(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    const canvas = document.createElement("canvas");
    canvas.width = videoElement.width;
    canvas.height = videoElement.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

    const imgData = canvas.toDataURL("image/png");
    const newPhoto = { img: imgData, emotion: info.emotion };

    setGallery((prev) => {
      const updated = [...prev, newPhoto];
      localStorage.setItem("gallery", JSON.stringify(updated));
      return updated;
    });
  }, [info]);

  // Fetch prediction info
  useEffect(() => {
    const interval = setInterval(() => {
      if (cameraOn) {
        axios.get("http://127.0.0.1:5000/info").then((res) => {
          setInfo(res.data);

          // ✅ Auto capture on happiness
          if (autoCapture && res.data.emotion?.toLowerCase() === "happiness") {
            capturePhoto();
          }
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [cameraOn, autoCapture, capturePhoto]);

  return (
    <div style={{ padding: "30px" }}>
      <div style={{ display: "flex", gap: "20px" }}>
        {/* Video Card */}
        <div
          style={{
            flex: 2,
            background: "rgba(255,255,255,0.1)",
            backdropFilter: "blur(8px)",
            borderRadius: "16px",
            padding: "20px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            textAlign: "center",
          }}
        >
          {/* Camera Toggle */}
          <button
            onClick={() => setCameraOn(!cameraOn)}
            style={{
              marginBottom: "10px",
              marginRight: "10px",
              padding: "10px 16px",
              border: "none",
              borderRadius: "8px",
              background: cameraOn ? "#ef4444" : "#4ade80",
              color: "white",
              cursor: "pointer",
            }}
          >
            {cameraOn ? "Turn Camera OFF" : "Turn Camera ON"}
          </button>

          {/* Auto Capture Toggle */}
          <button
            onClick={() => setAutoCapture(!autoCapture)}
            style={{
              marginBottom: "10px",
              padding: "10px 16px",
              border: "none",
              borderRadius: "8px",
              background: autoCapture ? "#facc15" : "#3b82f6",
              color: "white",
              cursor: "pointer",
            }}
          >
            {autoCapture ? "Auto Capture: ON" : "Auto Capture: OFF"}
          </button>

          {/* Video */}
          {cameraOn ? (
            <img
              ref={videoRef}
              src="http://127.0.0.1:5000/video_feed"
              alt="Live Stream"
              style={{
                width: "480px",
                height: "auto",
                borderRadius: "12px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.5)",
                display: "block",
                margin: "0 auto",
              }}
              crossOrigin="anonymous"
            />
          ) : (
            <p style={{ textAlign: "center", color: "white" }}>Camera is turned off</p>
          )}

          {/* Manual Capture */}
          <button
            onClick={capturePhoto}
            style={{
              marginTop: "15px",
              padding: "10px 16px",
              border: "none",
              borderRadius: "8px",
              background: "white",
              cursor: "pointer",
              transition: "0.3s",
            }}
            onMouseOver={(e) => (e.target.style.background = "red")}
            onMouseOut={(e) => (e.target.style.background = "white")}
          >
            Capture Now
          </button>
        </div>

        {/* Prediction Card */}
        <div
          style={{
            flex: 1,
            background: "rgba(203, 91, 93, 0.8)",
            color: "white",
            borderRadius: "16px",
            padding: "20px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          }}
        >
          <h2 style={{ marginBottom: "15px" }}>Predictions</h2>

          <div style={{ display: "grid", gap: "15px" }}>
            <div style={{ background: "rgba(255,255,255,0.1)", padding: "10px", borderRadius: "8px" }}>
              <b>Emotion:</b> {info.emotion} ({info.emotion_conf}%)
            </div>
            <div style={{ background: "rgba(255,255,255,0.1)", padding: "10px", borderRadius: "8px" }}>
              <b>Age:</b> {info.age} ({info.age_conf}%)
            </div>
            <div style={{ background: "rgba(255,255,255,0.1)", padding: "10px", borderRadius: "8px" }}>
              <b>Gender:</b> {info.gender} ({info.gender_conf}%)
            </div>
          </div>
        </div>
      </div>

      {/* Captured Gallery Preview */}
      {gallery.length > 0 && (
        <div style={{ marginTop: "30px" }}>
          <h2>Captured Photos</h2>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {gallery.map((g, i) => (
              <div key={i}>
                <img
                  src={g.img}
                  alt={`capture-${i}`}
                  style={{
                    width: "100px",
                    borderRadius: "6px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.5)",
                  }}
                />
                <p style={{ textAlign: "center" }}>{g.emotion}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}