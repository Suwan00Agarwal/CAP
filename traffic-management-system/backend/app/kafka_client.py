import threading
import json
from confluent_kafka import Consumer, Producer, KafkaError
import os

KAFKA_BROKER = os.getenv("KAFKA_BROKER", "localhost:9092")

def get_producer():
    return Producer({"bootstrap.servers": KAFKA_BROKER})

def consume_traffic_events():
    """
    Background thread to consume traffic events from AI CV Mock
    and update the database / memory cache for the Dashboard.
    """
    consumer = Consumer({
        "bootstrap.servers": KAFKA_BROKER,
        "group.id": "fastapi-backend-group",
        "auto.offset.reset": "earliest"
    })
    
    consumer.subscribe(["traffic-events"])
    
    print(f"[*] Started Kafka Consumer on {KAFKA_BROKER}")
    try:
        while True:
            msg = consumer.poll(1.0)
            if msg is None:
                continue
            if msg.error():
                if msg.error().code() == KafkaError._PARTITION_EOF:
                    continue
                else:
                    print(f"[Kafka Error] {msg.error()}")
                    break
            
            # Process Message
            data = json.loads(msg.value().decode('utf-8'))
            # print(f"[Kafka Received] {data}")
            # In production: Store data into PostgreSQL via SQLAlchemy
    except Exception as e:
        print(f"[Kafka Consumer Exception] {e}")
    finally:
        consumer.close()

def start_kafka_consumer_thread():
    thread = threading.Thread(target=consume_traffic_events, daemon=True)
    thread.start()
