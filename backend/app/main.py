
import logging
import os

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.core.security import verify_firebase_token
from app.db.database import engine

from app.routes.users import router as users_router
from app.routes.jobs import router as jobs_router
from app.routes.applications import router as applications_router
from app.routes.candidates import router as candidates_router
from app.routes.matching import router as matching_router
from app.routes.companies import router as companies_router


# Configure logging
logger = logging.getLogger(__name__)


app = FastAPI(
    title="AI Recruitment Agent API",
    description="Backend API for the AI-powered recruitment platform",
    version="1.0.0"
)


# Register API routers
app.include_router(users_router)
app.include_router(jobs_router)
app.include_router(applications_router)
app.include_router(candidates_router)
app.include_router(matching_router)
app.include_router(companies_router)


# Configure allowed frontend origins
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:5175",
    "http://127.0.0.1:5175",
    "https://frontend-igb7arka4-swethakapse-19s-projects.vercel.app",
    "https://frontend-opal-three-24.vercel.app",
]

# Add any additional trusted frontend origins through Render environment variables.
# Separate multiple URLs with commas.
extra_origins = os.getenv("FRONTEND_URLS", "")

if extra_origins:
    allowed_origins.extend(
        origin.strip().rstrip("/")
        for origin in extra_origins.split(",")
        if origin.strip()
    )


# Configure CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)


@app.get("/")
def home():
    return {
        "message": "AI Recruitment Agent API is running!",
        "status": "success"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "AI Recruitment Agent",
        "backend": "FastAPI"
    }


@app.get("/health/database")
def database_health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "connected",
            "database": "PostgreSQL",
            "database_name": "ai_recruitment_db"
        }

    except SQLAlchemyError:
        logger.exception("Database health check failed")

        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )


@app.get("/auth/me")
def get_current_user(
    user: dict = Depends(verify_firebase_token)
):
    return {
        "message": "Authentication successful",
        "uid": user["uid"],
        "email": user.get("email"),
        "name": user.get("name"),
        "email_verified": user.get("email_verified", False)
    }
