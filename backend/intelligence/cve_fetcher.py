import requests
from core.config import NVD_API_KEY

BASE_URL = "https://services.nvd.nist.gov/rest/json/cves/2.0"

def fetch_cves(keyword):
    headers = {"apiKey": NVD_API_KEY}
    params = {"keywordSearch": keyword, "resultsPerPage": 3}
    try:
        response = requests.get(BASE_URL, headers=headers, params=params, timeout=10)
        data = response.json()
        vulns = []
        for item in data.get("vulnerabilities", []):
            cve = item["cve"]
            cve_id = cve["id"]
            desc = cve["descriptions"][0]["value"]
            metrics = cve.get("metrics", {})
            score = 0
            if "cvssMetricV31" in metrics:
                score = metrics["cvssMetricV31"][0]["cvssData"]["baseScore"]
            vulns.append({"cve_id": cve_id, "description": desc[:200], "cvss": score})
        return vulns
    except Exception as e:
        print("CVE Error:", e)
        return []