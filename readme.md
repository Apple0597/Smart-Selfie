# Smart Selfie App

A Python-based real-time selfie application for **emotion, age, and gender detection**. Uses lightweight models for CPU-friendly real-time inference and provides optional DeepFace integration.

# 1. Create and activate virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# 2. Install backend dependencies
cd backend
pip install -r requirements.txt

# 3. Run backend server
python app.py

# 4. Turn ON camera (PowerShell command)
Note: camera starts only after this command
Invoke-RestMethod -Uri "http://127.0.0.1:5000/toggle_camera" -Method POST -Body '{"action":"on"}' -ContentType "application/json"


# 5. Run front-end
cd ../client
npm install   # first time only
npm start


# How it Works
# Module
OpenCv DNN - Face detection
Caffe Models - Age and Gender prediction
ONNX Model - Emotion recognition
React UI - User Interface and UX
Flask - Video stream and inference backend