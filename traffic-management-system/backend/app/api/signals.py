from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/signals", tags=["Signals"])

@router.get("/", response_model=List[schemas.SignalBase])
def get_signals(db: Session = Depends(get_db)):
    signals = db.query(models.TrafficSignal).all()
    return signals

@router.post("/update")
def update_signal(signal: schemas.SignalUpdate, db: Session = Depends(get_db)):
    # Look up the signal
    db_signal = db.query(models.TrafficSignal).filter(
        models.TrafficSignal.intersection_id == signal.intersection_id
    ).first()
    
    if not db_signal:
        raise HTTPException(status_code=404, detail="Signal not found")
        
    db_signal.state = signal.state
    db_signal.duration = signal.duration
    db.commit()
    db.refresh(db_signal)
    return {"message": "Signal updated successfully", "signal": db_signal}
