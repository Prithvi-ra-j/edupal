from fastapi import APIRouter, File, UploadFile
from PIL import Image
import pytesseract
import io

from app.ai_engine.gemma_wrapper import gemma_infer  # or your actual LLM function

router = APIRouter()

# Set this if on Windows
# pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

@router.post("/solve_image")
async def solve_image(file: UploadFile = File(...)):
    image_bytes = await file.read()
    image = Image.open(io.BytesIO(image_bytes))

    # OCR extraction
    extracted_text = pytesseract.image_to_string(image)

    # Send to Gemma
    response = gemma_infer(extracted_text)
    return {"question": extracted_text, "answer": response}
