# reports/pdf_report.py
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    HRFlowable, KeepTogether
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from datetime import datetime
from intelligence.compliance_mapper import map_vulnerability

# ── BRAND COLORS ──
DARK_BG     = colors.HexColor("#0f172a")
INDIGO      = colors.HexColor("#6366f1")
INDIGO_LIGHT= colors.HexColor("#818cf8")
CRITICAL    = colors.HexColor("#ef4444")
HIGH        = colors.HexColor("#f97316")
MEDIUM      = colors.HexColor("#eab308")
LOW_COLOR   = colors.HexColor("#22c55e")
SLATE_700   = colors.HexColor("#334155")
SLATE_400   = colors.HexColor("#94a3b8")
SLATE_100   = colors.HexColor("#f1f5f9")
WHITE       = colors.white

def priority_color(priority):
    p = (priority or "").lower()
    if p == "critical": return CRITICAL
    if p == "high":     return HIGH
    if p == "medium":   return MEDIUM
    return LOW_COLOR

def generate_pdf_report(vulnerabilities, assets=None):
    file_path = "VulnGuard_AI_SOC_Report.pdf"
    doc = SimpleDocTemplate(
        file_path,
        pagesize=A4,
        rightMargin=15*mm,
        leftMargin=15*mm,
        topMargin=15*mm,
        bottomMargin=15*mm,
    )

    width, height = A4
    styles = getSampleStyleSheet()
    story = []

    # ─────────────────────────────────────────
    # HEADER BANNER
    # ─────────────────────────────────────────
    header_data = [[
        Paragraph(
            '<font color="white"><b>VULNGUARD AI</b></font>'
            '<br/><font color="#818cf8" size="9">Enterprise SOC Vulnerability Report</font>',
            ParagraphStyle("hdr", fontName="Helvetica-Bold", fontSize=18, textColor=WHITE, leading=24)
        ),
        Paragraph(
            f'<font color="#94a3b8" size="8">Generated: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}<br/>'
            f'Classification: CONFIDENTIAL<br/>'
            f'Report Type: Full Vulnerability Assessment</font>',
            ParagraphStyle("hdr_r", fontName="Helvetica", fontSize=8, textColor=SLATE_400, alignment=TA_RIGHT, leading=14)
        ),
    ]]
    header_table = Table(header_data, colWidths=[110*mm, 70*mm])
    header_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), DARK_BG),
        ("PADDING",    (0, 0), (-1, -1), 12),
        ("VALIGN",     (0, 0), (-1, -1), "MIDDLE"),
        ("ROUNDEDCORNERS", [6]),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 8*mm))

    # ─────────────────────────────────────────
    # EXECUTIVE SUMMARY
    # ─────────────────────────────────────────
    total     = len(vulnerabilities)
    critical  = sum(1 for v in vulnerabilities if (v.priority or "").lower() == "critical")
    high      = sum(1 for v in vulnerabilities if (v.priority or "").lower() == "high")
    medium    = sum(1 for v in vulnerabilities if (v.priority or "").lower() == "medium")
    low       = sum(1 for v in vulnerabilities if (v.priority or "").lower() == "low")
    open_v    = sum(1 for v in vulnerabilities if (v.status or "").lower() == "open")
    fixed_v   = sum(1 for v in vulnerabilities if (v.status or "").lower() == "fixed")
    accepted_v= sum(1 for v in vulnerabilities if (v.status or "").lower() == "accepted")
    with_cve  = sum(1 for v in vulnerabilities if v.cve_id)

    section_title = ParagraphStyle("sec", fontName="Helvetica-Bold", fontSize=12, textColor=INDIGO, spaceAfter=6)
    body_style    = ParagraphStyle("body", fontName="Helvetica", fontSize=9, textColor=SLATE_700, leading=14)
    small_style   = ParagraphStyle("small", fontName="Helvetica", fontSize=8, textColor=SLATE_400, leading=12)

    story.append(Paragraph("Executive Summary", section_title))
    story.append(HRFlowable(width="100%", thickness=1, color=INDIGO, spaceAfter=6))

    # Summary stat cards
    summary_data = [
        [
            _stat_cell("Total Vulnerabilities", str(total), INDIGO),
            _stat_cell("Critical", str(critical), CRITICAL),
            _stat_cell("High", str(high), HIGH),
            _stat_cell("Medium", str(medium), MEDIUM),
            _stat_cell("Low", str(low), LOW_COLOR),
        ],
        [
            _stat_cell("Open", str(open_v), CRITICAL),
            _stat_cell("Fixed", str(fixed_v), LOW_COLOR),
            _stat_cell("Accepted", str(accepted_v), SLATE_400),
            _stat_cell("CVE Linked", str(with_cve), INDIGO),
            _stat_cell("Assets Scanned", str(len(assets) if assets else "N/A"), SLATE_700),
        ]
    ]
    col_w = [36*mm] * 5
    summary_table = Table(summary_data, colWidths=col_w, rowHeights=[20*mm, 20*mm])
    summary_table.setStyle(TableStyle([
        ("ALIGN",   (0, 0), (-1, -1), "CENTER"),
        ("VALIGN",  (0, 0), (-1, -1), "MIDDLE"),
        ("ROWBACKGROUNDS", (0, 0), (-1, -1), [SLATE_100, WHITE]),
        ("GRID",    (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
        ("ROUNDEDCORNERS", [4]),
    ]))
    story.append(summary_table)
    story.append(Spacer(1, 8*mm))

    # ─────────────────────────────────────────
    # RISK LEVEL DISTRIBUTION BAR
    # ─────────────────────────────────────────
    if total > 0:
        story.append(Paragraph("Risk Level Distribution", section_title))
        story.append(HRFlowable(width="100%", thickness=1, color=INDIGO, spaceAfter=6))

        bar_data = [["Priority", "Count", "Percentage", "Risk Bar"]]
        for label, count, color in [
            ("Critical", critical, CRITICAL),
            ("High",     high,     HIGH),
            ("Medium",   medium,   MEDIUM),
            ("Low",      low,      LOW_COLOR),
        ]:
            pct = (count / total * 100) if total > 0 else 0
            bar_width = max(int(pct * 1.2), 1)
            bar_cell = Table([[""]], colWidths=[bar_width*mm], rowHeights=[6*mm])
            bar_cell.setStyle(TableStyle([("BACKGROUND", (0,0), (-1,-1), color), ("ROUNDEDCORNERS",[3])]))
            bar_data.append([
                Paragraph(f"<b>{label}</b>", ParagraphStyle("b", fontName="Helvetica-Bold", fontSize=9, textColor=color)),
                Paragraph(str(count), ParagraphStyle("c", fontName="Helvetica", fontSize=9, alignment=TA_CENTER)),
                Paragraph(f"{pct:.1f}%", ParagraphStyle("p", fontName="Helvetica", fontSize=9, alignment=TA_CENTER)),
                bar_cell,
            ])

        dist_table = Table(bar_data, colWidths=[30*mm, 20*mm, 25*mm, 105*mm])
        dist_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), DARK_BG),
            ("TEXTCOLOR",  (0, 0), (-1, 0), WHITE),
            ("FONTNAME",   (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE",   (0, 0), (-1, 0), 9),
            ("ALIGN",      (0, 0), (-1, -1), "CENTER"),
            ("VALIGN",     (0, 0), (-1, -1), "MIDDLE"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [SLATE_100, WHITE]),
            ("GRID",       (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
            ("PADDING",    (0, 0), (-1, -1), 6),
        ]))
        story.append(dist_table)
        story.append(Spacer(1, 8*mm))

    # ─────────────────────────────────────────
    # VULNERABILITY DETAIL TABLE
    # ─────────────────────────────────────────
    story.append(Paragraph("Vulnerability Details", section_title))
    story.append(HRFlowable(width="100%", thickness=1, color=INDIGO, spaceAfter=6))

    vuln_data = [["ID", "Asset", "Service", "CVE ID", "CVSS", "Priority", "Status"]]
    for v in vulnerabilities:
        pc = priority_color(v.priority)
        priority_cell = Paragraph(
            f'<font color="white"><b> {v.priority or "N/A"} </b></font>',
            ParagraphStyle("pc", fontName="Helvetica-Bold", fontSize=8, backColor=pc, borderPadding=2, alignment=TA_CENTER)
        )
        status_color = LOW_COLOR if v.status == "Fixed" else (SLATE_400 if v.status == "Accepted" else CRITICAL)
        status_cell = Paragraph(
            f'<font color="white"><b>{v.status}</b></font>',
            ParagraphStyle("sc", fontName="Helvetica-Bold", fontSize=8, backColor=status_color, alignment=TA_CENTER)
        )
        vuln_data.append([
            str(v.id),
            str(v.asset_id),
            Paragraph(str(v.service or "—"), ParagraphStyle("s", fontName="Helvetica", fontSize=8)),
            Paragraph(str(v.cve_id or "—"), ParagraphStyle("cve", fontName="Helvetica", fontSize=7, textColor=INDIGO)),
            str(v.cvss_score or v.risk_score or "—"),
            priority_cell,
            status_cell,
        ])

    vuln_table = Table(vuln_data, colWidths=[12*mm, 14*mm, 32*mm, 30*mm, 14*mm, 22*mm, 22*mm], repeatRows=1)
    vuln_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), DARK_BG),
        ("TEXTCOLOR",  (0, 0), (-1, 0), WHITE),
        ("FONTNAME",   (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE",   (0, 0), (-1, 0), 8),
        ("FONTSIZE",   (0, 1), (-1, -1), 8),
        ("ALIGN",      (0, 0), (-1, -1), "CENTER"),
        ("VALIGN",     (0, 0), (-1, -1), "MIDDLE"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [SLATE_100, WHITE]),
        ("GRID",       (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
        ("PADDING",    (0, 0), (-1, -1), 5),
    ]))
    story.append(vuln_table)
    story.append(Spacer(1, 10*mm))

    # ─────────────────────────────────────────
    # COMPLIANCE MAPPING — NIST + ISO 27001
    # ─────────────────────────────────────────
    story.append(Paragraph("Compliance Mapping — NIST SP 800-53 & ISO 27001", section_title))
    story.append(HRFlowable(width="100%", thickness=1, color=INDIGO, spaceAfter=4))
    story.append(Paragraph(
        "The following table maps detected vulnerabilities to applicable NIST SP 800-53 and ISO 27001 Annex A controls. "
        "This mapping supports audit readiness and regulatory compliance evidence.",
        ParagraphStyle("intro", fontName="Helvetica", fontSize=8, textColor=SLATE_700, leading=12, spaceAfter=6)
    ))

    comp_data = [["Vuln ID", "Service", "Priority", "NIST Controls", "ISO 27001 Controls", "Compliance Note"]]

    seen = set()
    for v in vulnerabilities:
        if v.service in seen:
            continue
        seen.add(v.service)

        mapped = map_vulnerability(v)
        nist = mapped["nist"]
        iso  = mapped["iso"]

        nist_controls = ", ".join(nist["controls"]) if nist else "SI-2, RA-5"
        iso_controls  = ", ".join(iso["controls"])  if iso  else "A.12.6.1"
        note = (nist.get("description", "") or "")[:80] + "..."

        pc = priority_color(v.priority)
        priority_cell = Paragraph(
            f'<font color="white"><b>{v.priority}</b></font>',
            ParagraphStyle("pc2", fontName="Helvetica-Bold", fontSize=7, backColor=pc, alignment=TA_CENTER)
        )

        comp_data.append([
            str(v.id),
            Paragraph(str(v.service or "—"), ParagraphStyle("s2", fontName="Helvetica", fontSize=7)),
            priority_cell,
            Paragraph(nist_controls, ParagraphStyle("nc", fontName="Helvetica", fontSize=7, textColor=INDIGO)),
            Paragraph(iso_controls,  ParagraphStyle("ic", fontName="Helvetica", fontSize=7, textColor=colors.HexColor("#0891b2"))),
            Paragraph(note, ParagraphStyle("note", fontName="Helvetica", fontSize=7, textColor=SLATE_700)),
        ])

    comp_table = Table(comp_data, colWidths=[13*mm, 22*mm, 18*mm, 32*mm, 30*mm, 65*mm], repeatRows=1)
    comp_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), DARK_BG),
        ("TEXTCOLOR",  (0, 0), (-1, 0), WHITE),
        ("FONTNAME",   (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE",   (0, 0), (-1, 0), 8),
        ("ALIGN",      (0, 0), (-1, -1), "CENTER"),
        ("VALIGN",     (0, 0), (-1, -1), "MIDDLE"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [SLATE_100, WHITE]),
        ("GRID",       (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
        ("PADDING",    (0, 0), (-1, -1), 5),
    ]))
    story.append(comp_table)
    story.append(Spacer(1, 8*mm))

    # ─────────────────────────────────────────
    # REMEDIATION RECOMMENDATIONS
    # ─────────────────────────────────────────
    story.append(Paragraph("Remediation Recommendations", section_title))
    story.append(HRFlowable(width="100%", thickness=1, color=INDIGO, spaceAfter=6))

    recs = [
        (CRITICAL, "Critical & High",  "Patch or mitigate immediately. Escalate to SOC team. Create incident ticket. Verify fix within 24–72 hours."),
        (MEDIUM,   "Medium",           "Schedule remediation within 30 days. Include in next patch cycle. Document risk acceptance if delayed."),
        (LOW_COLOR,"Low",              "Review in quarterly security assessment. Apply patches during regular maintenance windows."),
        (INDIGO,   "General",          "Enforce RBAC, network segmentation, and vulnerability scanning schedule. Map findings to NIST/ISO controls for audit."),
    ]

    for color, title, text in recs:
        rec_data = [[
            Paragraph(f'<font color="white"><b>{title}</b></font>',
                ParagraphStyle("rt", fontName="Helvetica-Bold", fontSize=8, textColor=WHITE)),
            Paragraph(text, ParagraphStyle("rb", fontName="Helvetica", fontSize=8, textColor=SLATE_700, leading=12)),
        ]]
        rec_table = Table(rec_data, colWidths=[35*mm, 145*mm])
        rec_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (0, 0), color),
            ("BACKGROUND", (1, 0), (1, 0), SLATE_100),
            ("VALIGN",     (0, 0), (-1, -1), "MIDDLE"),
            ("PADDING",    (0, 0), (-1, -1), 8),
            ("GRID",       (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
        ]))
        story.append(rec_table)
        story.append(Spacer(1, 2*mm))

    story.append(Spacer(1, 8*mm))

    # ─────────────────────────────────────────
    # FOOTER
    # ─────────────────────────────────────────
    footer_data = [[
        Paragraph(
            '<font color="#94a3b8" size="7">VulnGuard AI • Enterprise SOC Platform • Confidential Report</font>',
            ParagraphStyle("fl", fontName="Helvetica", fontSize=7, textColor=SLATE_400)
        ),
        Paragraph(
            f'<font color="#94a3b8" size="7">Generated: {datetime.now().strftime("%Y-%m-%d")} | '
            f'Total Findings: {total} | Powered by FastAPI + Nmap + OWASP ZAP + NVD</font>',
            ParagraphStyle("fr", fontName="Helvetica", fontSize=7, textColor=SLATE_400, alignment=TA_RIGHT)
        ),
    ]]
    footer_table = Table(footer_data, colWidths=[90*mm, 90*mm])
    footer_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), DARK_BG),
        ("PADDING",    (0, 0), (-1, -1), 8),
        ("VALIGN",     (0, 0), (-1, -1), "MIDDLE"),
    ]))
    story.append(HRFlowable(width="100%", thickness=1, color=SLATE_700, spaceBefore=4, spaceAfter=4))
    story.append(footer_table)

    doc.build(story)
    return file_path


def _stat_cell(label, value, color):
    return Paragraph(
        f'<font size="18"><b><font color="{color.hexval() if hasattr(color,"hexval") else "#6366f1"}">{value}</font></b></font>'
        f'<br/><font size="8" color="#64748b">{label}</font>',
        ParagraphStyle("stat", fontName="Helvetica", fontSize=9, alignment=TA_CENTER, leading=22)
    )