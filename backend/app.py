import cv2
import numpy as np
import onnxruntime as ort
from flask import Flask, Response, jsonify, request, make_response
from collections import deque
from flask_cors import CORS
import time
import os

app = Flask(__name__)
CORS(app)

# ---------------- Global States ----------------
cap = None
camera_on = False

auto_capture = {
    "enabled": False,
    "emotions": []  # list of emotions like ["happiness", "sadness"]
}

# ---------------- Models ----------------
age_proto = "models/age_prediction/age_deploy.prototxt"
age_model = "models/age_prediction/age_net.caffemodel"
gender_proto = "models/gender_prediction/gender_deploy.prototxt"
gender_model = "models/gender_prediction/gender_net.caffemodel"

age_net = cv2.dnn.readNetFromCaffe(age_proto, age_model)
gender_net = cv2.dnn.readNetFromCaffe(gender_proto, gender_model)

AGE_BUCKETS = ['(0-2)', '(4-6)', '(8-12)', '(15-20)',
               '(25-32)', '(38-43)', '(48-53)', '(60-100)']
GENDER_LABELS = ["Male", "Female"]

EMOTIONS = ["neutral", "happiness", "surprise", "sadness",
            "anger", "disgust", "fear", "contempt"]

try:
    emotion_model_path = "../models/smile_detection/emotion-ferplus-8.onnx"
    emotion_sess = ort.InferenceSession(emotion_model_path, providers=["CPUExecutionProvider"])
    emo_in = emotion_sess.get_inputs()[0].name
    emo_out = emotion_sess.get_outputs()[0].name
    USE_EMOTION = True
    print("✅ Emotion model loaded")
except Exception as e:
    print("⚠ Emotion model not available:", e)
    emotion_sess, emo_in, emo_out, USE_EMOTION = None, None, None, False

# ---------------- Shared State ----------------
latest_info = {
    "emotion": "--", "emotion_conf": 0,
    "age": "--", "age_conf": 0,
    "gender": "--", "gender_conf": 0,
    "emotion_trend": "--",
    "age_trend": "--",
    "gender_trend": "--"
}

history = {
    "emotion": deque(maxlen=50),
    "age": deque(maxlen=50),
    "gender": deque(maxlen=50)
}

def most_common(lst):
    return max(set(lst), key=lst.count) if lst else "--"

def predict_emotion(face):
    gray = cv2.cvtColor(face, cv2.COLOR_BGR2GRAY)
    img = cv2.resize(gray, (64, 64)).astype(np.float32)
    blob = img[None, None, :, :]
    out = emotion_sess.run([emo_out], {emo_in: blob})[0].flatten()
    ex = np.exp(out - out.max())
    probs = ex / (ex.sum() + 1e-9)
    idx = int(np.argmax(probs))
    return EMOTIONS[idx], float(probs[idx])

# ---------------- Video Generator ----------------
def gen_frames():
    global latest_info, cap

    face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")

    while camera_on:
        ret, frame = cap.read()
        if not ret:
            continue

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, 1.1, 5, minSize=(60, 60))

        for (x, y, w, h) in faces:
            face = frame[y:y+h, x:x+w]

            # Age
            blob = cv2.dnn.blobFromImage(face, 1.0, (227, 227),
                                         (78.426, 87.769, 114.896), swapRB=False)
            age_net.setInput(blob)
            age_preds = age_net.forward()[0]
            age_idx = age_preds.argmax()
            age = AGE_BUCKETS[age_idx]
            age_conf = float(age_preds[age_idx])

            # Gender
            blob = cv2.dnn.blobFromImage(face, 1.0, (227, 227),
                                         (104, 117, 123), swapRB=False)
            gender_net.setInput(blob)
            gender_preds = gender_net.forward()[0]
            gender_idx = gender_preds.argmax()
            gender = GENDER_LABELS[gender_idx]
            gender_conf = float(gender_preds[gender_idx])

            # Emotion
            if USE_EMOTION:
                try:
                    emotion, emo_conf = predict_emotion(face)
                except Exception:
                    emotion, emo_conf = "--", 0.0
            else:
                emotion, emo_conf = "--", 0.0

            # History
            history["emotion"].append(emotion)
            history["age"].append(age)
            history["gender"].append(gender)

            # Trends
            emotion_trend = most_common(list(history["emotion"]))
            age_trend = most_common(list(history["age"]))
            gender_trend = most_common(list(history["gender"]))

            # Save latest info
            latest_info.update({
                "emotion": emotion, "emotion_conf": round(emo_conf*100, 1),
                "age": age, "age_conf": round(age_conf*100, 1),
                "gender": gender, "gender_conf": round(gender_conf*100, 1),
                "emotion_trend": emotion_trend,
                "age_trend": age_trend,
                "gender_trend": gender_trend
            })

            # Auto capture
            if auto_capture["enabled"] and emotion in auto_capture["emotions"]:
                timestamp = int(time.time())
                os.makedirs("captures", exist_ok=True)
                filename = f"captures/{emotion}_{timestamp}.jpg"
                cv2.imwrite(filename, face)
                print(f"📸 Auto captured {emotion} -> {filename}")

            # Overlay
            label = f"{emotion} | {age} | {gender}"
            cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)
            cv2.putText(frame, label, (x, y-10),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

        # Send frame
        ret, buffer = cv2.imencode('.jpg', frame)
        frame = buffer.tobytes()
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')

# ---------------- Routes ----------------
@app.route('/')
def index():
    return "Backend Running ✅"

@app.route('/video_feed')
def video_feed():
    if not camera_on:
        response = make_response("Camera is OFF", 400)
        response.headers.add("Access-Control-Allow-Origin", "*")
        response.headers.add("Access-Control-Allow-Headers", "Content-Type,Authorization")
        response.headers.add("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE,OPTIONS")
        return response

    response = Response(gen_frames(), mimetype='multipart/x-mixed-replace; boundary=frame')
    response.headers.add("Access-Control-Allow-Origin", "*")
    response.headers.add("Access-Control-Allow-Headers", "Content-Type,Authorization")
    response.headers.add("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE,OPTIONS")
    return response
@app.route('/info')
def info():
    return jsonify(latest_info)

@app.route('/toggle_camera', methods=["POST"])
def toggle_camera():
    global camera_on, cap
    data = request.json
    action = data.get("action")

    if action == "on" and not camera_on:
        cap = cv2.VideoCapture(0)
        camera_on = True
        return jsonify({"status": "Camera ON"})
    elif action == "off" and camera_on:
        camera_on = False
        if cap:
            cap.release()
        return jsonify({"status": "Camera OFF"})
    return jsonify({"status": "No change"})

@app.route('/set_autocapture', methods=["POST"])
def set_autocapture():
    global auto_capture
    data = request.json
    auto_capture["enabled"] = data.get("enabled", False)
    auto_capture["emotions"] = data.get("emotions", [])
    return jsonify({"status": "Auto capture updated", "settings": auto_capture})

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True, threaded=True)