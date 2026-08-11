from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class UserBase(BaseModel):
    name: str
    email: str
    role: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    class Config:
        from_attributes = True

class SignalBase(BaseModel):
    state: str
    duration: int

class SignalUpdate(SignalBase):
    intersection_id: int

class IntersectionBase(BaseModel):
    location: str
    camera_id: str

class Intersection(IntersectionBase):
    id: int
    signals: List[SignalBase] = []
    class Config:
        from_attributes = True

class EmergencyVehicleBase(BaseModel):
    type: str
    gps_location: str
    status: str

class EmergencyVehicleRequest(BaseModel):
    vehicle_id: int
    gps_location: str
    direction: str
    speed: float

class AnalyticsTraffic(BaseModel):
    vehicle_count: int
    density: float
    timestamp: datetime
