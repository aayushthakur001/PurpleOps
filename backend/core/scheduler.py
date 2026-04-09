from apscheduler.schedulers.background import BackgroundScheduler

# ABSOLUTE IMPORTS
from scanner.nmap_scanner import run_nmap, parse_nmap_output
from scanner.zap_scanner import (
    start_spider,
    start_active_scan,
    get_alerts,
)

from models.vulnerability import Vulnerability
from models.asset import Asset
from database import SessionLocal


scheduler = BackgroundScheduler()


def scheduled_scan():
    db = SessionLocal()
    assets = db.query(Asset).all()

    for asset in assets:
        target = asset.target

        # WEB SCAN
        if target.startswith("http"):
            start_spider(target)
            start_active_scan(target)
            alerts = get_alerts(target)

            for alert in alerts:
                db.add(
                    Vulnerability(
                        asset_id=asset.id,
                        port="Web",
                        service=alert.get("name"),
                        risk=alert.get("risk"),
                        description=alert.get("description"),
                        status="Open",
                        risk_score=70,
                        priority=alert.get("risk"),
                    )
                )

        # NETWORK SCAN
        else:
            output = run_nmap(target)
            findings = parse_nmap_output(output)

            for f in findings:
                db.add(
                    Vulnerability(
                        asset_id=asset.id,
                        port=f["port"],
                        service=f["service"],
                        risk=f["risk"],
                        description=f["description"],
                        status="Open",
                        risk_score=60,
                        priority="Medium",
                    )
                )

    db.commit()
    db.close()


def start_scheduler():
    scheduler.add_job(
        scheduled_scan,
        trigger="interval",
        hours=24,
    )

    scheduler.start()