import requests
import zipfile
import os
import io
import pandas as pd

RAW_DIR = "d:/crick/data/raw"
os.makedirs(RAW_DIR, exist_ok=True)

# 1. Download people.csv
people_path = os.path.join(RAW_DIR, "people.csv")
print("Downloading Cricsheet player register (people.csv)...")
r = requests.get("https://cricsheet.org/register/people.csv", headers={"User-Agent": "Mozilla/5.0"})
with open(people_path, "wb") as f:
    f.write(r.content)
print(f"people.csv saved ({os.path.getsize(people_path)} bytes)")

df_people = pd.read_csv(people_path)
print("People register columns:", list(df_people.columns))
print("Sample rows:")
print(df_people.head(3))

# 2. Download IPL zip to inspect structure
ipl_zip_path = os.path.join(RAW_DIR, "ipl_csv2.zip")
print("\nDownloading IPL ball-by-ball zip (ipl_csv2.zip)...")
r_ipl = requests.get("https://cricsheet.org/downloads/ipl_csv2.zip", headers={"User-Agent": "Mozilla/5.0"})
with open(ipl_zip_path, "wb") as f:
    f.write(r_ipl.content)
print(f"ipl_csv2.zip saved ({os.path.getsize(ipl_zip_path)} bytes)")

ipl_extract_dir = os.path.join(RAW_DIR, "ipl")
os.makedirs(ipl_extract_dir, exist_ok=True)
with zipfile.ZipFile(ipl_zip_path, 'r') as zip_ref:
    namelist = zip_ref.namelist()
    print(f"Total files in ipl_csv2.zip: {len(namelist)}")
    print("Sample file names:", namelist[:10])
    # Extract first 5 files or README
    for item in namelist[:5]:
        zip_ref.extract(item, ipl_extract_dir)

# Inspect sample match file
sample_csv = [f for f in namelist if f.endswith('.csv') and not f.endswith('_info.csv')][0]
zip_ref = zipfile.ZipFile(ipl_zip_path, 'r')
sample_df = pd.read_csv(io.BytesIO(zip_ref.read(sample_csv)))
print(f"\nSample match file ({sample_csv}) columns:")
print(list(sample_df.columns))
print("\nSample rows:")
print(sample_df.head(3))

# Inspect info file
sample_info = [f for f in namelist if f.endswith('_info.csv')][0]
info_df = pd.read_csv(io.BytesIO(zip_ref.read(sample_info)), header=None)
print(f"\nSample info file ({sample_info}):")
print(info_df.head(15))
