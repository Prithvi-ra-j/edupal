from app.ai_engine.gemma_runner import generate_response

prompt = "Q: Who discovered gravity?\nA:"
print("Model response:\n", generate_response(prompt))
