import requests
import os

endpoints = {
    "people_register": "https://cricsheet.org/register/people.csv",
    "ipl_csv": "https://cricsheet.org/downloads/ipl_csv2.zip",
    "ipl_json": "https://cricsheet.org/downloads/ipl_json.zip",
    "bbl_csv": "https://cricsheet.org/downloads/bbl_csv2.zip",
    "psl_csv": "https://cricsheet.org/downloads/psl_csv2.zip",
    "cpl_csv": "https://cricsheet.org/downloads/cpl_csv2.zip",
    "sat_csv": "https://cricsheet.org/downloads/sat_csv2.zip",
    "ilt_csv": "https://cricsheet.org/downloads/ilt_csv2.zip",
    "hnd_csv": "https://cricsheet.org/downloads/hundred_csv2.zip",
    "lpl_csv": "https://cricsheet.org/downloads/lpl_csv2.zip",
    "t20b_csv": "https://cricsheet.org/downloads/t20b_csv2.zip",
    "t20s_csv": "https://cricsheet.org/downloads/t20s_csv2.zip",
}

print("Testing Cricsheet endpoints connectivity...")
for name, url in endpoints.items():
    try:
        r = requests.head(url, timeout=10, headers={"User-Agent": "Mozilla/5.0"})
        size_mb = round(int(r.headers.get("content-length", 0)) / (1024 * 1024), 2)
        print(f"[{r.status_code}] {name}: {size_mb} MB -> {url}")
    except Exception as e:
        print(f"[ERR] {name}: {e}")
