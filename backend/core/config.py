from dotenv import load_dotenv
import os

load_dotenv()

# DATABASE
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./vulnguard.db")

# JWT
SECRET_KEY = os.getenv("SECRET_KEY", "vulnguard_secret")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_HOURS = int(os.getenv("ACCESS_TOKEN_EXPIRE_HOURS", 2))

# REDIS
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

# EMAIL
MAIL_USERNAME = os.getenv("MAIL_USERNAME", "")
MAIL_PASSWORD = os.getenv("MAIL_PASSWORD", "")
MAIL_FROM = os.getenv("MAIL_FROM", "")
MAIL_PORT = int(os.getenv("MAIL_PORT", 587))
MAIL_SERVER = os.getenv("MAIL_SERVER", "smtp.gmail.com")
MAIL_RECEIVER = os.getenv("MAIL_RECEIVER", "")

# NVD
NVD_API_KEY = os.getenv("NVD_API_KEY", "ef214537-19b0-4ee9-8d24-36d3c0d8eeb3")

# ZAP
ZAP_API = os.getenv("ZAP_API", "http://127.0.0.1:8090")