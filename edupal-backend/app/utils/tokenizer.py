# Optional tokenizer utilities (e.g. chunking long text)
def chunk_text(s: str, max_len=500):
    return [s[i:i+max_len] for i in range(0, len(s), max_len)]
