def calculate_risk(cvss, criticality, port):
    score = 0

    # CVSS weight
    score += cvss * 10

    # Asset criticality weight
    if criticality == "High":
        score += 30
    elif criticality == "Medium":
        score += 20
    else:
        score += 10

    # Common risky ports
    risky_ports = ["22/tcp", "21/tcp", "3389/tcp"]
    if port in risky_ports:
        score += 20

    if score >= 80:
        priority = "Critical"
    elif score >= 60:
        priority = "High"
    elif score >= 40:
        priority = "Medium"
    else:
        priority = "Low"

    return score, priority
