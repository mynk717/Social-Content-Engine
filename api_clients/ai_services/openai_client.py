import openai
from config.settings import settings
import asyncio
from openai import AsyncOpenAI

class OpenAIClient:
    def __init__(self):
        self.client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    
    async def enhance_thumbnail_prompt(self, user_input: dict) -> str:
        """Generate enhanced prompt for thumbnail generation"""
        
        system_prompt = """You are an expert thumbnail designer. Create a detailed image generation prompt based on user requirements.
        Focus on: composition, colors, text placement, visual impact, and YouTube best practices."""
        
        user_prompt = f"""
        Video Type: {user_input['video_type']}
        Style: {user_input['style']}
        Mood: {user_input['mood']}
        Photo Placement: {user_input['photo_placement']}
        Additional Details: {user_input.get('additional_details', '')}
        
        Create a detailed prompt for generating a professional YouTube thumbnail.
        """
        
        try:
            response = await self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=300
            )
            return response.choices[0].message.content
        except Exception as e:
            raise Exception(f"OpenAI API error: {str(e)}")
