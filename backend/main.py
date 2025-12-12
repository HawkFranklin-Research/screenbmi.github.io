
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uvicorn
import shutil
import os
import uuid
import sys
from pathlib import Path

# Add core to path
sys.path.append(str(Path(__file__).parent))

from core.service import VisionService

app = FastAPI()

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Service
# We do this lazily or on startup.
service = None

@app.on_event("startup")
async def startup_event():
    global service
    try:
        service = VisionService()
    except Exception as e:
        print(f"Failed to load Vision Service: {e}")

@app.get("/")
def read_root():
    return {"message": "VisionTrueBMI Backend is running"}

@app.post("/analyze")
async def analyze_image(file: UploadFile = File(...)):
    global service
    if not service:
        raise HTTPException(status_code=503, detail="Service not initialized")
    
    # Save to temp file
    temp_filename = f"temp_{uuid.uuid4()}.jpg"
    temp_path = Path(temp_filename)
    
    try:
        with temp_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Analyze
        result = service.analyze_image(str(temp_path))
        
        return result
        
    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Cleanup
        if temp_path.exists():
            os.remove(temp_path)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
