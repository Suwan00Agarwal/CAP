from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    role = Column(String)  # Admin, Operator, EV_Operator, Public

class Intersection(Base):
    __tablename__ = "intersections"
    id = Column(Integer, primary_key=True, index=True)
    location = Column(String)  # E.g. "Lat,Lng" or specific format
    camera_id = Column(String)
    signals = relationship("TrafficSignal", back_populates="intersection")

class TrafficSignal(Base):
    __tablename__ = "traffic_signals"
    id = Column(Integer, primary_key=True, index=True)
    intersection_id = Column(Integer, ForeignKey("intersections.id"))
    state = Column(String)  # Red, Green, Yellow
    duration = Column(Integer)  # Seconds
    intersection = relationship("Intersection", back_populates="signals")

class EmergencyVehicle(Base):
    __tablename__ = "emergency_vehicles"
    id = Column(Integer, primary_key=True, index=True)
    type = Column(String)  # Ambulance, Fire, Police
    gps_location = Column(String)
    status = Column(String)

class TrafficRecord(Base):
    __tablename__ = "traffic_records"
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    vehicle_count = Column(Integer)
    density = Column(Float)

class Incident(Base):
    __tablename__ = "incidents"
    id = Column(Integer, primary_key=True, index=True)
    location = Column(String)
    type = Column(String)
    severity = Column(String)

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    message = Column(String)
    status = Column(String)
