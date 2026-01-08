from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import pypdf
import io
import asyncio

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for recent uploads (Non-persistent for hackathon)
recent_uploads = []

@app.get("/recent-uploads")
def get_recent_uploads():
    return recent_uploads

import easyocr
import numpy as np

# Initialize Reader (loads model into memory)
# Using CPU for compatibility
reader = easyocr.Reader(['en'], gpu=False)

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    # Simulate processing delay
    await asyncio.sleep(2)
    
    text = ""
    file_size_kb = 0
    ocr_triggered = False

    try:
        content = await file.read()
        file_size_kb = len(content) / 1024
        
        if file.filename.lower().endswith('.pdf'):
            # 1. Try pypdf first (Text PDF)
            try:
                pdf = pypdf.PdfReader(io.BytesIO(content))
                for page in pdf.pages:
                    extracted = page.extract_text()
                    if extracted:
                        text += extracted
            except Exception as e:
                print(f"pypdf error: {e}")

            # 2. If text is empty, try OCR (Image PDF)
            # PROPER OCR: Convert PDF page to image -> EasyOCR
            # ERROR: We cannot easily convert PDF to image without poppler/pdf2image on Windows.
            # WORKAROUND: We will tell the user we found 0 text if pypdf fails, 
            # UNLESS the user uploads an actual IMAGE file (jpg/png) which we can handle.
            
            if not text.strip():
                 text = "[PDF OCR NOT AVAILABLE SYSTEM-WIDE] Please upload a JPG/PNG of this document for OCR, or a text-based PDF."
                 
        else:
            # 3. Handle Image Uploads (JPG/PNG)
            ocr_triggered = True
            try:
                # EasyOCR result is a list of text segments
                result = reader.readtext(content, detail=0)
                
                # Join with newlines to preserve some structure, rather than just spaces
                # This helps with readability of lists and headers
                raw_text = "\n".join(result)
                
                # Aggressive Cleaning of OCR noise
                # 1. Global noise removal
                raw_text = re.sub(r'[|*<>_]', '', raw_text) # Remove common OCR noise chars
                
                # 2. Join phrases that were split (Paragraph Reconstruction)
                lines = raw_text.split('\n')
                merged_text = ""
                for line in lines:
                    line = line.strip()
                    # Skip garbage
                    if len(line) < 3 or (not any(c.isalpha() for c in line)):
                        continue
                        
                    # Heuristic: If line ends with a letter, it likely continues to next line
                    # If it ends with ., it's a sentence end.
                    if merged_text and merged_text[-1].isalpha() and line[0].isalpha():
                        merged_text += " " + line
                    else:
                        merged_text += "\n" + line
                
                text = merged_text.strip()

            except Exception as e:
                text = f"OCR Error: {e}"

    except Exception as e:
        text = f"File Read Error: {e}"
            
    # Add to recent uploads list
    recent_uploads.insert(0, {
        "filename": file.filename,
        "size": f"{file_size_kb:.1f} KB",
        "time": "Just now"
    })
    
    if len(recent_uploads) > 10:
        recent_uploads.pop()

    char_count = len(text)
    prefix = "OCR READ (Image):" if ocr_triggered else "PDF READ (Text):"
    
    debug_info = f"DEBUG INFO: Filename: '{file.filename}'. Strategy: {prefix}. Extracted {char_count} chars."
    
    # Store text globally for the Chat Feature (Hackathon only - distinct per user in prod)
    global last_extracted_text
    last_extracted_text = text

    # Improved Preview formatting: show first 1000 chars to be useful
    simplified_preview = text[:2000] + "..." if len(text) > 2000 else (text if text else "NO TEXT FOUND.")
    
    # --- SMART RENAMING FEATURE ---
    # Heuristic: Check first 500 chars for document type keywords
    smart_name = "Document_Scan.pdf"
    lower_text = text[:500].lower()
    
    import datetime
    current_year = datetime.datetime.now().year
    
    doc_types = {
        "lease": "Lease_Agreement",
        "deed": "Deed_of_Trust",
        "contract": "Contract",
        "invoice": "Invoice",
        "receipt": "Receipt",
        "resume": "Resume",
        "cv": "CV",
        "ticket": "Ticket"
    }
    
    found_type = "Scanned_Doc"
    for keyword, name in doc_types.items():
        if keyword in lower_text:
            found_type = name
            break
            
    # Try to find a date (simple year check for now)
    # in a real app, use regex for dd/mm/yyyy
    found_year = str(current_year) 
    date_match = re.search(r'20[0-2][0-9]', text) # Matches 2000-2029
    if date_match:
        found_year = date_match.group(0)
        
    smart_name = f"{found_type}_{found_year}.pdf"

    # --- FEATURE 8: AUTO-REDACTION ---
    # Simple regex for Emails and Dates (Phone numbers are harder globally)
    redacted_text = text
    # Mask Emails
    redacted_text = re.sub(r'[\w\.-]+@[\w\.-]+', '[EMAIL REDACTED]', redacted_text)
    # Mask SSN-like (very basic)
    redacted_text = re.sub(r'\d{3}-\d{2}-\d{4}', '[SSN REDACTED]', redacted_text)
    
    # --- FEATURE 3: JURISDICTION VALIDATOR ---
    jurisdiction = "Unknown"
    states = ["California", "New York", "Texas", "Delaware", "India", "Karnataka", "Maharashtra", "West Bengal"]
    for state in states:
        if state.lower() in lower_text:
            jurisdiction = state
            break
            
    # --- FEATURE 6: CALENDAR DATES ---
    # Find dates like "October 22nd" or "22/10/2024"
    # Basic regex for demo
    important_dates = []
    date_patterns = [
        r'\d{1,2}(?:st|nd|rd|th)? of \w+, \d{4}', # 22nd of October, 2024
        r'\d{1,2} \w+ \d{4}', # 22 October 2008
        r'\d{2}/\d{2}/\d{4}' # 22/10/2024
    ]
    for pattern in date_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        for m in matches:
            if m not in important_dates:
                important_dates.append(m)

    return {
      "summary": f"**ANALYSIS REPORT**\n\n{debug_info}\n\n**EXTRACTED CONTENT (Cleaned):**\n\n{simplified_preview}\n\n*(Note: This is cleaned OCR text.)*",
      "smart_filename": smart_name,
      "redacted_text": redacted_text if redacted_text != text else None,
      "jurisdiction": jurisdiction,
      "important_dates": important_dates
    }

# Global storage for chat (hackathon mode)
last_extracted_text = "No document uploaded yet."

from pydantic import BaseModel
import difflib # For Fuzzy Matching

class ChatRequest(BaseModel):
    question: str

@app.post("/chat")
async def chat_with_document(request: ChatRequest):
    # RAG with Fuzzy Matching
    global last_extracted_text
    
    question = request.question.lower()
    # Remove Stop words
    stop_words = ["what", "is", "the", "a", "an", "does", "this", "have", "?", "in", "who"]
    keywords = [w for w in question.split() if w not in stop_words]
    
    sentences = last_extracted_text.split('\n')
    relevant_sentences = []
    
    if not keywords:
        return {"answer": "Please ask specific key terms."}
        
    for sentence in sentences:
        s_lower = sentence.lower()
        for keyword in keywords:
            # 1. Direct Match
            if keyword in s_lower:
                relevant_sentences.append(sentence)
                break
            # 2. Fuzzy Match (handle OCR Typos like 'SFTTLOR' vs 'Settlor')
            # Check if any word in sentence looks like keyword
            s_words = s_lower.split()
            matches = difflib.get_close_matches(keyword, s_words, n=1, cutoff=0.7)
            if matches:
                relevant_sentences.append(sentence)
                break
                
    if relevant_sentences:
        unique = list(set(relevant_sentences))
        answer = " ".join(unique[:3])
        return {"answer": f"Found this relevant info:\n\n{answer}"}
    else:
        return {"answer": "I couldn't find that specific information. Since OCR text can be imperfect, try using simpler keywords from the document text you see."}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port="8000")
```
