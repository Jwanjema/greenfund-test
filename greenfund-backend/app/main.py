from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

from app.database import create_db_and_tables
from app.auth import router as auth_router
from app.routers.farms import router as farms_router
from app.routers.users import router as users_router
from app.routers.soil_scans import router as soil_scans_router
from app.routers.activities import router as activities_router
from app.routers.insights import router as insights_router
from app.routers.badges import router as badges_router
from app.routers.credits import router as credits_router
from app.routers.forum import router as forum_router
from app.routers.ai import router as ai_router
from app.routers.crop_recommendation import router as crop_recommendation_router
from app.routers.environmental import router as environmental_router

from app.routers.dashboard import router as dashboard_router
from app.routers.farm_management import router as farm_management_router

# Load environment variables
load_dotenv()

# Create FastAPI app
app = FastAPI(
    title="GreenFund API",
    description="API for sustainable farming carbon credit platform",
    version="1.0.0",
)

# Configure CORS with sensible defaults for local dev
origins_env = os.getenv("CORS_ORIGINS")
if origins_env:
    origins = [o.strip() for o in origins_env.split(",") if o.strip()]
else:
    origins = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router, prefix="/api")
app.include_router(users_router, prefix="/api")
app.include_router(farms_router, prefix="/api")
app.include_router(soil_scans_router, prefix="/api")
app.include_router(activities_router, prefix="/api")
app.include_router(insights_router, prefix="/api")
app.include_router(badges_router, prefix="/api")
app.include_router(credits_router, prefix="/api")
app.include_router(forum_router, prefix="/api")

app.include_router(ai_router, prefix="/api")
app.include_router(crop_recommendation_router, prefix="/api")
app.include_router(dashboard_router, prefix="/api")
# Public endpoints mounted at root path for tests
app.include_router(environmental_router)
app.include_router(farm_management_router)


@app.on_event("startup")
def on_startup():
    """Create database tables on startup"""
    create_db_and_tables()


@app.get("/api/health")
def health_check():
    """Health check endpoint"""
    return {"status": "ok", "message": "GreenFund API is running"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)