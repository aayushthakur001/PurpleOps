from task_queue.celery_app import celery
from database import SessionLocal
from models.asset import Asset
from models.vulnerability import Vulnerability
from models.scan_history import ScanHistory
from scanner.nmap_scanner import run_nmap, parse_nmap_output
from scanner.zap_scanner import start_spider, start_active_scan, get_alerts
from intelligence.cve_fetcher import fetch_cves
from ai_engine.cvss_calculator import calculate_cvss
from core.alert_engine import create_alert_if_needed


def risk_to_cvss(risk: str) -> float:
    mapping = {
        "Critical": calculate_cvss("N", "L", "N", "N", "H", "H", "H"),
        "High":     calculate_cvss("N", "L", "L", "N", "H", "H", "N"),
        "Medium":   calculate_cvss("N", "L", "L", "R", "L", "L", "N"),
        "Low":      calculate_cvss("L", "H", "H", "R", "L", "N", "N"),
    }
    return mapping.get(risk, 5.0)


@celery.task
def background_scan(asset_id: int, target: str):

    db = SessionLocal()

    try:
        asset = db.query(Asset).filter(Asset.id == asset_id).first()
        if not asset:
            return "Asset Not Found"

        critical_count = high_count = medium_count = low_count = 0

        # ── WEB SCAN ──────────────────────────────────────
        if target.startswith("http"):

            start_spider(target)
            start_active_scan(target)
            alerts = get_alerts(target)

            for alert in alerts:
                risk = alert.get("risk", "Medium")
                risk_score = risk_to_cvss(risk)

                if risk == "Critical":   critical_count += 1
                elif risk == "High":     high_count += 1
                elif risk == "Medium":   medium_count += 1
                else:                    low_count += 1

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
                db.add(vuln)
                db.flush()
                create_alert_if_needed(db, vuln)

            history = ScanHistory(
                asset_id=asset_id,
                total_vulns=len(alerts),
                critical=critical_count,
                high=high_count,
                medium=medium_count,
                low=low_count,
            )
            db.add(history)
            db.commit()
            return f"Web scan done — {len(alerts)} findings"

        # ── NETWORK SCAN ──────────────────────────────────
        else:

            output = run_nmap(target)
            findings = parse_nmap_output(output)

            for f in findings:
                cves = fetch_cves(f["service"])

                if cves:
                    cve = cves[0]
                    cvss = cve.get("cvss", 0)

                    if cvss >= 9:   priority = "Critical"; critical_count += 1
                    elif cvss >= 7: priority = "High";     high_count += 1
                    elif cvss >= 4: priority = "Medium";   medium_count += 1
                    else:           priority = "Low";      low_count += 1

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

                db.add(vuln)
                db.flush()
                create_alert_if_needed(db, vuln)

            history = ScanHistory(
                asset_id=asset_id,
                total_vulns=len(findings),
                critical=critical_count,
                high=high_count,
                medium=medium_count,
                low=low_count,
            )
            db.add(history)
            db.commit()
            return f"Network scan done — {len(findings)} findings"

    except Exception as e:
        db.rollback()
        return f"Scan failed: {str(e)}"

    finally:
        db.close()