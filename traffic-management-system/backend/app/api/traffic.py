from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas
from ..database import get_db
import random
from datetime import datetime

router = APIRouter(prefix="/traffic", tags=["Traffic"])

@router.get("/live", response_model=List[schemas.Intersection])
def get_live_traffic(db: Session = Depends(get_db)):
    # In a real scenario, this fetches from the DB which is constantly updated by Kafka
    intersections = db.query(models.Intersection).all()
    return intersections

@router.get("/history/{intersection_id}", response_model=List[schemas.AnalyticsTraffic])
def get_traffic_history(intersection_id: int, db: Session = Depends(get_db)):
    # Mocking some history
    records = db.query(models.TrafficRecord).filter(models.TrafficRecord.id == intersection_id).all()
    return records
