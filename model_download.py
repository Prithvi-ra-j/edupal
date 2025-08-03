from huggingface_hub import hf_hub_download

model_path = hf_hub_download(
    repo_id="unsloth/gemma-3n-E4B-it-GGUF",
    filename="gemma-3n-E4B-it-F16.gguf",  # or Q4_K_M if you want quantized
    local_dir="./models"
)

print("Model saved at:", model_path)

