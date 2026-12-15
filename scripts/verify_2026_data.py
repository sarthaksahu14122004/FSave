import json

with open("d:/crick/frontend/src/data/app_data.json", encoding="utf-8") as f:
    data = json.load(f)

targets = [
    "Lockie Ferguson", "Tom Curran", "Saurav Chauhan", "Shardul Thakur", 
    "Daryl Mitchell", "Anshul Kamboj", "Cameron Green", "Sanju Samson", 
    "Ravindra Jadeja", "Prashant Veer", "Kartik Sharma", "Venkatesh Iyer", "Priyansh Arya"
]

found = {}
for a in data["auction"]:
    if a.get("auction_year") == 2026:
        for t in targets:
            if t.lower() == a["player_name"].lower():
                found[t] = a

print(f"{'PLAYER':20} | {'TEAM':10} | {'TYPE':14} | {'PRICE':8} | {'BASE/NORM'}")
print("-" * 65)
for t in targets:
    if t in found:
        a = found[t]
        print(f"{t:20} | {a['team']:10} | {a['acquisition_type']:14} | ₹{a['price_cr']:5.2f} Cr | ₹{a['norm_price_cr']:5.2f} Cr")
    else:
        print(f"{t:20} | NOT FOUND IN 2026!")

# Also check RCB 2026 squad members
print("\n--- RCB 2026 Current Squad ---")
rcb_players = [a['player_name'] for a in data['auction'] if a.get('auction_year') == 2026 and a.get('team') == 'RCB']
print(rcb_players)

# Check CSK 2026 squad members
print("\n--- CSK 2026 Current Squad ---")
csk_players = [a['player_name'] for a in data['auction'] if a.get('auction_year') == 2026 and a.get('team') == 'CSK']
print(csk_players)

# Check Unsold 2026 members
print("\n--- Unsold 2026 Key Samples ---")
unsold_samples = [a['player_name'] for a in data['auction'] if a.get('auction_year') == 2026 and a.get('team') == 'Unsold'][:15]
print(unsold_samples)
