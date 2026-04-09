# intelligence/compliance_mapper.py
# Maps vulnerability services and risk levels to NIST SP 800-53 and ISO 27001 controls

NIST_MAPPING = {
    "ssh": {
        "controls": ["AC-17", "IA-2", "SC-8"],
        "titles": ["Remote Access", "Identification & Authentication", "Transmission Confidentiality"],
        "description": "SSH exposure may violate remote access and authentication controls."
    },
    "ftp": {
        "controls": ["AC-17", "SC-8", "SI-3"],
        "titles": ["Remote Access", "Transmission Confidentiality", "Malicious Code Protection"],
        "description": "FTP transmits data in plaintext, violating transmission security requirements."
    },
    "http": {
        "controls": ["SC-8", "SC-23", "SI-10"],
        "titles": ["Transmission Confidentiality", "Session Authenticity", "Information Input Validation"],
        "description": "Unencrypted HTTP traffic exposes data and sessions to interception."
    },
    "https": {
        "controls": ["SC-8", "SC-23"],
        "titles": ["Transmission Confidentiality", "Session Authenticity"],
        "description": "HTTPS misconfiguration may still expose sessions to attack."
    },
    "smb": {
        "controls": ["AC-3", "AC-6", "SC-8"],
        "titles": ["Access Enforcement", "Least Privilege", "Transmission Confidentiality"],
        "description": "SMB exposure can lead to unauthorized file access and lateral movement."
    },
    "rdp": {
        "controls": ["AC-17", "IA-2", "SC-8", "SI-3"],
        "titles": ["Remote Access", "Identification & Authentication", "Transmission Confidentiality", "Malicious Code Protection"],
        "description": "RDP exposure is a critical attack vector for ransomware and credential attacks."
    },
    "mysql": {
        "controls": ["AC-3", "AC-6", "AU-9", "SC-28"],
        "titles": ["Access Enforcement", "Least Privilege", "Protection of Audit Information", "Protection at Rest"],
        "description": "Exposed database services risk unauthorized data access and exfiltration."
    },
    "postgresql": {
        "controls": ["AC-3", "AC-6", "SC-28"],
        "titles": ["Access Enforcement", "Least Privilege", "Protection at Rest"],
        "description": "Exposed PostgreSQL may allow unauthorized database access."
    },
    "mongodb": {
        "controls": ["AC-3", "SC-28", "IA-2"],
        "titles": ["Access Enforcement", "Protection at Rest", "Identification & Authentication"],
        "description": "MongoDB instances without auth are a major data breach risk."
    },
    "telnet": {
        "controls": ["AC-17", "SC-8", "IA-2"],
        "titles": ["Remote Access", "Transmission Confidentiality", "Identification & Authentication"],
        "description": "Telnet is unencrypted and should be replaced with SSH immediately."
    },
    "smtp": {
        "controls": ["SC-8", "SI-8"],
        "titles": ["Transmission Confidentiality", "Spam Protection"],
        "description": "SMTP misconfiguration can enable spam relay and email spoofing."
    },
    "dns": {
        "controls": ["SC-20", "SC-21"],
        "titles": ["Secure Name/Address Resolution", "Secure Name/Address Resolution (Recursive)"],
        "description": "DNS misconfiguration can lead to poisoning and redirection attacks."
    },
}

ISO_MAPPING = {
    "Critical": {
        "controls": ["A.12.6.1", "A.16.1.4", "A.18.2.3"],
        "titles": ["Management of Technical Vulnerabilities", "Assessment of Information Security Events", "Technical Compliance Review"],
        "description": "Critical vulnerabilities require immediate remediation per ISO 27001 Annex A."
    },
    "High": {
        "controls": ["A.12.6.1", "A.16.1.5"],
        "titles": ["Management of Technical Vulnerabilities", "Response to Information Security Incidents"],
        "description": "High severity findings must be tracked and remediated within defined SLAs."
    },
    "Medium": {
        "controls": ["A.12.6.1", "A.12.1.2"],
        "titles": ["Management of Technical Vulnerabilities", "Change Management"],
        "description": "Medium findings should be included in the next patch management cycle."
    },
    "Low": {
        "controls": ["A.12.6.1"],
        "titles": ["Management of Technical Vulnerabilities"],
        "description": "Low severity items should be documented and reviewed periodically."
    },
}

def get_nist_controls(service: str):
    if not service:
        return None
    key = service.lower().split("/")[0].strip()
    for k, v in NIST_MAPPING.items():
        if k in key:
            return v
    return {
        "controls": ["SI-2", "RA-5"],
        "titles": ["Flaw Remediation", "Vulnerability Scanning"],
        "description": "General vulnerability requiring remediation and scanning review."
    }

def get_iso_controls(priority: str):
    return ISO_MAPPING.get(priority, ISO_MAPPING["Low"])

def map_vulnerability(vuln) -> dict:
    nist = get_nist_controls(vuln.service)
    iso = get_iso_controls(vuln.priority)
    return {
        "vuln_id": vuln.id,
        "asset_id": vuln.asset_id,
        "service": vuln.service,
        "priority": vuln.priority,
        "cve_id": vuln.cve_id,
        "status": vuln.status,
        "nist": nist,
        "iso": iso,
    }