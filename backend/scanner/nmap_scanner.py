import subprocess

def run_nmap(target: str):
    command = ["nmap", "-sV", target]
    result = subprocess.run(command, capture_output=True, text=True)
    return result.stdout

def parse_nmap_output(output: str):
    vulnerabilities = []

    for line in output.splitlines():
        if "/tcp" in line and "open" in line:
            parts = line.split()
            vulnerabilities.append({
                "port": parts[0],
                "service": parts[2],
                "risk": "Medium",
                "description": "Open service detected via Nmap"
            })

    return vulnerabilities
