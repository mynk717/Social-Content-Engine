from api_clients.ai_services.openai_client import OpenAIClient
from api_clients.ai_services.gemini_client import GeminiImageClient
from typing import Dict, List
import base64
import io
import PIL.Image as Image
import zipfile

class ThumbnailGeneratorAgent:
    def __init__(self):
        self.openai_client = OpenAIClient()
        self.gemini_client = GeminiImageClient()
    
    async def generate_thumbnails(self, user_input: Dict, user_photo: bytes) -> Dict:
        """Main method to generate thumbnail variations"""
        
        try:
            # Step 1: Enhance prompt with OpenAI
            enhanced_prompt = await self.openai_client.enhance_thumbnail_prompt(user_input)
            
            # Step 2: Convert photo to base64
            user_photo_base64 = base64.b64encode(user_photo).decode('utf-8')
            
            # Step 3: Generate horizontal thumbnails
            horizontal_thumbnails = await self.gemini_client.generate_thumbnail(
                enhanced_prompt, user_photo_base64, "horizontal"
            )
            
            # Step 4: Generate vertical thumbnails
            vertical_thumbnails = await self.gemini_client.generate_thumbnail(
                enhanced_prompt, user_photo_base64, "vertical"
            )
            
            return {
                "success": True,
                "horizontal_thumbnails": horizontal_thumbnails,
                "vertical_thumbnails": vertical_thumbnails,
                "enhanced_prompt": enhanced_prompt
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    def create_zip_download(self, thumbnails: List[str], prefix: str = "thumbnail") -> bytes:
        """Create ZIP file with all thumbnails"""
        zip_buffer = io.BytesIO()
        
        with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
            for i, thumbnail_base64 in enumerate(thumbnails):
                image_data = base64.b64decode(thumbnail_base64)
                zip_file.writestr(f"{prefix}_{i+1}.png", image_data)
        
        zip_buffer.seek(0)
        return zip_buffer.getvalue()
