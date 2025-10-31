// src/components/InfoPanel.js
import { useEffect, useState } from "react";
import axios from "axios";

export default function InfoPanel() {
  const [info, setInfo] = useState({});

  useEffect(() => {
    const interval = setInterval(() => {
      axios.get("http://127.0.0.1:5000/info").then(res => setInfo(res.data));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white shadow-md rounded-xl p-4">
      <h2 className="text-xl font-bold mb-2">Latest Predictions</h2>
      <ul className="space-y-1">
        <li><b>Emotion:</b> {info.emotion} ({info.emotion_conf}%)</li>
        <li><b>Age:</b> {info.age} ({info.age_conf}%)</li>
        <li><b>Gender:</b> {info.gender} ({info.gender_conf}%)</li>
      </ul>

      <h2 className="text-xl font-bold mt-4 mb-2">Trends</h2>
      <ul className="space-y-1">
        <li><b>Emotion Trend:</b> {info.emotion_trend}</li>
        <li><b>Age Trend:</b> {info.age_trend}</li>
        <li><b>Gender Trend:</b> {info.gender_trend}</li>
      </ul>
    </div>
  );
}