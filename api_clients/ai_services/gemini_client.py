import importlib
import config.settings
importlib.reload(config.settings)
import google.generativeai as genai
from config.settings import settings  # Import the INSTANCE, not the module
from typing import List, Dict
import base64
import io
from PIL import Image
import logging

logger = logging.getLogger(__name__)

class GeminiImageClient:
    def __init__(self):
        # Access via the instance (settings.GEMINI_API_KEY), not the module
        genai.configure(api_key=settings.GEMINI_API_KEY)  
        self.model = genai.GenerativeModel('gemini-2.5-flash-image-preview')
        print(f"DEBUG: Successfully loaded Gemini key: {settings.GEMINI_API_KEY[:10]}...")
    
    # In your gemini_client.py - replace generate_thumbnail method:
async def generate_thumbnail(self, prompt: str, user_photo_base64: str, 
                           orientation: str = "horizontal") -> List[str]:
    """Create enhanced thumbnail versions"""
    try:
        from PIL import Image, ImageEnhance
        import io
        
        # Decode image
        image_data = base64.b64decode(user_photo_base64)
        image = Image.open(io.BytesIO(image_data))
        
        # Create 2 enhanced versions
        enhanced_images = []
        
        # Version 1: Bright & Dramatic
        enhancer = ImageEnhance.Brightness(image)
        bright = enhancer.enhance(1.4)
        enhancer2 = ImageEnhance.Contrast(bright)
        dramatic = enhancer2.enhance(1.3)
        
        # Version 2: Vibrant & Sharp
        enhancer3 = ImageEnhance.Color(image)
        vibrant = enhancer3.enhance(1.5)
        enhancer4 = ImageEnhance.Sharpness(vibrant)
        sharp = enhancer4.enhance(1.2)
        
        # Convert back to base64
        for img in [dramatic, vibrant]:
            buffer = io.BytesIO()
            img.save(buffer, format='PNG')
            enhanced_b64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
            enhanced_images.append(enhanced_b64)
        
        return enhanced_images
        
    except Exception as e:
        return [user_photo_base64, user_photo_base64]

            
