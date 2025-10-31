# benchmark.py
# Run benchmarks across all registered models and save CSV
import os
import csv
import glob
import cv2
import numpy as np
from model_wrappers import (
    ModelManager,
    SmileFERPlusONNX,
    SmileFER2013Keras,
    AgeCaffe,
    AgeResNetONNX
)
from performance import measure_inference_time, measure_fps, measure_memory_usage

OUT_CSV = "benchmark_results.csv"
TEST_IMAGES_DIR = "../models/test_images"  # put your sample images here

def load_test_images(max_images=20):
    imgs = []
    if os.path.isdir(TEST_IMAGES_DIR):
        files = glob.glob(os.path.join(TEST_IMAGES_DIR, "*"))
        files = [f for f in files if f.lower().endswith((".jpg", ".jpeg", ".png"))]
        files = files[:max_images]
        for f in files:
            img = cv2.imread(f)
            if img is not None:
                imgs.append(img)
    # If none found, create synthetic face-like crops
    if len(imgs) == 0:
        for _ in range(10):
            imgs.append((np.random.randint(0,255,(224,224,3))).astype(np.uint8))
    return imgs

def run_bench():
    imgs = load_test_images()
    manager = ModelManager()

    # register models (only register what exists)
    # Smile
    try:
        manager.register_smile("ferplus_onnx", SmileFERPlusONNX())
    except Exception as e:
        print("Skipping FER+ ONNX:", e)
    try:
        manager.register_smile("fer2013_keras", SmileFER2013Keras())
    except Exception as e:
        print("Skipping FER2013 Keras:", e)

    # Age
    try:
        manager.register_age("age_caffe", AgeCaffe())
    except Exception as e:
        print("Skipping Age Caffe:", e)
    try:
        manager.register_age("age_resnet", AgeResNetONNX())
    except Exception as e:
        print("Skipping Age ResNet:", e)

    rows = []
    # Benchmark smile models
    for name, model in manager.smile_models.items():
        print("Benchmarking smile model:", name)
        manager.set_active_smile(name)
        # pick a sample face crop for benchmarking (resize to appropriate)
        sample = cv2.resize(imgs[0], (64,64)) if isinstance(model, (SmileFERPlusONNX, SmileFER2013Keras)) else imgs[0]
        # inference time
        it = measure_inference_time(lambda x: model.predict(x), sample)
        fps = measure_fps(lambda x: model.predict(x), sample, duration_seconds=3)
        mem = measure_memory_usage()
        rows.append({
            "model_type": "smile",
            "model_name": name,
            "avg_ms": it["avg_ms"],
            "median_ms": it["median_ms"],
            "std_ms": it["std_ms"],
            "fps": fps["fps"],
            "mem_rss_bytes": mem,
            "notes": ""
        })

    # Benchmark age models
    for name, model in manager.age_models.items():
        print("Benchmarking age model:", name)
        manager.set_active_age(name)
        # select appropriate sample size
        sample = cv2.resize(imgs[0], (227,227)) if hasattr(model, "preprocess") and isinstance(model, AgeCaffe) else cv2.resize(imgs[0], (224,224))
        it = measure_inference_time(lambda x: model.predict(x), sample)
        fps = measure_fps(lambda x: model.predict(x), sample, duration_seconds=3)
        mem = measure_memory_usage()
        rows.append({
            "model_type": "age",
            "model_name": name,
            "avg_ms": it["avg_ms"],
            "median_ms": it["median_ms"],
            "std_ms": it["std_ms"],
            "fps": fps["fps"],
            "mem_rss_bytes": mem,
            "notes": ""
        })

    # Save CSV
    with open(OUT_CSV, "w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()) if rows else ["model_type","model_name"])
        writer.writeheader()
        for r in rows:
            writer.writerow(r)

    print("Benchmark finished — results saved to", OUT_CSV)
    for r in rows:
        print(r)

if __name__ == "__main__":
    run_bench()
