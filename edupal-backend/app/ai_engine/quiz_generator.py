import uuid
from llama_cpp import Llama
from app.ai_engine.prompt_builder import build_prompt

model_path = "models/gemma-3n-E4B-it-Q4_K_M.gguf"
llm = Llama(model_path=model_path, n_threads=4)

def generate_quiz(topic:str, level:str):
    prompt = f"Generate 5 {level} level multiple choice questions on {topic}."
    resp = llm(prompt, max_tokens=512)
    text = resp["choices"][0]["text"]
    # Simple placeholder parsing
    questions = []
    for idx, line in enumerate(text.split("\n\n")[:5]):
        parts = line.split(";")
        if len(parts) == 2:
            questions.append({"question": parts[0].strip(), "options": [], "correct_answer": parts[1].strip()})
    return {"quiz_id": str(uuid.uuid4()), "questions": questions}
