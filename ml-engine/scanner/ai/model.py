import os
import json
import onnxruntime as ort

_dir = os.path.dirname(__file__)

with open(os.path.join(_dir, 'malvis_class_indices.json'), 'r') as f:
    IDX_TO_CLASS = json.load(f)

CLASS_NAMES = [IDX_TO_CLASS[str(i)] for i in range(25)]

MALICIOUS_FAMILIES = CLASS_NAMES

MODEL_PATH = os.path.join(_dir, 'malvis_model.onnx')


def load_model():
    if os.path.exists(MODEL_PATH):
        session = ort.InferenceSession(MODEL_PATH)
        print("MalVis ONNX model loaded")
        return session
    print("Model not found")
    return None


model = load_model()
