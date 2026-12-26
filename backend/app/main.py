# app/main.py
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from apscheduler.schedulers.background import BackgroundScheduler

from app.core.config import settings
from app.modules.auth.router import router as auth_router
from app.modules.users.router import router as users_router
from app.modules.auth.services import run_daily_cleanup

logger = logging.getLogger(__name__)


# 1. Define the Lifespan Context Manager (Modern Startup/Shutdown Handling)
@asynccontextmanager
async def lifespan(app: FastAPI):
    # The database schema is managed by Alembic only: run `alembic upgrade head`
    # before starting the app. Nothing here creates or alters tables.

    # Initialize and configure the background scheduler
    scheduler = BackgroundScheduler()

    # Schedule the cleanup job to run every day at 3:00 AM
    # scheduler.add_job(run_daily_cleanup, 'cron', hour=3, minute=0)
    
    scheduler.add_job(run_daily_cleanup, 'interval', days=5)

    scheduler.start()
    yield  # The application serves requests while yielding control here
    scheduler.shutdown()
    logger.info("Background scheduler shut down safely.")


# 2. Initialize the FastAPI Application
app = FastAPI(
    title="The Job Portal with JWT Authentication",
    description="The Job Portal Authentication API with Access & Refresh Tokens using Domain Architecture",
    version="1.0.0",
    lifespan=lifespan, 
)


# 3. Configure CORS (e.g., for Next.js frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# 4. Catch-all for unexpected errors.
# App exceptions (app/core/exceptions.py) already become proper JSON errors.
# Anything else is a bug: log the full traceback once, here, and return a
# generic 500 so internal details never reach the client. Routers therefore
# don't need their own try/except blocks.
@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception(f"Unhandled error on {request.method} {request.url.path}")
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})


# 5. Include Domain Module Routers
app.include_router(auth_router)
app.include_router(users_router)


# 6. Global Base Endpoints
@app.get("/api/health", tags=["System Health"])
def health_check():
    return {"status": "healthy", "message": "Auth API is running"}


@app.get("/", tags=["Root"])
def root():
    return {"status": "healthy", "message": "Welcome to the Scalable Auth API Gateway"}