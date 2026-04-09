# routes/report.py
from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from database import SessionLocal
from models.vulnerability import Vulnerability
from models.asset import Asset
from reports.pdf_report import generate_pdf_report
from intelligence.compliance_mapper import map_vulnerability
from auth.auth import require_roles

router = APIRouter(prefix="/reports", tags=["Reports"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get(
    "/vulnerabilities/pdf",
    dependencies=[Depends(require_roles("Admin", "Analyst"))],
    summary="Generate Professional PDF Vulnerability Report"
)
def generate_report(db: Session = Depends(get_db)):
    vulns  = db.query(Vulnerability).all()
    assets = db.query(Asset).all()
    file_path = generate_pdf_report(vulns, assets)
    return FileResponse(
        file_path,
        filename="VulnGuard_AI_SOC_Report.pdf",
        media_type="application/pdf"
    )


@router.get(
    "/compliance",
    dependencies=[Depends(require_roles("Admin", "Analyst", "Viewer"))],
    summary="Get NIST SP 800-53 & ISO 27001 Compliance Mapping"
)
def get_compliance_report(db: Session = Depends(get_db)):
    vulns = db.query(Vulnerability).all()
    mapped = [map_vulnerability(v) for v in vulns]

    # Deduplicate by service for cleaner output
    seen = set()
    unique = []
    for m in mapped:
        key = (m["service"], m["priority"])
        if key not in seen:
            seen.add(key)
            unique.append(m)

    # Summary of NIST controls triggered
    nist_controls = {}
    iso_controls  = {}
    for m in mapped:
        if m["nist"]:
            for c in m["nist"]["controls"]:
                nist_controls[c] = nist_controls.get(c, 0) + 1
        if m["iso"]:
            for c in m["iso"]["controls"]:
                iso_controls[c] = iso_controls.get(c, 0) + 1

    return {
        "total_vulnerabilities": len(vulns),
        "compliance_mappings": unique,
        "nist_control_frequency": dict(sorted(nist_controls.items(), key=lambda x: -x[1])),
        "iso_control_frequency":  dict(sorted(iso_controls.items(),  key=lambda x: -x[1])),
        "summary": {
            "nist_controls_triggered": len(nist_controls),
            "iso_controls_triggered":  len(iso_controls),
            "framework": "NIST SP 800-53 Rev 5 + ISO/IEC 27001:2022"
        }
    }