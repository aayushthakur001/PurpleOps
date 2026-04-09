# from celery import Celery

# celery = Celery(

#  "vulnguard",

#  broker="redis://localhost:6379/0",
#  backend="redis://localhost:6379/0"

# )



from celery import Celery
from core.config import REDIS_URL

celery = Celery(
    "vulnguard",
    broker=REDIS_URL,
    backend=REDIS_URL,
    include=["task_queue.scan_tasks"]
)