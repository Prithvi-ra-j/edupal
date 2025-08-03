# app/utils/prompt_templates.py

prompt_templates = {
    "default": "Answer the question below in a simple and clear way:\n\nQuestion: {question}",

    "quiz_gen": (
        "Generate a quiz with 3 multiple-choice questions on the topic '{topic}'. "
        "Return JSON with this structure:\n"
        "{\n"
        "  \"quiz\": [\n"
        "    {\"question\": \"...\", \"options\": [\"A\", \"B\", \"C\", \"D\"], \"answer\": \"...\"},\n"
        "    ...\n"
        "  ]\n"
        "}"
    ),

    "explain_like_5": "Explain this like I’m 5:\n\n{question}",

    "fun_mode": "Make this educational but fun like a bedtime story:\n\n{question}",

    "formal_mode": "Give a concise academic answer to:\n\n{question}"
}
