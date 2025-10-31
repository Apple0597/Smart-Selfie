# Model Inventory — Milestone 2

> Maintainer: rayyan ahmed  
> Generated: 2025-09-09

## How to use
- Add each model into the appropriate folder under models/.
- Fill Source, Input shape and Preprocessing fields.
- Use this file in PRs to document added models.

---

## Emotion / Smile models (existing)
### 1) FERPlus (ONNX)
- *File*: models/smile_detection/emotion-ferplus-8.onnx
- *Format*: ONNX
- *Input shape*: (1,1,64,64) grayscale (batchable to (N,1,64,64))
- *Preprocessing*: convert to gray, resize to 64×64, float32, no normalization (model expects raw logits)
- *Output*: 8 logits (softmax → probabilities). Index mapping: ["neutral","happiness","surprise","sadness","anger","disgust","fear","contempt"]
- *Source / notes*: Add URL or origin here
- *License*: <fill>
- *Status*: loaded / tested

### 2) fer2013 keras model (if present)
- *File*: models/smile_detection/fer2013/emotion_detection_model.h5
- *Format*: Keras H5
- *Input*: (1,48,48,1) or similar — check model
- *Preprocessing*: convert to gray, resize 48x48, scale 0-1
- *Status*: <fill>

### 3) (MediaPipe expression / optional)
- *File*: n/a (mediapipe runtime)
- *Format*: runtime library
- *Notes*: MediaPipe face mesh can be used to derive expression heuristics.

---

## Age models
### 1) Caffe age_net
- *File*: models/age_prediction/age_net.caffemodel
- *Proto*: models/age_prediction/age_deploy.prototxt
- *Format*: Caffe
- *Input*: (1,227,227,3) BGR, mean subtraction (78.426,87.7689,114.8958)
- *Output*: 8 bucket scores → normalize to probabilities
- *Status*: loaded / tested

### 2) ResNet50 ONNX (optional)
- *File*: models/age_prediction/resnet_age/resnet50-v1-12.onnx
- *Format*: ONNX
- *Input*: (1,3,224,224) RGB normalized with ImageNet mean/std
- *Status*: loaded / tested

---

## Gender models (optional)
### Gender Caffe
- *File*: models/gender_prediction/gender_net.caffemodel
- *Proto*: models/gender_prediction/gender_deploy.prototxt
- *Format*: Caffe
- *Input*: (1,227,227,3), mean (104,117,123)
- *Output*: logits or probabilities
- *Status*: <fill>

---

## Face detection models
### UltraLight (ONNX)
- *File*: models/face_detection/version-RFB-320.onnx
- *Format*: ONNX
- *Input*: (1,3,240,320) or similar — check code
- *Status*: loaded / tested

### OpenCV Haar (fallback)
- *File*: n/a (uses OpenCV built-in haarcascade)
- *Status*: available as fallback

---

## TODO: add these models to the repo
- ResNet-based age models (VGG-Face age, resnet-age)
- Alternate emotion models from HuggingFace (FER2013 checkpoints)
- TFLite-converted versions for mobile/edge testing

---

## Notes & conventions
- Keep original models under models/<task>/original/ and optimized under models/<task>/optimized/.
- For each new model, fill: Input shape, Preprocessing, Source, License.
- When adding a new model, run src/tools/benchmark_perf.py to add it to benchmark results.