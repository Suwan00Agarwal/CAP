from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/congestion")
def get_congestion_analytics(db: Session = Depends(get_db)):
    # Mock aggregation query
    return {
        "overall_congestion_level": "Moderate",
        "hotspots": ["Intersection-12", "Highway-4"],
        "average_density": 0.65
    }

@router.get("/performance")
def get_performance_analytics(db: Session = Depends(get_db)):
    # Mock system performance analytics
    return {
        "average_waiting_time_seconds": 18,
        "green_corridors_activated_today": 14,
        "ai_prediction_accuracy": "94.2%"
    }
