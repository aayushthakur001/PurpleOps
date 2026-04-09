from auth.auth import require_roles
from concurrent.futures import ThreadPoolExecutor

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models.vulnerability import Vulnerability
from models.asset import Asset
from models.scan_history import ScanHistory
from scanner.nmap_scanner import run_nmap, parse_nmap_output
from scanner.zap_scanner import start_spider, start_active_scan, get_alerts
from intelligence.cve_fetcher import fetch_cves
from ai_engine.cvss_calculator import calculate_cvss
from core.alert_engine import create_alert_if_needed
from task_queue.scan_tasks import background_scan

router = APIRouter(prefix="/scan", tags=["Scanner"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ── FIX 1: risk_to_cvss helper — calculate_cvss ko sahi args de ──
def risk_to_cvss(risk: str) -> float:
    mapping = {
        "Critical": calculate_cvss("N", "L", "N", "N", "H", "H", "H"),  # 9.8
        "High":     calculate_cvss("N", "L", "L", "N", "H", "H", "N"),  # 8.1
        "Medium":   calculate_cvss("N", "L", "L", "R", "L", "L", "N"),  # 5.4
        "Low":      calculate_cvss("L", "H", "H", "R", "L", "N", "N"),  # 2.0
    }
    return mapping.get(risk, 5.0)


# =====================================================
# FIX 2: /parallel PEHLE hona chahiye /{asset_id} se
# =====================================================
@router.post("/parallel", dependencies=[Depends(require_roles("Admin", "Analyst"))])
def parallel_scan_all(db: Session = Depends(get_db)):
    assets = db.query(Asset).all()
    if not assets:
        return {"message": "No assets found to scan"}

    def scan_single(asset_id, target):
        try:
            db_local = SessionLocal()
            asset = db_local.query(Asset).filter(Asset.id == asset_id).first()
            if not asset:
                return {"asset_id": asset_id, "status": "Asset not found"}

            critical_count = high_count = medium_count = low_count = 0

            if target.startswith("http"):
                start_spider(target)
                start_active_scan(target)
                alerts = get_alerts(target)

                for alert in alerts:
                    risk = alert.get("risk", "Medium")
                    risk_score = risk_to_cvss(risk)  # FIX 1

                    if risk == "Critical":
                        critical_count += 1
                    elif risk == "High":
                        high_count += 1
                    elif risk == "Medium":
                        medium_count += 1
                    else:
                        low_count += 1

                    vuln = Vulnerability(
                        asset_id=asset_id,
                        port="Web",
                        service=alert.get("name"),
                        risk=risk,
                        description=alert.get("description"),
                        status="Open",
                        cvss_score=risk_score,
                        priority=risk,
                    )
                    db_local.add(vuln)
                    db_local.flush()
                    create_alert_if_needed(db_local, vuln)

                history = ScanHistory(
                    asset_id=asset_id,
                    total_vulns=len(alerts),
                    critical=critical_count,
                    high=high_count,
                    medium=medium_count,
                    low=low_count,
                )
                db_local.add(history)
                db_local.commit()
                db_local.close()

                return {
                    "asset_id": asset_id,
                    "target": target,
                    "findings": len(alerts),
                    "status": "completed",
                }

            else:
                output = run_nmap(target)
                findings = parse_nmap_output(output)

                for f in findings:
                    cves = fetch_cves(f["service"])

                    if cves:
                        cve = cves[0]
                        cvss = cve.get("cvss", 0)

                        if cvss >= 9:
                            priority = "Critical"
                            critical_count += 1
                        elif cvss >= 7:
                            priority = "High"
                            high_count += 1
                        elif cvss >= 4:
                            priority = "Medium"
                            medium_count += 1
                        else:
                            priority = "Low"
                            low_count += 1

                        vuln = Vulnerability(
                            asset_id=asset_id,
                            port=f["port"],
                            service=f["service"],
                            risk=f["risk"],
                            description=cve.get("description"),
                            cve_id=cve.get("cve_id"),
                            cvss_score=cvss,
                            status="Open",
                            priority=priority,
                        )
                    else:
                        medium_count += 1
                        vuln = Vulnerability(
                            asset_id=asset_id,
                            port=f["port"],
                            service=f["service"],
                            risk=f["risk"],
                            description=f["description"],
                            status="Open",
                            priority="Medium",
                        )

                    db_local.add(vuln)
                    db_local.flush()
                    create_alert_if_needed(db_local, vuln)

                history = ScanHistory(
                    asset_id=asset_id,
                    total_vulns=len(findings),
                    critical=critical_count,
                    high=high_count,
                    medium=medium_count,
                    low=low_count,
                )
                db_local.add(history)
                db_local.commit()
                db_local.close()

                return {
                    "asset_id": asset_id,
                    "target": target,
                    "findings": len(findings),
                    "status": "completed",
                }

        except Exception as e:
            return {
                "asset_id": asset_id,
                "status": "failed",
                "error": str(e),
            }

    with ThreadPoolExecutor(max_workers=5) as executor:
        futures = [
            executor.submit(scan_single, a.id, a.target)
            for a in assets
        ]
        results = [f.result() for f in futures]

    return {
        "message": f"Parallel scan completed for {len(assets)} assets",
        "results": results,
    }


# =====================================================
# FIX 3: Background scan — UI hang nahi karega
# =====================================================
@router.post("/{asset_id}", dependencies=[Depends(require_roles("Admin", "Analyst"))])
def scan_asset(asset_id: int, target: str, db: Session = Depends(get_db)):

    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    # FIX 3: Celery background task — instantly return karo
    task = background_scan.delay(asset_id, target)

    return {
        "message": "Scan started in the background",
        "task_id": task.id,
        "asset_id": asset_id,
        "target": target,
        "status": "queued",
    }