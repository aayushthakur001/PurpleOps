import subprocess
import os
import requests


def is_zap_running():
    try:
        requests.get("http://127.0.0.1:8080")
        return True
    except:
        return False


def start_zap_daemon():
    if is_zap_running():
        print("✅ ZAP already running")
        return

    try:
        zap_path = r"C:\Program Files\ZAP\Zed Attack Proxy\zap.bat"

        print("🚀 Starting ZAP Daemon...")

        subprocess.Popen(
            [zap_path, "-daemon", "-port", "8080"],
            cwd=os.path.dirname(zap_path),
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )

        print("✅ ZAP Started")

    except Exception as e:
        print("❌ ZAP error:", e)


from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, engine
from core.scheduler import start_scheduler

# ROUTERS
from routes import asset
from routes import scan
from routes import vulnerability
from routes import report
from routes import dashboard
from routes import user
from routes import audit
from routes import ticket
from routes import auth
from routes import history          

app = FastAPI(title="VulnGuard AI")

# CORS MIDDLEWARE
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# scheduler start
start_scheduler()

@app.on_event("startup")
def startup_event():
    start_zap_daemon()

# create tables
Base.metadata.create_all(bind=engine)

# routers
app.include_router(asset.router)
app.include_router(scan.router)
app.include_router(vulnerability.router)
app.include_router(report.router)
app.include_router(dashboard.router)
app.include_router(user.router)
app.include_router(audit.router)
app.include_router(ticket.router)
app.include_router(auth.router)
app.include_router(history.router)


@app.get("/")
def root():
    return {"message": "PurpleOps is running"}