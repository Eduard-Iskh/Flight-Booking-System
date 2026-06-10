import json
import logging
import time

from confluent_kafka import Consumer, KafkaError
from models.statistics import StatisticsModel
from utils.database import get_session

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

conf = {
    "bootstrap.servers": "kafka:29092",
    "auto.offset.reset": "earliest",
    "enable.auto.commit": True,
    "group.id": "my-group",
    "api.version.request": True,
    "api.version.fallback.ms": 0,
}


def consume_messages() -> None:
    consumer = Consumer(conf)
    consumer.subscribe(["my-topic"])

    try:
        while True:
            msg = consumer.poll(timeout=30)
            logger.info("Polling Kafka messages")
            logger.debug("Polled message: %s", msg)

            if msg is None:
                logger.info("No message received")
                continue

            if msg.error():
                if msg.error().code() == KafkaError._PARTITION_EOF:  # noqa: SLF001
                    logger.info(
                        f"Reached end of partition: {msg.topic()}[{msg.partition()}]",  # noqa: E501
                    )
                else:
                    logger.error("Error while consuming messages: %s", msg.error())
            else:
                data = msg.value().decode("utf-8")
                data_dict = json.loads(data)

                statistics = StatisticsModel(**data_dict)

                db = get_session()
                db.add(statistics)
                db.commit()
                db.refresh(statistics)

                logger.info("Received message: %s", msg.value().decode("utf-8"))

    except Exception as exc:
        logger.exception("Exception occurred while consuming messages: %s", exc)
    finally:
        consumer.close()
        logger.info("Consumer closed")


def startup() -> None:
    logging.info("Starting consumer...")
    time.sleep(10)
    consume_messages()


if __name__ == "__main__":
    try:
        startup()
    except Exception as exc:
        logger.exception("Exception occurred: %s", exc)
