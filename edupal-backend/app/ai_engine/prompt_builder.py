def build_prompt(topic: str, mode: str = "normal"):
    if mode == "eli5":
        return f"""
You are a friendly tutor for a 5-year-old child.
Explain the following concept in a fun, very simple way — like a bedtime story.
Use short sentences, real-world examples, and avoid any hard words.

Topic: {topic}
"""
    else:
        return f"""
You are an expert tutor. Explain the concept clearly and concisely.

Topic: {topic}
"""
