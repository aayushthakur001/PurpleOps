from models.ticket import Ticket


def create_alert_if_needed(db, vuln):
    """Critical/High vulnerability pe auto ticket banao"""

    if vuln.priority not in ["Critical", "High"]:
        return

    try:
        ticket = Ticket(
            asset_id=vuln.asset_id,
            vulnerability_id=vuln.id,
            severity=vuln.priority,
            title=f"{vuln.priority} risk detected: {vuln.service or 'Unknown Service'}",
        )
        db.add(ticket)

        # Email try karo — fail hone pe scan mat rokna
        try:
            from alerts.email_alert import send_alert_email
            import asyncio

            subject = f"SOC ALERT — {vuln.priority} Vulnerability"
            body = f"""
Asset ID  : {vuln.asset_id}
Service   : {vuln.service}
Priority  : {vuln.priority}
CVSS Score: {vuln.cvss_score}
CVE ID    : {vuln.cve_id or 'N/A'}

Description:
{vuln.description}
            """

            # asyncio.run() crash karta hai agar event loop already running ho
            # isliye safe tarike se call karo
            try:
                loop = asyncio.get_event_loop()
                if loop.is_running():
                    loop.create_task(send_alert_email(subject, body))
                else:
                    loop.run_until_complete(send_alert_email(subject, body))
            except RuntimeError:
                asyncio.run(send_alert_email(subject, body))

        except Exception as email_err:
            print(f"[Alert] Email send failed (non-critical): {email_err}")

    except Exception as e:
        print(f"[Alert] Ticket creation failed: {e}")