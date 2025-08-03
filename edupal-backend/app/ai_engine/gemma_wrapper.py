
import onnxruntime as ort
import numpy as np

# Load tokenizer (assumes sentencepiece or HF tokenizer)
from transformers import AutoTokenizer
tokenizer = AutoTokenizer.from_pretrained("google/gemma-2b")

# Load the ONNX model (quantized version ideally)
session = ort.InferenceSession("models/gemma-2b-quant.onnx")

def gemma_infer(prompt: str, max_tokens=128) -> str:
    inputs = tokenizer(prompt, return_tensors="np", padding=True)
    
    # Prepare ONNX inputs
    ort_inputs = {
        "input_ids": inputs["input_ids"],
        "attention_mask": inputs["attention_mask"]
    }

    # Run inference
    outputs = session.run(None, ort_inputs)
    generated_ids = np.argmax(outputs[0], axis=-1)

    # Decode tokens
    return tokenizer.decode(generated_ids[0], skip_special_tokens=True)