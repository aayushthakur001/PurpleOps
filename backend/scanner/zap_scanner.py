import requests
import time
from core.config import ZAP_API


def start_spider(target: str):
    """Spider start karo aur complete hone tak wait karo"""
    try:
        # Spider start karo
        resp = requests.get(
            f"{ZAP_API}/JSON/spider/action/scan/?url={target}",
            timeout=10
        )
        scan_id = resp.json().get("scan", "0")
        print(f"[ZAP] Spider started, scan_id={scan_id}")

        # Spider complete hone tak poll karo
        while True:
            time.sleep(3)
            status_resp = requests.get(
                f"{ZAP_API}/JSON/spider/view/status/?scanId={scan_id}",
                timeout=10
            )
            progress = int(status_resp.json().get("status", 0))
            print(f"[ZAP] Spider progress: {progress}%")
            if progress >= 100:
                print("[ZAP] Spider complete!")
                break

    except Exception as e:
        print(f"[ZAP] Spider error: {e}")


def start_active_scan(target: str):
    """Active scan start karo aur complete hone tak wait karo"""
    try:
        # Active scan start karo
        resp = requests.get(
            f"{ZAP_API}/JSON/ascan/action/scan/?url={target}",
            timeout=10
        )
        scan_id = resp.json().get("scan", "0")
        print(f"[ZAP] Active scan started, scan_id={scan_id}")

        # Active scan complete hone tak poll karo
        while True:
            time.sleep(5)
            status_resp = requests.get(
                f"{ZAP_API}/JSON/ascan/view/status/?scanId={scan_id}",
                timeout=10
            )
            progress = int(status_resp.json().get("status", 0))
            print(f"[ZAP] Active scan progress: {progress}%")
            if progress >= 100:
                print("[ZAP] Active scan complete!")
                break

    except Exception as e:
        print(f"[ZAP] Active scan error: {e}")


def get_alerts(target: str) -> list:
    """Alerts fetch karo"""
    try:
        response = requests.get(
            f"{ZAP_API}/JSON/core/view/alerts/?baseurl={target}",
            timeout=10
        )
        alerts = response.json().get("alerts", [])
        print(f"[ZAP] Total alerts found: {len(alerts)}")
        return alerts
    except Exception as e:
        print(f"[ZAP] Alerts fetch error: {e}")
        return []