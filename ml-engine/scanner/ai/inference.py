import numpy as np
from PIL import Image
from .model import model, IDX_TO_CLASS


def preprocess_binary(file_path):
    with open(file_path, 'rb') as f:
        data = f.read()

    arr = np.frombuffer(data, dtype=np.uint8)

    size = len(arr)
    side = int(np.ceil(np.sqrt(size)))
    padded = np.zeros(side * side, dtype=np.uint8)
    padded[:size] = arr
    square = padded.reshape(side, side)

    img = Image.fromarray(square).convert('RGB').resize((224, 224))
    img_array = np.array(img, dtype=np.float32) / 255.0
    img_array = np.expand_dims(img_array, axis=0)
    return img_array


def analyze_file(file_path):
    if model is None:
        return {'error': 'Model not loaded', 'is_malicious': False}

    img_array = preprocess_binary(file_path)
    input_name = model.get_inputs()[0].name
    predictions = model.run(None, {input_name: img_array})[0][0]

    idx = int(np.argmax(predictions))
    malware_class = IDX_TO_CLASS[str(idx)]
    confidence = round(float(predictions[idx]), 4)
    all_predictions = {IDX_TO_CLASS[str(i)]: round(float(predictions[i]), 4) for i in range(25)}

    return {
        'malware_class': malware_class,
        'confidence': confidence,
        'is_malicious': True,
        'all_predictions': all_predictions,
    }
