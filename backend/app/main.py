from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os

from app.database import engine, Base
import app.models  # import all models so SQLAlchemy registers them
from app.routes import auth, datasets, experiments


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all database tables on startup
    Base.metadata.create_all(bind=engine)
    os.makedirs("uploads", exist_ok=True)
    os.makedirs("results", exist_ok=True)
    print(" NeuralFlow backend started")
    print(" API docs: http://localhost:8000/docs")
    yield
    print(" Shutting down")


app = FastAPI(
    title="NeuralFlow API",
    description="ML Algorithm Platform Backend",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────
# Allow the React dev server (port 5173) and production build
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "https://neural-flow-phi.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routes ────────────────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(datasets.router)
app.include_router(experiments.router)


@app.get("/")
def root():
    return {
        "message": "NeuralFlow API is running 🚀",
        "docs": "/docs",
        "version": "1.0.0",
    }


@app.get("/health")
def health():
    return {"status": "ok"}
