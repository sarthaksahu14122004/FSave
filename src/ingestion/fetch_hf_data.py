import requests
import os
import pandas as pd

RAW_DIR = "d:/crick/data/raw"
os.makedirs(RAW_DIR, exist_ok=True)

base_url = "https://huggingface.co/datasets/amarharolikar/ipl-international-cricket-ball-by-ball/resolve/main"

files_to_download = [
    "cricket_columns.csv",
    "people.parquet",
    "match_info.parquet",
    "ball_by_ball_ipl.parquet",
    "ball_by_ball_t20_men.parquet"
]

print("Downloading core Cricsheet datasets from Hugging Face mirror...")
for filename in files_to_download:
    dest = os.path.join(RAW_DIR, filename)
    url = f"{base_url}/{filename}"
    if not os.path.exists(dest) or os.path.getsize(dest) == 0:
        print(f"Downloading {filename}...")
        r = requests.get(url, stream=True, headers={"User-Agent": "Mozilla/5.0"})
        with open(dest, "wb") as f:
            for chunk in r.iter_content(chunk_size=1024*1024):
                if chunk:
                    f.write(chunk)
        print(f"Saved {filename} ({round(os.path.getsize(dest)/(1024*1024), 2)} MB)")
    else:
        print(f"Already exists: {filename} ({round(os.path.getsize(dest)/(1024*1024), 2)} MB)")

# Inspect columns
df_cols = pd.read_csv(os.path.join(RAW_DIR, "cricket_columns.csv"))
print("\n=== CRICKET COLUMNS ===")
print(df_cols.head(20))

# Inspect people
df_people = pd.read_parquet(os.path.join(RAW_DIR, "people.parquet"))
print("\n=== PEOPLE REGISTER ===")
print(f"Total people registered: {len(df_people)}")
print("Columns:", list(df_people.columns))
print(df_people.head(3))

# Inspect match info
df_matches = pd.read_parquet(os.path.join(RAW_DIR, "match_info.parquet"))
print("\n=== MATCH INFO ===")
print(f"Total matches: {len(df_matches)}")
print("Columns:", list(df_matches.columns))
if 'match_type' in df_matches.columns:
    print("Match types:", df_matches['match_type'].value_counts())
if 'event_name' in df_matches.columns:
    print("Top 15 tournaments/events:")
    print(df_matches['event_name'].value_counts().head(15))
