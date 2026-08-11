from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from .api import traffic, emergency, signals, analytics
from .database import engine
from . import models
from .kafka_client import start_kafka_consumer_thread

# Create database tables
models.Base.metadata.create_all(bind=engine)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: start kafka thread
    start_kafka_consumer_thread()
    yield
    # Shutdown logic if any

app = FastAPI(
    title="Smart Traffic Management API",
    description="API for managing traffic intersections, signals, and emergency vehicles.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration
origins = [
    "http://localhost",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(traffic.router)
app.include_router(emergency.router)
app.include_router(signals.router)
app.include_router(analytics.router)


@app.get("/")
def read_root():
    return {"message": "Welcome to Smart Traffic Management API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
