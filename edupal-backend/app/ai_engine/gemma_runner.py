# from llama_cpp import Llama
# import os

# # Set the correct path to your GGUF model
# MODEL_PATH = os.path.join("models", "gemma-3n-E4B-it-Q4_K_M.gguf")

# # Initialize the model
# llm = Llama(
#     model_path=MODEL_PATH,
#     n_ctx=2048,
#     n_threads=6,     # Adjust based on your system's CPU
#     n_batch=512,
#     use_mlock=False, # Set to True only if you want to lock model in RAM
#     embedding=False  # Set to True only if you want to use embeddings
# )

# def run_gemma(prompt: str) -> str:
#     # Format the prompt with tokens expected by the Gemma model
#     full_prompt = f"<bos><start_of_turn>user\n{prompt}<end_of_turn>\n<start_of_turn>model\n"

#     # Run inference
#     output = llm(
#         prompt=full_prompt,
#         max_tokens=256,
#         stop=["<end_of_turn>"],  # Stops at the model's turn end
#         temperature=0.7,         # Optional: tweak for creativity
#         top_p=0.9,               # Optional: tweak for diversity
#         echo=False               # Don't return the prompt itself
#     )

#     # Return just the model's response text
#     return output["choices"][0]["text"].strip()
