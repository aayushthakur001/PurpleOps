from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import SessionLocal
from models.audit import AuditLog

# ADD this import
from auth.auth import require_roles

router = APIRouter(prefix="/audit", tags=["Audit Logs"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/", dependencies=[Depends(require_roles("Admin"))])
def view_logs(db: Session = Depends(get_db)):
    return db.query(AuditLog).all()