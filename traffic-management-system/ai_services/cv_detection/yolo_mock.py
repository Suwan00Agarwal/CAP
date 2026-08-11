import time
import json
import random
import os
try:
    from confluent_kafka import Producer
    HAS_KAFKA = True
except ImportError:
    HAS_KAFKA = False

KAFKA_BROKER = os.getenv("KAFKA_BROKER", "localhost:9092")

def mock_yolov8_detection(camera_id):
    """
    Mocks YOLOv8 object detection on a camera feed.
    """
    print(f"[YOLOv8] Starting detection on camera {camera_id}")
    producer = None
    if HAS_KAFKA:
        producer = Producer({"bootstrap.servers": KAFKA_BROKER})
        print(f"[YOLOv8] Connected to Kafka at {KAFKA_BROKER}")
    
    while True:
        vehicles = random.randint(5, 50)
        density = vehicles / 100.0
        emergency_detected = random.random() < 0.05
        
        payload = {
            "camera_id": camera_id,
            "vehicle_count": vehicles,
            "density": density,
            "emergency_vehicle": "ambulance" if emergency_detected else None,
            "timestamp": time.time()
        }
        
        print(f"[YOLOv8 output] {json.dumps(payload)}")
        if producer:
            producer.produce("traffic-events", value=json.dumps(payload).encode('utf-8'))
            producer.flush()
            
        time.sleep(2)

if __name__ == "__main__":
    mock_yolov8_detection("cam_101")
