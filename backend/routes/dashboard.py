from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import SessionLocal
from models.asset import Asset
from models.vulnerability import Vulnerability
from sqlalchemy import func

# ADD this import
from auth.auth import require_roles

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/summary", dependencies=[Depends(require_roles("Admin", "Analyst", "Viewer"))])
def dashboard_summary(db: Session = Depends(get_db)):
    total_assets = db.query(Asset).count()
    total_vulns = db.query(Vulnerability).count()

    critical = db.query(Vulnerability).filter(Vulnerability.priority == "Critical").count()
    high = db.query(Vulnerability).filter(Vulnerability.priority == "High").count()
    medium = db.query(Vulnerability).filter(Vulnerability.priority == "Medium").count()
    low = db.query(Vulnerability).filter(Vulnerability.priority == "Low").count()

    open_v = db.query(Vulnerability).filter(Vulnerability.status == "Open").count()
    fixed_v = db.query(Vulnerability).filter(Vulnerability.status == "Fixed").count()
    accepted_v = db.query(Vulnerability).filter(Vulnerability.status == "Accepted").count()

    return {
        "assets": total_assets,
        "vulnerabilities": total_vulns,
        "priority_breakdown": {
            "critical": critical,
            "high": high,
            "medium": medium,
            "low": low
        },
        "status_breakdown": {
            "open": open_v,
            "fixed": fixed_v,
            "accepted": accepted_v
        }
    }


@router.get("/top-risks", dependencies=[Depends(require_roles("Admin", "Analyst", "Viewer"))])
def top_risky_assets(db: Session = Depends(get_db)):
    results = (
        db.query(
            Vulnerability.asset_id,
            func.sum(Vulnerability.risk_score).label("total_risk")
        )
        .group_by(Vulnerability.asset_id)
        .order_by(func.sum(Vulnerability.risk_score).desc())
        .limit(5)
        .all()
    )

    return [
        {"asset_id": r.asset_id, "risk_score": r.total_risk}
        for r in results
    ]