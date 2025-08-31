import io
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from agents.thumbnail_generator.thumbnail_agent import ThumbnailGeneratorAgent
import os
from dotenv import load_dotenv

from config import settings

# Load environment variables
load_dotenv()

app = FastAPI(
    title="Social Content Engine API",
    description="AI-powered social media content automation",
    version="1.0.0"
)

# CORS middleware - ADD PORT 5173 HERE
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "https://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {
        "message": "Social Content Engine Backend Running",
        "status": "healthy",
        "version": "1.0.0"
    }

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "backend"}

# if __name__ == "__main__":
#     import uvicorn
#     uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
# Initialize thumbnail agent
thumbnail_agent = ThumbnailGeneratorAgent()

@app.post("/api/generate-thumbnails")
async def generate_thumbnails(
    user_photo: UploadFile = File(...),
    video_type: str = Form(...),
    style: str = Form(...),
    mood: str = Form(...),
    photo_placement: str = Form(...),
    additional_details: str = Form("")
):
    """Generate thumbnail variations"""
    
    try:
        # Read uploaded photo
        photo_data = await user_photo.read()
        
        # Prepare user input
        user_input = {
            "video_type": video_type,
            "style": style,
            "mood": mood,
            "photo_placement": photo_placement,
            "additional_details": additional_details
        }
        
        # Generate thumbnails
        result = await thumbnail_agent.generate_thumbnails(user_input, photo_data)
        
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/download-thumbnails-zip")
async def download_thumbnails_zip(thumbnails: list):
    """Download all thumbnails as ZIP"""
    
    try:
        zip_data = thumbnail_agent.create_zip_download(thumbnails)
        
        return StreamingResponse(
            io.BytesIO(zip_data),
            media_type="application/zip",
            headers={"Content-Disposition": "attachment; filename=thumbnails.zip"}
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@app.get("/api/test-ai")
async def test_ai_services():
    """Test AI services connectivity - MOCK VERSION"""
    return {
        "success": True,
        "openai_working": True,
        "gemini_configured": True,
        "mock": True
    }
@app.post("/api/generate-thumbnails")
async def generate_thumbnails(
    user_photo: UploadFile = File(...),
    video_type: str = Form(...),
    style: str = Form(...),
    mood: str = Form(...),
    photo_placement: str = Form(...),
    additional_details: str = Form("")
):
    """Generate thumbnail variations - MOCK VERSION for MVP"""
    
    try:
        # Read uploaded photo
        photo_data = await user_photo.read()
        
        # Convert to base64 for mock response
        import base64
        photo_base64 = base64.b64encode(photo_data).decode('utf-8')
        
        # Mock response with user's uploaded photo
        return {
            "success": True,
            "horizontal_thumbnails": [photo_base64, photo_base64],  # Return photo twice
            "vertical_thumbnails": [photo_base64],  # Return photo once
            "enhanced_prompt": f"Mock thumbnail for {video_type} video with {style} style and {mood} mood"
        }
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

@app.post("/api/download-thumbnails-zip")
async def download_thumbnails_zip(thumbnails: list):
    """Download all thumbnails as ZIP - MOCK VERSION"""
    
    try:
        import zipfile
        import io
        import base64
        
        zip_buffer = io.BytesIO()
        
        with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
            for i, thumbnail_base64 in enumerate(thumbnails):
                try:
                    image_data = base64.b64decode(thumbnail_base64)
                    zip_file.writestr(f"thumbnail_{i+1}.png", image_data)
                except:
                    pass  # Skip invalid base64
        
        zip_buffer.seek(0)
        
        from fastapi.responses import StreamingResponse
        return StreamingResponse(
            io.BytesIO(zip_buffer.getvalue()),
            media_type="application/zip",
            headers={"Content-Disposition": "attachment; filename=thumbnails.zip"}
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
