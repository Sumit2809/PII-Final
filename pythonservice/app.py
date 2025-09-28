# python-service/app.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict
import base64
from detectors import detect_pii_from_bytes, redact_bytes
import uvicorn

# Initialize the FastAPI application
app = FastAPI(
    title="PII Detection & Redaction Service",
    description="A microservice to perform OCR, detect PII entities, and redact documents.",
    version="2.0.0"
)

# --- Pydantic Models for API Data Validation ---

class DetectRequest(BaseModel):
    """Defines the expected input for the /detect endpoint."""
    file_b64: str
    filename: Optional[str] = "upload"

class DetectResponse(BaseModel):
    """Defines the output structure for the /detect endpoint."""
    summary: Dict[str, int]
    entities: List[Dict]

class RedactRequest(BaseModel):
    """
    Defines the expected input for the /redact endpoint.
    Crucially, it expects a list of specific entity objects to redact, not just labels.
    """
    file_b64: str
    filename: Optional[str] = "upload"
    entities: List[Dict]  # A list of specific PII objects detected previously
    mode: Optional[str] = "black"
    partial: Optional[bool] = False

class RedactResponse(BaseModel):
    """Defines the output structure for the /redact endpoint."""
    file_b64: str
    filename: str

# --- API Endpoints ---

@app.get("/")
def read_root():
    """A simple root endpoint to confirm the service is running."""
    return {"status": "PII Detection Service is active"}

@app.post("/detect", response_model=DetectResponse)
def detect_endpoint(payload: DetectRequest):
    """
    Receives a base64 encoded file, runs PII detection, and returns all findings.
    """
    try:
        file_bytes = base64.b64decode(payload.file_b64)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid base64 file content: {e}")

    # Delegate the heavy processing to the detectors.py module
    entities, summary = detect_pii_from_bytes(file_bytes, payload.filename)
    
    return {"summary": summary, "entities": entities}

@app.post("/redact", response_model=RedactResponse)
def redact_endpoint(payload: RedactRequest):
    """
    Receives a base64 encoded file and a specific list of PII entities to redact.
    """
    try:
        file_bytes = base64.b64decode(payload.file_b64)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid base64 file content: {e}")

    # Delegate the redaction process, passing the specific entities
    redacted_bytes, out_name = redact_bytes(
        file_bytes,
        payload.filename,
        entities=payload.entities, # Pass the specific list of entities
        mode=payload.mode,
        partial=payload.partial
    )
    
    # Encode the final redacted file back to base64 for the JSON response
    out_b64 = base64.b64encode(redacted_bytes).decode("utf-8")
    
    return {"file_b64": out_b64, "filename": out_name}

# This block allows you to run the server directly for development
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
