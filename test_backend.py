try:
    from fastapi import FastAPI
    print("✓ FastAPI imported successfully")
    app = FastAPI()
    
    @app.get("/")
    def test():
        return {"status": "working"}
    
    print("✓ Backend setup successful")
except ImportError as e:
    print(f"✗ Import error: {e}")
