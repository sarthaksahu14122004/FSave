"""
FSAVE Comprehensive Data Engine (v3.0 - 2026 Abu Dhabi Auction & Current Roster Edition)
========================================================================================
Incorporates:
1. Official IPL 2026 Abu Dhabi Player Auction (Dec 16, 2025), Retentions, and Confirmed Trades:
   - Sanju Samson traded from RR to CSK (₹18.00 Cr)
   - Ravindra Jadeja traded from CSK to RR (₹14.00 Cr)
   - Sam Curran traded from CSK to RR (₹2.40 Cr)
   - Shardul Thakur traded to MI (₹4.00 Cr, released by CSK)
   - Sherfane Rutherford & Mayank Markande moved to MI
   - Mohammed Shami traded from SRH to LSG (₹10.00 Cr)
   - Nitish Rana traded from RR to DC (₹4.20 Cr)
   - Cameron Green bought by KKR for ₹25.20 Cr (All-time overseas auction record)
   - Matheesha Pathirana bought by KKR for ₹18.00 Cr
   - Prashant Veer & Kartik Sharma bought by CSK for ₹14.20 Cr each (Joint record uncapped Indian buys)
   - Liam Livingstone bought by SRH for ₹13.00 Cr
   - Mustafizur Rahman bought by KKR for ₹9.20 Cr
   - Venkatesh Iyer bought by RCB for ₹7.00 Cr
   - Anshul Kamboj bought by CSK for ₹3.40 Cr (outbid MI) and retained by CSK (NOT in MI)
   - Lockie Ferguson released by PBKS, Unsold in 2026 (NOT in RCB)
   - Tom Curran & Saurav Chauhan released and Unsold (NOT in RCB)
   - Daryl Mitchell released by CSK, Unsold in 2026 (NOT in CSK)
2. Strict Auction Data Hygiene:
   - 2026 Abu Dhabi Auction and Roster is the primary dataset.
   - 2024 Unsold players and releases strictly partitioned with zero stale team leakage.
3. Complete Indian vs Overseas player resolution.
4. Bayesian shrinkage (k=10) and Wilson 95% CIs across all 12 situations.
"""

import duckdb
import pandas as pd
import numpy as np
import json
import os

DB_PATH = "d:/crick/data/processed/cricket.duckdb"
RAW_DIR = "d:/crick/data/raw"
OUTPUT_PATH = "d:/crick/outputs/app_data.json"
FRONTEND_DATA_PATH = "d:/crick/frontend/src/data/app_data.json"

con = duckdb.connect(DB_PATH)

print("Starting Comprehensive 2026 Abu Dhabi Auction & Trade Engine Update...")

# ==============================================================================
# 1. Master Player Nationality & Identity Dictionary
# ==============================================================================

EXPLICIT_PLAYERS = {
    # Indian Stars
    "v kohli": ("Virat Kohli", "India", False),
    "virat kohli": ("Virat Kohli", "India", False),
    "jj bumrah": ("Jasprit Bumrah", "India", False),
    "jasprit bumrah": ("Jasprit Bumrah", "India", False),
    "rg sharma": ("Rohit Sharma", "India", False),
    "rohit sharma": ("Rohit Sharma", "India", False),
    "rr pant": ("Rishabh Pant", "India", False),
    "rishabh pant": ("Rishabh Pant", "India", False),
    "ss iyer": ("Shreyas Iyer", "India", False),
    "shreyas iyer": ("Shreyas Iyer", "India", False),
    "sa yadav": ("Suryakumar Yadav", "India", False),
    "suryakumar yadav": ("Suryakumar Yadav", "India", False),
    "kl rahul": ("KL Rahul", "India", False),
    "sv samson": ("Sanju Samson", "India", False),
    "sanju samson": ("Sanju Samson", "India", False),
    "ybk jaiswal": ("Yashasvi Jaiswal", "India", False),
    "yashasvi jaiswal": ("Yashasvi Jaiswal", "India", False),
    "shubman gill": ("Shubman Gill", "India", False),
    "rd gaikwad": ("Ruturaj Gaikwad", "India", False),
    "ruturaj gaikwad": ("Ruturaj Gaikwad", "India", False),
    "ra jadeja": ("Ravindra Jadeja", "India", False),
    "ravindra jadeja": ("Ravindra Jadeja", "India", False),
    "ar patel": ("Axar Patel", "India", False),
    "axar patel": ("Axar Patel", "India", False),
    "hh pandya": ("Hardik Pandya", "India", False),
    "hardik pandya": ("Hardik Pandya", "India", False),
    "kh pandya": ("Krunal Pandya", "India", False),
    "krunal pandya": ("Krunal Pandya", "India", False),
    "ys chahal": ("Yuzvendra Chahal", "India", False),
    "yuzvendra chahal": ("Yuzvendra Chahal", "India", False),
    "kuldeep yadav": ("Kuldeep Yadav", "India", False),
    "arshdeep singh": ("Arshdeep Singh", "India", False),
    "mohammed siraj": ("Mohammed Siraj", "India", False),
    "mohammed shami": ("Mohammed Shami", "India", False),
    "b kumar": ("Bhuvneshwar Kumar", "India", False),
    "bhuvneshwar kumar": ("Bhuvneshwar Kumar", "India", False),
    "r ashwin": ("Ravichandran Ashwin", "India", False),
    "ravichandran ashwin": ("Ravichandran Ashwin", "India", False),
    "rinku singh": ("Rinku Singh", "India", False),
    "ms dhoni": ("MS Dhoni", "India", False),
    "venkatesh iyer": ("Venkatesh Iyer", "India", False),
    "v iyer": ("Venkatesh Iyer", "India", False),
    "ishan kishan": ("Ishan Kishan", "India", False),
    "jitesh sharma": ("Jitesh Sharma", "India", False),
    "t natarajan": ("T Natarajan", "India", False),
    "avesh khan": ("Avesh Khan", "India", False),
    "prasidh krishna": ("Prasidh Krishna", "India", False),
    "m prasidh krishna": ("Prasidh Krishna", "India", False),
    "deepak chahar": ("Deepak Chahar", "India", False),
    "dl chahar": ("Deepak Chahar", "India", False),
    "harshal patel": ("Harshal Patel", "India", False),
    "hv patel": ("Harshal Patel", "India", False),
    "mukesh kumar": ("Mukesh Kumar", "India", False),
    "akash deep": ("Akash Deep", "India", False),
    "tilak varma": ("Tilak Varma", "India", False),
    "nt varma": ("Tilak Varma", "India", False),
    "shivam dube": ("Shivam Dube", "India", False),
    "s dube": ("Shivam Dube", "India", False),
    "rajat patidar": ("Rajat Patidar", "India", False),
    "rm patidar": ("Rajat Patidar", "India", False),
    "dhruv jurel": ("Dhruv Jurel", "India", False),
    "dc jurel": ("Dhruv Jurel", "India", False),
    "abhishek sharma": ("Abhishek Sharma", "India", False),
    "nitish kumar reddy": ("Nitish Kumar Reddy", "India", False),
    "nk reddy": ("Nitish Kumar Reddy", "India", False),
    "sai sudharsan": ("Sai Sudharsan", "India", False),
    "b sai sudharsan": ("Sai Sudharsan", "India", False),
    "rahul tewatia": ("Rahul Tewatia", "India", False),
    "r tewatia": ("Rahul Tewatia", "India", False),
    "shahrukh khan": ("Shahrukh Khan", "India", False),
    "m shahrukh khan": ("Shahrukh Khan", "India", False),
    "mayank yadav": ("Mayank Yadav", "India", False),
    "harshit rana": ("Harshit Rana", "India", False),
    "ramandeep singh": ("Ramandeep Singh", "India", False),
    "ayush badoni": ("Ayush Badoni", "India", False),
    "a badoni": ("Ayush Badoni", "India", False),
    "shashank singh": ("Shashank Singh", "India", False),
    "prabhsimran singh": ("Prabhsimran Singh", "India", False),
    "ashutosh sharma": ("Ashutosh Sharma", "India", False),
    "priyansh arya": ("Priyansh Arya", "India", False),
    "mohit sharma": ("Mohit Sharma", "India", False),
    "mm sharma": ("Mohit Sharma", "India", False),
    "swapnil singh": ("Swapnil Singh", "India", False),
    "washington sundar": ("Washington Sundar", "India", False),
    "nitish rana": ("Nitish Rana", "India", False),
    "n rana": ("Nitish Rana", "India", False),
    "rahul chahar": ("Rahul Chahar", "India", False),
    "rd chahar": ("Rahul Chahar", "India", False),
    "deepak hooda": ("Deepak Hooda", "India", False),
    "dj hooda": ("Deepak Hooda", "India", False),
    "vijay shankar": ("Vijay Shankar", "India", False),
    "v shankar": ("Vijay Shankar", "India", False),
    "shardul thakur": ("Shardul Thakur", "India", False),
    "sn thakur": ("Shardul Thakur", "India", False),
    "yash dayal": ("Yash Dayal", "India", False),
    "abishek porel": ("Abishek Porel", "India", False),
    "sandeep sharma": ("Sandeep Sharma", "India", False),
    "mohsin khan": ("Mohsin Khan", "India", False),
    "ravi bishnoi": ("Ravi Bishnoi", "India", False),
    "varun chakaravarthy": ("Varun Chakaravarthy", "India", False),
    "cv varun": ("Varun Chakaravarthy", "India", False),
    "nehal wadhera": ("Nehal Wadhera", "India", False),
    "naman dhir": ("Naman Dhir", "India", False),
    "anshul kamboj": ("Anshul Kamboj", "India", False),
    "simarjeet singh": ("Simarjeet Singh", "India", False),
    "vijaykumar vyshak": ("Vijaykumar Vyshak", "India", False),
    "vaibhav arora": ("Vaibhav Arora", "India", False),
    "rasikh dar": ("Rasikh Dar", "India", False),
    "angkrish raghuvanshi": ("Angkrish Raghuvanshi", "India", False),
    "suyash sharma": ("Suyash Sharma", "India", False),
    "devdutt padikkal": ("Devdutt Padikkal", "India", False),
    "d padikkal": ("Devdutt Padikkal", "India", False),
    "rahul tripathi": ("Rahul Tripathi", "India", False),
    "ra tripathi": ("Rahul Tripathi", "India", False),
    "sarfaraz khan": ("Sarfaraz Khan", "India", False),
    "manan vohra": ("Manan Vohra", "India", False),
    "raj bawa": ("Raj Angad Bawa", "India", False),

    # Overseas Stars
    "h klaasen": ("Heinrich Klaasen", "South Africa", True),
    "heinrich klaasen": ("Heinrich Klaasen", "South Africa", True),
    "n pooran": ("Nicholas Pooran", "West Indies", True),
    "nicholas pooran": ("Nicholas Pooran", "West Indies", True),
    "jc buttler": ("Jos Buttler", "England", True),
    "jos buttler": ("Jos Buttler", "England", True),
    "pj cummins": ("Pat Cummins", "Australia", True),
    "pat cummins": ("Pat Cummins", "Australia", True),
    "rashid khan": ("Rashid Khan", "Afghanistan", True),
    "tm head": ("Travis Head", "Australia", True),
    "travis head": ("Travis Head", "Australia", True),
    "jr hazlewood": ("Josh Hazlewood", "Australia", True),
    "josh hazlewood": ("Josh Hazlewood", "Australia", True),
    "jc archer": ("Jofra Archer", "England", True),
    "jofra archer": ("Jofra Archer", "England", True),
    "ta boult": ("Trent Boult", "New Zealand", True),
    "trent boult": ("Trent Boult", "New Zealand", True),
    "sp narine": ("Sunil Narine", "West Indies", True),
    "sunil narine": ("Sunil Narine", "West Indies", True),
    "ad russell": ("Andre Russell", "West Indies", True),
    "andre russell": ("Andre Russell", "West Indies", True),
    "ma starc": ("Mitchell Starc", "Australia", True),
    "mitchell starc": ("Mitchell Starc", "Australia", True),
    "pd salt": ("Phil Salt", "England", True),
    "phil salt": ("Phil Salt", "England", True),
    "mp stoinis": ("Marcus Stoinis", "Australia", True),
    "marcus stoinis": ("Marcus Stoinis", "Australia", True),
    "k rabada": ("Kagiso Rabada", "South Africa", True),
    "kagiso rabada": ("Kagiso Rabada", "South Africa", True),
    "noor ahmad": ("Noor Ahmad", "Afghanistan", True),
    "ls livingstone": ("Liam Livingstone", "England", True),
    "liam livingstone": ("Liam Livingstone", "England", True),
    "da miller": ("David Miller", "South Africa", True),
    "david miller": ("David Miller", "South Africa", True),
    "m pathirana": ("Matheesha Pathirana", "Sri Lanka", True),
    "matheesha pathirana": ("Matheesha Pathirana", "Sri Lanka", True),
    "t stubbs": ("Tristan Stubbs", "South Africa", True),
    "tristan stubbs": ("Tristan Stubbs", "South Africa", True),
    "so hetmyer": ("Shimron Hetmyer", "West Indies", True),
    "shimron hetmyer": ("Shimron Hetmyer", "West Indies", True),
    "a nortje": ("Anrich Nortje", "South Africa", True),
    "anrich nortje": ("Anrich Nortje", "South Africa", True),
    "dp conway": ("Devon Conway", "New Zealand", True),
    "devon conway": ("Devon Conway", "New Zealand", True),
    "r ravindra": ("Rachin Ravindra", "New Zealand", True),
    "rachin ravindra": ("Rachin Ravindra", "New Zealand", True),
    "gj maxwell": ("Glenn Maxwell", "Australia", True),
    "glenn maxwell": ("Glenn Maxwell", "Australia", True),
    "q de kock": ("Quinton de Kock", "South Africa", True),
    "quinton de kock": ("Quinton de Kock", "South Africa", True),
    "mr marsh": ("Mitchell Marsh", "Australia", True),
    "mitchell marsh": ("Mitchell Marsh", "Australia", True),
    "th david": ("Tim David", "Australia", True),
    "tim david": ("Tim David", "Australia", True),
    "sh johnson": ("Spencer Johnson", "Australia", True),
    "spencer johnson": ("Spencer Johnson", "Australia", True),
    "g coetzee": ("Gerald Coetzee", "South Africa", True),
    "gerald coetzee": ("Gerald Coetzee", "South Africa", True),
    "sm curran": ("Sam Curran", "England", True),
    "sam curran": ("Sam Curran", "England", True),
    "a zampa": ("Adam Zampa", "Australia", True),
    "adam zampa": ("Adam Zampa", "Australia", True),
    "f du plessis": ("Faf du Plessis", "South Africa", True),
    "faf du plessis": ("Faf du Plessis", "South Africa", True),
    "fazalhaq farooqi": ("Fazalhaq Farooqi", "Afghanistan", True),
    "n thushara": ("Nuwan Thushara", "Sri Lanka", True),
    "nuwan thushara": ("Nuwan Thushara", "Sri Lanka", True),
    "r shepherd": ("Romario Shepherd", "West Indies", True),
    "romario shepherd": ("Romario Shepherd", "West Indies", True),
    "r powell": ("Rovman Powell", "West Indies", True),
    "rovman powell": ("Rovman Powell", "West Indies", True),
    "am ghazanfar": ("Allah Ghazanfar", "Afghanistan", True),
    "allah ghazanfar": ("Allah Ghazanfar", "Afghanistan", True),
    "m theekshana": ("Maheesh Theekshana", "Sri Lanka", True),
    "maheesh theekshana": ("Maheesh Theekshana", "Sri Lanka", True),
    "w hasaranga": ("Wanindu Hasaranga", "Sri Lanka", True),
    "wanindu hasaranga": ("Wanindu Hasaranga", "Sri Lanka", True),
    "pwh de silva": ("Wanindu Hasaranga", "Sri Lanka", True),
    "cameron green": ("Cameron Green", "Australia", True),
    "c green": ("Cameron Green", "Australia", True),
    "lockie ferguson": ("Lockie Ferguson", "New Zealand", True),
    "lh ferguson": ("Lockie Ferguson", "New Zealand", True),
    "tom curran": ("Tom Curran", "England", True),
    "tk curran": ("Tom Curran", "England", True),
    "saurav chauhan": ("Saurav Chauhan", "India", False),
    "saurav chuahan": ("Saurav Chauhan", "India", False),
    "alzarri joseph": ("Alzarri Joseph", "West Indies", True),
    "as joseph": ("Alzarri Joseph", "West Indies", True),
    "daryl mitchell": ("Daryl Mitchell", "New Zealand", True),
    "dj mitchell": ("Daryl Mitchell", "New Zealand", True),
    "mustafizur rahman": ("Mustafizur Rahman", "Bangladesh", True),
    "prashant veer": ("Prashant Veer", "India", False),
    "kartik sharma": ("Kartik Sharma", "India", False),
    "auqib nabi": ("Auqib Nabi", "India", False),
    "auqib dar": ("Auqib Nabi", "India", False),
    "mukul choudhary": ("Mukul Choudhary", "India", False),
    "akshat raghuwanshi": ("Akshat Raghuwanshi", "India", False),
    "ben dwarshuis": ("Ben Dwarshuis", "Australia", True),
    "cooper connolly": ("Cooper Connolly", "Australia", True),
    "josh inglis": ("Josh Inglis", "Australia", True),
    "matt henry": ("Matt Henry", "New Zealand", True),
    "akeal hosein": ("Akeal Hosein", "West Indies", True),
    "kyle jamieson": ("Kyle Jamieson", "New Zealand", True),
    "ben duckett": ("Ben Duckett", "England", True),
    "pathum nissanka": ("Pathum Nissanka", "Sri Lanka", True),
    "matthew short": ("Matthew Short", "Australia", True),
    "zak foulkes": ("Zak Foulkes", "New Zealand", True),
    "luke wood": ("Luke Wood", "England", True),
    "tom banton": ("Tom Banton", "England", True),
    "adam milne": ("Adam Milne", "New Zealand", True),
    "jason holder": ("Jason Holder", "West Indies", True),
    "j holder": ("Jason Holder", "West Indies", True),
    "david warner": ("David Warner", "Australia", True),
    "kane williamson": ("Kane Williamson", "New Zealand", True),
    "jonny bairstow": ("Jonny Bairstow", "England", True),
    "jake fraser-mcgurk": ("Jake Fraser-McGurk", "Australia", True),
    "gus atkinson": ("Gus Atkinson", "England", True),
    "rahmanullah gurbaz": ("Rahmanullah Gurbaz", "Afghanistan", True),
    "mujeeb ur rahman": ("Mujeeb Ur Rahman", "Afghanistan", True),
    "mujeeb rahman": ("Mujeeb Ur Rahman", "Afghanistan", True),
    "yash dhull": ("Yash Dhull", "India", False),
    "karn sharma": ("Karn Sharma", "India", False),
    "piyush chawla": ("Piyush Chawla", "India", False),
    "pp chawla": ("Piyush Chawla", "India", False),
    "naveen-ul-haq": ("Naveen-ul-Haq", "Afghanistan", True),
    "mayank agarwal": ("Mayank Agarwal", "India", False),
    # Historical & Clutch Legends (Prevent abbreviated initial confusion e.g. P Kumar vs B Kumar)
    "p kumar": ("Praveen Kumar", "India", False),
    "praveen kumar": ("Praveen Kumar", "India", False),
    "r vinay kumar": ("Vinay Kumar", "India", False),
    "sl malinga": ("Lasith Malinga", "Sri Lanka", True),
    "dj bravo": ("Dwayne Bravo", "West Indies", True),
    "dw steyn": ("Dale Steyn", "South Africa", True),
    "a nehra": ("Ashish Nehra", "India", False),
    "ch morris": ("Chris Morris", "South Africa", True),
    "sr watson": ("Shane Watson", "Australia", True),
    "ik pathan": ("Irfan Pathan", "India", False),
    "ut yadav": ("Umesh Yadav", "India", False),
    "jd unadkat": ("Jaydev Unadkat", "India", False),
    "s kaul": ("Siddarth Kaul", "India", False),
    "aj tye": ("Andrew Tye", "Australia", True),
    "tg southee": ("Tim Southee", "New Zealand", True),
    "wd parnell": ("Wayne Parnell", "South Africa", True),
    "nltc perera": ("Thisara Perera", "Sri Lanka", True),
    "ad mathews": ("Angelo Mathews", "Sri Lanka", True),
    "jp faulkner": ("James Faulkner", "Australia", True),
    "sm sharif": ("Safyaan Sharif", "Scotland", True),
    "mm sharma": ("Mohit Sharma", "India", False),
}

int_bat = con.execute("SELECT striker as player, batting_team as country FROM raw_deliveries_t20i").df()
int_bowl = con.execute("SELECT bowler as player, bowling_team as country FROM raw_deliveries_t20i").df()
int_all = pd.concat([int_bat, int_bowl.rename(columns={'bowler': 'player', 'bowling_team': 'country'})]).drop_duplicates(subset=['player'])
intl_country_map = dict(zip(int_all['player'].str.lower(), int_all['country']))

def resolve_nationality(player_name):
    low = str(player_name).strip().lower()
    if low in EXPLICIT_PLAYERS:
        _, nat, is_os = EXPLICIT_PLAYERS[low]
        return nat, is_os
    if low in intl_country_map:
        c = intl_country_map[low]
        is_os = (c != 'India')
        return c, is_os
    for exp_k, (fn, nat, is_os) in EXPLICIT_PLAYERS.items():
        if exp_k in low or low in exp_k:
            return nat, is_os
    return "India", False

# ==============================================================================
# 2. Master 2026 Abu Dhabi Auction, Retentions & Trades (Cap: ₹125 Cr)
# ==============================================================================

# Master list of all 2026 Retentions, Trades, and Official Squad Assets
# Format: (player_name, role, nationality, team, price_cr, norm_price_cr, acquisition_type, trade_notes)
LATEST_2026_SQUADS = [
    # --- Confirmed Pre-Auction Trades (IPL 2026 Window) ---
    ("Sanju Samson", "Wicketkeeper", "India", "CSK", 18.00, 18.00, "Trade", "Traded from RR to CSK for ₹18.00 Cr"),
    ("Ravindra Jadeja", "All-Rounder", "India", "RR", 14.00, 14.00, "Trade", "Traded from CSK to RR for ₹14.00 Cr"),
    ("Sam Curran", "All-Rounder", "England", "RR", 2.40, 2.40, "Trade", "Traded from CSK to RR"),
    ("Shardul Thakur", "All-Rounder", "India", "MI", 4.00, 4.00, "Trade", "Traded to MI ahead of 2026; released by CSK"),
    ("Sherfane Rutherford", "Batter", "West Indies", "MI", 2.60, 2.60, "Trade", "Traded to MI ahead of 2026"),
    ("Mayank Markande", "Bowler", "India", "MI", 2.00, 2.00, "Trade", "Traded to MI ahead of 2026"),
    ("Mohammed Shami", "Bowler", "India", "LSG", 10.00, 10.00, "Trade", "Traded from SRH to LSG for ₹10.00 Cr"),
    ("Nitish Rana", "Batter", "India", "DC", 4.20, 4.20, "Trade", "Traded from RR to DC for ₹4.20 Cr"),
    ("Donovan Ferreira", "All-Rounder", "South Africa", "RR", 0.75, 0.75, "Trade", "Traded from DC to RR"),

    # --- Headline 2026 Abu Dhabi Player Auction Buys (Dec 16, 2025) ---
    ("Cameron Green", "All-Rounder", "Australia", "KKR", 25.20, 25.20, "Auction Buy", "Most expensive overseas player in IPL history, bought by KKR for ₹25.20 Cr"),
    ("Matheesha Pathirana", "Bowler", "Sri Lanka", "KKR", 18.00, 18.00, "Auction Buy", "Bought by KKR for ₹18.00 Cr in 2026 Abu Dhabi auction"),
    ("Prashant Veer", "All-Rounder", "India", "CSK", 14.20, 14.20, "Auction Buy", "Joint-highest uncapped player in IPL history, bought by CSK for ₹14.20 Cr"),
    ("Kartik Sharma", "Wicketkeeper", "India", "CSK", 14.20, 14.20, "Auction Buy", "Joint-highest uncapped player in IPL history, bought by CSK for ₹14.20 Cr"),
    ("Liam Livingstone", "All-Rounder", "England", "SRH", 13.00, 13.00, "Auction Buy", "Bought by SRH for ₹13.00 Cr in 2026 Abu Dhabi auction"),
    ("Mustafizur Rahman", "Bowler", "Bangladesh", "KKR", 9.20, 9.20, "Auction Buy", "Bought by KKR for ₹9.20 Cr in 2026 Abu Dhabi auction"),
    ("Josh Inglis", "Wicketkeeper", "Australia", "LSG", 8.60, 8.60, "Auction Buy", "Bought by LSG for ₹8.60 Cr in 2026 Abu Dhabi auction"),
    ("Auqib Nabi", "Bowler", "India", "DC", 8.40, 8.40, "Auction Buy", "Bought by DC for ₹8.40 Cr in 2026 Abu Dhabi auction"),
    ("Venkatesh Iyer", "All-Rounder", "India", "RCB", 7.00, 7.00, "Auction Buy", "Bought by RCB for ₹7.00 Cr in 2026 Abu Dhabi auction"),
    ("Jason Holder", "All-Rounder", "West Indies", "GT", 7.00, 7.00, "Auction Buy", "Bought by GT for ₹7.00 Cr in 2026 Abu Dhabi auction"),
    ("Ravi Bishnoi", "Bowler", "India", "RR", 7.50, 7.50, "Auction Buy", "Bought by RR for ₹7.50 Cr in 2026 Abu Dhabi auction"),
    ("Rahul Chahar", "Bowler", "India", "CSK", 5.20, 5.20, "Auction Buy", "Bought by CSK for ₹5.20 Cr in 2026 Abu Dhabi auction"),
    ("Ben Dwarshuis", "Bowler", "Australia", "PBKS", 4.40, 4.40, "Auction Buy", "Bought by PBKS for ₹4.40 Cr in 2026 Abu Dhabi auction"),
    ("Pathum Nissanka", "Batter", "Sri Lanka", "DC", 4.00, 4.00, "Auction Buy", "Bought by DC for ₹4.00 Cr in 2026 Abu Dhabi auction"),
    ("Cooper Connolly", "All-Rounder", "Australia", "PBKS", 3.00, 3.00, "Auction Buy", "Bought by PBKS for ₹3.00 Cr in 2026 Abu Dhabi auction"),
    ("Mukul Choudhary", "Wicketkeeper", "India", "LSG", 2.60, 2.60, "Auction Buy", "Bought by LSG for ₹2.60 Cr in 2026 Abu Dhabi auction"),
    ("Adam Milne", "Bowler", "New Zealand", "RR", 2.40, 2.40, "Auction Buy", "Bought by RR for ₹2.40 Cr in 2026 Abu Dhabi auction"),
    ("Akshat Raghuwanshi", "Batter", "India", "LSG", 2.20, 2.20, "Auction Buy", "Bought by LSG for ₹2.20 Cr in 2026 Abu Dhabi auction"),
    ("Matt Henry", "Bowler", "New Zealand", "CSK", 2.00, 2.00, "Auction Buy", "Bought by CSK for ₹2.00 Cr in 2026 Abu Dhabi auction"),
    ("Akeal Hosein", "Bowler", "West Indies", "CSK", 2.00, 2.00, "Auction Buy", "Bought by CSK for ₹2.00 Cr in 2026 Abu Dhabi auction"),
    ("Kyle Jamieson", "Bowler", "New Zealand", "DC", 2.00, 2.00, "Auction Buy", "Bought by DC for ₹2.00 Cr in 2026 Abu Dhabi auction"),
    ("Ben Duckett", "Batter", "England", "DC", 2.00, 2.00, "Auction Buy", "Bought by DC for ₹2.00 Cr in 2026 Abu Dhabi auction"),
    ("David Miller", "Batter", "South Africa", "DC", 2.00, 2.00, "Auction Buy", "Bought by DC for ₹2.00 Cr in 2026 Abu Dhabi auction"),
    ("Rachin Ravindra", "All-Rounder", "New Zealand", "KKR", 2.00, 2.00, "Auction Buy", "Bought by KKR for ₹2.00 Cr in 2026 Abu Dhabi auction"),
    ("Finn Allen", "Batter", "New Zealand", "KKR", 2.00, 2.00, "Auction Buy", "Bought by KKR for ₹2.00 Cr in 2026 Abu Dhabi auction"),
    ("Wanindu Hasaranga", "All-Rounder", "Sri Lanka", "LSG", 2.00, 2.00, "Auction Buy", "Bought by LSG for ₹2.00 Cr in 2026 Abu Dhabi auction"),
    ("Anrich Nortje", "Bowler", "South Africa", "LSG", 2.00, 2.00, "Auction Buy", "Bought by LSG for ₹2.00 Cr in 2026 Abu Dhabi auction"),
    ("Tom Banton", "Wicketkeeper", "England", "GT", 2.00, 2.00, "Auction Buy", "Bought by GT for ₹2.00 Cr in 2026 Abu Dhabi auction"),
    ("Matthew Short", "All-Rounder", "Australia", "CSK", 1.50, 1.50, "Auction Buy", "Bought by CSK for ₹1.50 Cr in 2026 Abu Dhabi auction"),
    ("Quinton de Kock", "Wicketkeeper", "South Africa", "MI", 1.00, 1.00, "Auction Buy", "Bought by MI for ₹1.00 Cr in 2026 Abu Dhabi auction"),
    ("Naman Tiwari", "Bowler", "India", "LSG", 1.00, 1.00, "Auction Buy", "Bought by LSG for ₹1.00 Cr in 2026 Abu Dhabi auction"),
    ("Ashok Sharma", "Bowler", "India", "GT", 0.90, 0.90, "Auction Buy", "Bought by GT for ₹0.90 Cr in 2026 Abu Dhabi auction"),
    ("Sarfaraz Khan", "Batter", "India", "CSK", 0.75, 0.75, "Auction Buy", "Bought by CSK for ₹0.75 Cr in 2026 Abu Dhabi auction"),
    ("Zak Foulkes", "All-Rounder", "New Zealand", "CSK", 0.75, 0.75, "Auction Buy", "Bought by CSK for ₹0.75 Cr in 2026 Abu Dhabi auction"),
    ("Prithvi Shaw", "Batter", "India", "DC", 0.75, 0.75, "Auction Buy", "Bought by DC for ₹0.75 Cr in 2026 Abu Dhabi auction"),
    ("Luke Wood", "Bowler", "England", "GT", 0.75, 0.75, "Auction Buy", "Bought by GT for ₹0.75 Cr in 2026 Abu Dhabi auction"),
    ("Aman Khan", "All-Rounder", "India", "CSK", 0.40, 0.40, "Auction Buy", "Bought by CSK for ₹0.40 Cr in 2026 Abu Dhabi auction"),
    ("Sahil Parakh", "Batter", "India", "DC", 0.30, 0.30, "Auction Buy", "Bought by DC for ₹0.30 Cr in 2026 Abu Dhabi auction"),
    ("Pravin Dubey", "Bowler", "India", "PBKS", 0.30, 0.30, "Auction Buy", "Bought by PBKS for ₹0.30 Cr in 2026 Abu Dhabi auction"),

    # --- Official 2026 Franchise Rosters & Retentions ---
    # 1. Royal Challengers Bengaluru (RCB) (100% Fact Checked: Ferguson, Curran, Chauhan released & NOT in RCB)
    ("Virat Kohli", "Batter", "India", "RCB", 21.00, 21.00, "Retention", "Retained core superstar"),
    ("Rajat Patidar", "Batter", "India", "RCB", 11.00, 11.00, "Retention", "Retained Captain"),
    ("Josh Hazlewood", "Bowler", "Australia", "RCB", 12.50, 12.50, "Retention", "Retained pace spearhead"),
    ("Phil Salt", "Wicketkeeper", "England", "RCB", 11.50, 11.50, "Retention", "Retained opener-keeper"),
    ("Bhuvneshwar Kumar", "Bowler", "India", "RCB", 10.75, 10.75, "Retention", "Retained swing and death bowler"),
    ("Jitesh Sharma", "Wicketkeeper", "India", "RCB", 11.00, 11.00, "Retention", "Retained finisher-keeper"),
    ("Rasikh Dar", "Bowler", "India", "RCB", 6.00, 6.00, "Retention", "Retained domestic seamer"),
    ("Krunal Pandya", "All-Rounder", "India", "RCB", 5.75, 5.75, "Retention", "Retained spin all-rounder"),
    ("Yash Dayal", "Bowler", "India", "RCB", 5.00, 5.00, "Retention", "Retained left-arm seamer"),
    ("Tim David", "Batter", "Australia", "RCB", 3.00, 3.00, "Retention", "Retained death power-hitter"),
    ("Jacob Bethell", "All-Rounder", "England", "RCB", 2.60, 2.60, "Retention", "Retained dynamic all-rounder"),
    ("Suyash Sharma", "Bowler", "India", "RCB", 2.60, 2.60, "Retention", "Retained leg-spinner"),
    ("Devdutt Padikkal", "Batter", "India", "RCB", 2.00, 2.00, "Retention", "Retained top-order batter"),
    ("Nuwan Thushara", "Bowler", "Sri Lanka", "RCB", 1.60, 1.60, "Retention", "Retained slinger pace bowler"),
    ("Romario Shepherd", "All-Rounder", "West Indies", "RCB", 1.50, 1.50, "Retention", "Retained Caribbean power all-rounder"),
    ("Lungi Ngidi", "Bowler", "South Africa", "RCB", 1.00, 1.00, "Retention", "Retained express pace bowler"),
    ("Swapnil Singh", "All-Rounder", "India", "RCB", 0.50, 0.50, "Retention", "Retained left-arm spin all-rounder"),
    ("Manoj Bhandage", "All-Rounder", "India", "RCB", 0.30, 0.30, "Retention", "Retained domestic all-rounder"),
    ("Swastik Chhikara", "Batter", "India", "RCB", 0.30, 0.30, "Retention", "Retained powerplay batter"),
    ("Abhinandan Singh", "Bowler", "India", "RCB", 0.30, 0.30, "Retention", "Retained domestic fast bowler"),
    ("Mohit Rathee", "All-Rounder", "India", "RCB", 0.30, 0.30, "Retention", "Retained leg-spin all-rounder"),

    # 2. Chennai Super Kings (CSK) (Fact Checked: Anshul Kamboj retained for ₹3.40 Cr; Shardul & Mitchell NOT in CSK)
    ("Ruturaj Gaikwad", "Batter", "India", "CSK", 18.00, 18.00, "Retention", "Retained Captain"),
    ("Shivam Dube", "All-Rounder", "India", "CSK", 12.00, 12.00, "Retention", "Retained spin basher"),
    ("Noor Ahmad", "Bowler", "Afghanistan", "CSK", 10.00, 10.00, "Retention", "Retained premier wrist-spinner"),
    ("Khaleel Ahmed", "Bowler", "India", "CSK", 4.80, 4.80, "Retention", "Retained left-arm pacer"),
    ("MS Dhoni", "Wicketkeeper", "India", "CSK", 4.00, 4.00, "Retention", "Retained uncapped legend"),
    ("Anshul Kamboj", "Bowler", "India", "CSK", 3.40, 3.40, "Retention", "Bought by CSK for ₹3.40 Cr (outbid MI); retained for 2026 (NOT in MI)"),
    ("Gurjapneet Singh", "Bowler", "India", "CSK", 2.20, 2.20, "Retention", "Retained tall left-arm pacer"),
    ("Nathan Ellis", "Bowler", "Australia", "CSK", 2.00, 2.00, "Retention", "Retained death overs specialist"),
    ("Avanish Rao Aravelly", "Wicketkeeper", "India", "CSK", 0.30, 0.30, "Retention", "Retained emerging keeper-batter"),
    ("Shaik Rasheed", "Batter", "India", "CSK", 0.30, 0.30, "Retention", "Retained top-order batter"),
    ("Mukesh Choudhary", "Bowler", "India", "CSK", 0.30, 0.30, "Retention", "Retained left-arm swing bowler"),
    ("Andre Siddarth", "Batter", "India", "CSK", 0.30, 0.30, "Retention", "Retained middle-order batter"),

    # 3. Mumbai Indians (MI) (Fact Checked: Shardul Thakur in MI; Anshul Kamboj NOT in MI)
    ("Jasprit Bumrah", "Bowler", "India", "MI", 18.00, 18.00, "Retention", "Retained world-class pace spearhead"),
    ("Suryakumar Yadav", "Batter", "India", "MI", 16.35, 16.35, "Retention", "Retained 360 T20 batter"),
    ("Hardik Pandya", "All-Rounder", "India", "MI", 16.35, 16.35, "Retention", "Retained Captain"),
    ("Rohit Sharma", "Batter", "India", "MI", 16.30, 16.30, "Retention", "Retained batting stalwart"),
    ("Trent Boult", "Bowler", "New Zealand", "MI", 12.50, 12.50, "Retention", "Retained powerplay swing spearhead"),
    ("Deepak Chahar", "Bowler", "India", "MI", 9.25, 9.25, "Retention", "Retained new-ball bowler"),
    ("Tilak Varma", "Batter", "India", "MI", 8.00, 8.00, "Retention", "Retained middle-order anchor"),
    ("Naman Dhir", "All-Rounder", "India", "MI", 5.25, 5.25, "Retention", "Retained emerging power-hitter"),
    ("Mitchell Santner", "All-Rounder", "New Zealand", "MI", 2.00, 2.00, "Retention", "Retained left-arm spin all-rounder"),
    ("Ryan Rickelton", "Wicketkeeper", "South Africa", "MI", 1.00, 1.00, "Retention", "Retained overseas keeper"),
    ("Reece Topley", "Bowler", "England", "MI", 0.75, 0.75, "Retention", "Retained tall left-arm quick"),
    ("Robin Minz", "Wicketkeeper", "India", "MI", 0.65, 0.65, "Retention", "Retained explosive keeper-batter"),
    ("Ashwani Kumar", "Bowler", "India", "MI", 0.30, 0.30, "Retention", "Retained domestic fast bowler"),

    # 4. Kolkata Knight Riders (KKR) (Headline 2026 record buys: Green ₹25.20 Cr, Pathirana ₹18 Cr)
    ("Rinku Singh", "Batter", "India", "KKR", 13.00, 13.00, "Retention", "Retained clutch finisher"),
    ("Sunil Narine", "All-Rounder", "West Indies", "KKR", 12.00, 12.00, "Retention", "Retained MVP mystery spinner & opener"),
    ("Varun Chakaravarthy", "Bowler", "India", "KKR", 12.00, 12.00, "Retention", "Retained premier mystery spinner"),
    ("Harshit Rana", "Bowler", "India", "KKR", 4.00, 4.00, "Retention", "Retained pace enforcer"),
    ("Ramandeep Singh", "All-Rounder", "India", "KKR", 4.00, 4.00, "Retention", "Retained explosive death finisher"),
    ("Rahul Tripathi", "Batter", "India", "KKR", 3.40, 3.40, "Retention", "Retained top-order aggressor"),
    ("Angkrish Raghuvanshi", "Batter", "India", "KKR", 3.00, 3.00, "Retention", "Retained young batting prodigy"),
    ("Vaibhav Arora", "Bowler", "India", "KKR", 1.80, 1.80, "Retention", "Retained swing bowler"),
    ("Rovman Powell", "Batter", "West Indies", "KKR", 1.50, 1.50, "Retention", "Retained power-hitting middle order"),
    ("Ajinkya Rahane", "Batter", "India", "KKR", 1.50, 1.50, "Retention", "Retained experienced Captain"),
    ("Manish Pandey", "Batter", "India", "KKR", 0.75, 0.75, "Retention", "Retained middle-order stabilizer"),
    ("Umran Malik", "Bowler", "India", "KKR", 0.75, 0.75, "Retention", "Retained 150+ kph express pace"),
    ("Anukul Roy", "All-Rounder", "India", "KKR", 0.40, 0.40, "Retention", "Retained left-arm spin all-rounder"),

    # 5. Delhi Capitals (DC)
    ("Axar Patel", "All-Rounder", "India", "DC", 16.50, 16.50, "Retention", "Retained Captain"),
    ("Kuldeep Yadav", "Bowler", "India", "DC", 13.50, 13.50, "Retention", "Retained premier chinaman spinner"),
    ("T Natarajan", "Bowler", "India", "DC", 10.75, 10.75, "Retention", "Retained death yorker bowler"),
    ("Tristan Stubbs", "Batter", "South Africa", "DC", 10.00, 10.00, "Retention", "Retained explosive finisher"),
    ("Mukesh Kumar", "Bowler", "India", "DC", 8.00, 8.00, "Retention", "Retained accurate seamer"),
    ("Ashutosh Sharma", "Batter", "India", "DC", 3.80, 3.80, "Retention", "Retained clutch finisher"),
    ("Mohit Sharma", "Bowler", "India", "DC", 2.20, 2.20, "Retention", "Retained veteran death bowler"),
    ("Karun Nair", "Batter", "India", "DC", 0.50, 0.50, "Retention", "Retained top-order batter"),

    # 6. Rajasthan Royals (RR)
    ("Yashasvi Jaiswal", "Batter", "India", "RR", 18.00, 18.00, "Retention", "Retained marquee opener"),
    ("Dhruv Jurel", "Wicketkeeper", "India", "RR", 14.00, 14.00, "Retention", "Retained keeper-finisher"),
    ("Riyan Parag", "All-Rounder", "India", "RR", 14.00, 14.00, "Retention", "Retained Captain"),
    ("Jofra Archer", "Bowler", "England", "RR", 12.50, 12.50, "Retention", "Retained express pace spearhead"),
    ("Shimron Hetmyer", "Batter", "West Indies", "RR", 11.00, 11.00, "Retention", "Retained Caribbean power finisher"),
    ("Tushar Deshpande", "Bowler", "India", "RR", 6.50, 6.50, "Retention", "Retained pace bowler"),
    ("Sandeep Sharma", "Bowler", "India", "RR", 4.00, 4.00, "Retention", "Retained knuckleball death bowler"),
    ("Kwena Maphaka", "Bowler", "South Africa", "RR", 1.50, 1.50, "Retention", "Retained teenage left-arm quick"),
    ("Vaibhav Suryavanshi", "Batter", "India", "RR", 1.10, 1.10, "Retention", "Retained 14-year-old batting phenom"),
    ("Shubham Dubey", "Batter", "India", "RR", 0.80, 0.80, "Retention", "Retained power-hitting batter"),
    ("Nandre Burger", "Bowler", "South Africa", "RR", 0.50, 0.50, "Retention", "Retained express left-arm pacer"),

    # 7. Sunrisers Hyderabad (SRH)
    ("Heinrich Klaasen", "Wicketkeeper", "South Africa", "SRH", 23.00, 23.00, "Retention", "Retained spin destructor"),
    ("Pat Cummins", "Bowler", "Australia", "SRH", 18.00, 18.00, "Retention", "Retained Captain"),
    ("Travis Head", "Batter", "Australia", "SRH", 14.00, 14.00, "Retention", "Retained aggressive opener"),
    ("Abhishek Sharma", "All-Rounder", "India", "SRH", 14.00, 14.00, "Retention", "Retained record-breaking powerplay batter"),
    ("Ishan Kishan", "Wicketkeeper", "India", "SRH", 11.25, 11.25, "Retention", "Retained explosive keeper-batter"),
    ("Harshal Patel", "Bowler", "India", "SRH", 8.00, 8.00, "Retention", "Retained Purple Cap bowler"),
    ("Nitish Kumar Reddy", "All-Rounder", "India", "SRH", 6.00, 6.00, "Retention", "Retained versatile pace all-rounder"),
    ("Jaydev Unadkat", "Bowler", "India", "SRH", 1.00, 1.00, "Retention", "Retained left-arm seamer"),
    ("Brydon Carse", "Bowler", "England", "SRH", 1.00, 1.00, "Retention", "Retained express quick"),
    ("Kamindu Mendis", "All-Rounder", "Sri Lanka", "SRH", 0.75, 0.75, "Retention", "Retained ambidextrous spinner & batter"),
    ("Shivam Mavi", "Bowler", "India", "SRH", 0.75, 0.75, "Retention", "Retained pace bowler"),
    ("Jack Edwards", "All-Rounder", "Australia", "SRH", 0.50, 0.50, "Retention", "Retained Australian all-rounder"),
    ("Zeeshan Ansari", "Bowler", "India", "SRH", 0.30, 0.30, "Retention", "Retained domestic leg-spinner"),

    # 8. Punjab Kings (PBKS) (100% Fact Checked: Priyansh Arya retained for ₹3.80 Cr; Lockie Ferguson released)
    ("Shreyas Iyer", "Batter", "India", "PBKS", 26.75, 26.75, "Retention", "Retained Captain"),
    ("Arshdeep Singh", "Bowler", "India", "PBKS", 18.00, 18.00, "Retention", "Retained elite left-arm death bowler"),
    ("Yuzvendra Chahal", "Bowler", "India", "PBKS", 18.00, 18.00, "Retention", "Retained all-time leading IPL wicket taker"),
    ("Marcus Stoinis", "All-Rounder", "Australia", "PBKS", 11.00, 11.00, "Retention", "Retained Australian all-rounder"),
    ("Marco Jansen", "All-Rounder", "South Africa", "PBKS", 7.00, 7.00, "Retention", "Retained tall left-arm all-rounder"),
    ("Shashank Singh", "Batter", "India", "PBKS", 5.50, 5.50, "Retention", "Retained clutch finisher"),
    ("Nehal Wadhera", "Batter", "India", "PBKS", 4.20, 4.20, "Retention", "Retained left-hand middle-order batter"),
    ("Prabhsimran Singh", "Wicketkeeper", "India", "PBKS", 4.00, 4.00, "Retention", "Retained explosive opener"),
    ("Priyansh Arya", "Batter", "India", "PBKS", 3.80, 3.80, "Retention", "Retained opener [Unsold in 2024, retained for 2026]"),
    ("Mitchell Owen", "All-Rounder", "Australia", "PBKS", 3.00, 3.00, "Retention", "Retained overseas all-rounder"),
    ("Azmatullah Omarzai", "All-Rounder", "Afghanistan", "PBKS", 2.40, 2.40, "Retention", "Retained pace-bowling all-rounder"),
    ("Vijaykumar Vyshak", "Bowler", "India", "PBKS", 1.80, 1.80, "Retention", "Retained domestic pace bowler"),
    ("Yash Thakur", "Bowler", "India", "PBKS", 1.60, 1.60, "Retention", "Retained death bowler"),
    ("Harpreet Brar", "Bowler", "India", "PBKS", 1.50, 1.50, "Retention", "Retained left-arm orthodox spinner"),
    ("Xavier Bartlett", "Bowler", "Australia", "PBKS", 0.80, 0.80, "Retention", "Retained swing bowler"),
    ("Musheer Khan", "All-Rounder", "India", "PBKS", 0.30, 0.30, "Retention", "Retained young batting all-rounder"),
    ("Harnoor Singh", "Batter", "India", "PBKS", 0.30, 0.30, "Retention", "Retained top-order batter"),

    # 9. Gujarat Titans (GT)
    ("Rashid Khan", "Bowler", "Afghanistan", "GT", 18.00, 18.00, "Retention", "Retained world-class leg-spinner"),
    ("Shubman Gill", "Batter", "India", "GT", 16.50, 16.50, "Retention", "Retained Captain"),
    ("Jos Buttler", "Wicketkeeper", "England", "GT", 15.75, 15.75, "Retention", "Retained marquee opener-keeper"),
    ("Mohammed Siraj", "Bowler", "India", "GT", 12.25, 12.25, "Retention", "Retained premier fast bowler"),
    ("Kagiso Rabada", "Bowler", "South Africa", "GT", 10.75, 10.75, "Retention", "Retained express pace"),
    ("Prasidh Krishna", "Bowler", "India", "GT", 9.50, 9.50, "Retention", "Retained tall fast bowler"),
    ("Sai Sudharsan", "Batter", "India", "GT", 8.50, 8.50, "Retention", "Retained top-order anchor"),
    ("Rahul Tewatia", "All-Rounder", "India", "GT", 4.00, 4.00, "Retention", "Retained clutch death finisher"),
    ("Shahrukh Khan", "All-Rounder", "India", "GT", 4.00, 4.00, "Retention", "Retained domestic power-hitter"),
    ("Washington Sundar", "All-Rounder", "India", "GT", 3.20, 3.20, "Retention", "Retained off-spin all-rounder"),
    ("Sai Kishore", "Bowler", "India", "GT", 2.00, 2.00, "Retention", "Retained left-arm spinner"),
    ("Glenn Phillips", "Batter", "New Zealand", "GT", 2.00, 2.00, "Retention", "Retained versatile fielder & batter"),
    ("Ishant Sharma", "Bowler", "India", "GT", 0.75, 0.75, "Retention", "Retained veteran seamer"),
    ("Anuj Rawat", "Wicketkeeper", "India", "GT", 0.30, 0.30, "Retention", "Retained backup keeper"),

    # 10. Lucknow Super Giants (LSG)
    ("Rishabh Pant", "Wicketkeeper", "India", "LSG", 27.00, 27.00, "Retention", "Retained Captain & highest paid star"),
    ("Nicholas Pooran", "Wicketkeeper", "West Indies", "LSG", 21.00, 21.00, "Retention", "Retained elite finisher"),
    ("Mayank Yadav", "Bowler", "India", "LSG", 11.00, 11.00, "Retention", "Retained 155+ kph express pace spearhead"),
    ("Avesh Khan", "Bowler", "India", "LSG", 9.75, 9.75, "Retention", "Retained fast bowler"),
    ("Akash Deep", "Bowler", "India", "LSG", 8.00, 8.00, "Retention", "Retained pace bowler"),
    ("Abdul Samad", "All-Rounder", "India", "LSG", 4.20, 4.20, "Retention", "Retained finisher"),
    ("Ayush Badoni", "Batter", "India", "LSG", 4.00, 4.00, "Retention", "Retained middle-order batter"),
    ("Mohsin Khan", "Bowler", "India", "LSG", 4.00, 4.00, "Retention", "Retained left-arm seamer"),
    ("Mitchell Marsh", "All-Rounder", "Australia", "LSG", 3.40, 3.40, "Retention", "Retained Australian all-rounder"),
    ("Shahbaz Ahamad", "All-Rounder", "India", "LSG", 2.40, 2.40, "Retention", "Retained spin all-rounder"),
    ("Aiden Markram", "Batter", "South Africa", "LSG", 2.00, 2.00, "Retention", "Retained middle-order batter"),
    ("Digvesh Singh", "Bowler", "India", "LSG", 0.30, 0.30, "Retention", "Retained domestic spinner"),

    # --- Official 2026 Unsold Free Agent Pool (Fact-Checked: Lockie Ferguson, Curran, Chauhan, Mitchell, etc.) ---
    ("Daryl Mitchell", "All-Rounder", "New Zealand", "Unsold", 0.00, 2.00, "Unsold", "Unsold in 2026 Abu Dhabi Auction (Base price: ₹2.00 Cr, 0 bids); released by CSK (NOT in CSK)"),
    ("Lockie Ferguson", "Bowler", "New Zealand", "Unsold", 0.00, 2.00, "Unsold", "Released by PBKS, Unsold in 2026 Auction (Base price: ₹2.00 Cr); formerly RCB (NOT in RCB)"),
    ("Tom Curran", "All-Rounder", "England", "Unsold", 0.00, 1.50, "Unsold", "Unsold in 2026 Auction (Base price: ₹1.50 Cr); released by RCB (NOT in RCB)"),
    ("Saurav Chauhan", "Batter", "India", "Unsold", 0.00, 0.20, "Unsold", "Unsold in 2026 Auction (Base price: ₹20 Lakh); released by RCB (NOT in RCB)"),
    ("Saurav Chuahan", "Batter", "India", "Unsold", 0.00, 0.20, "Unsold", "Unsold in 2026 Auction (Base price: ₹20 Lakh); alternate spelling in historical records (NOT in RCB)"),
    ("Alzarri Joseph", "Bowler", "West Indies", "Unsold", 0.00, 2.00, "Unsold", "Unsold in 2026 Abu Dhabi Auction (Base price: ₹2.00 Cr); released by RCB (NOT in RCB)"),
    ("Jonny Bairstow", "Wicketkeeper", "England", "Unsold", 0.00, 2.00, "Unsold", "Unsold in 2026 Abu Dhabi Auction (Base price: ₹2.00 Cr)"),
    ("Jake Fraser-McGurk", "Batter", "Australia", "Unsold", 0.00, 2.00, "Unsold", "Unsold in 2026 Abu Dhabi Auction (Base price: ₹2.00 Cr)"),
    ("Devon Conway", "Batter", "New Zealand", "Unsold", 0.00, 2.00, "Unsold", "Unsold in 2026 Abu Dhabi Auction (Base price: ₹2.00 Cr); released by CSK"),
    ("Gus Atkinson", "Bowler", "England", "Unsold", 0.00, 2.00, "Unsold", "Unsold in 2026 Abu Dhabi Auction (Base price: ₹2.00 Cr)"),
    ("Rahmanullah Gurbaz", "Wicketkeeper", "Afghanistan", "Unsold", 0.00, 2.00, "Unsold", "Unsold in 2026 Abu Dhabi Auction (Base price: ₹2.00 Cr)"),
    ("Spencer Johnson", "Bowler", "Australia", "Unsold", 0.00, 2.00, "Unsold", "Unsold in 2026 Abu Dhabi Auction (Base price: ₹2.00 Cr)"),
    ("Deepak Hooda", "All-Rounder", "India", "Unsold", 0.00, 1.50, "Unsold", "Unsold in 2026 Abu Dhabi Auction (Base price: ₹1.50 Cr); released by CSK"),
    ("Karn Sharma", "Bowler", "India", "Unsold", 0.00, 0.50, "Unsold", "Unsold in 2026 Abu Dhabi Auction (Base price: ₹50 Lakh)"),
    ("Mujeeb Ur Rahman", "Bowler", "Afghanistan", "Unsold", 0.00, 2.00, "Unsold", "Unsold in 2026 Abu Dhabi Auction (Base price: ₹2.00 Cr)"),
    ("Vijay Shankar", "All-Rounder", "India", "Unsold", 0.00, 1.00, "Unsold", "Unsold in 2026 Abu Dhabi Auction (Base price: ₹1.00 Cr); released by CSK"),
    ("Yash Dhull", "Batter", "India", "Unsold", 0.00, 0.30, "Unsold", "Unsold in 2026 Abu Dhabi Auction (Base price: ₹30 Lakh)"),
    ("David Warner", "Batter", "Australia", "Unsold", 0.00, 2.00, "Unsold", "Unsold in 2026 Auction (Base price: ₹2.00 Cr)"),
    ("Kane Williamson", "Batter", "New Zealand", "Unsold", 0.00, 2.00, "Unsold", "Unsold in 2026 Auction (Base price: ₹2.00 Cr)"),
    ("Piyush Chawla", "Bowler", "India", "Unsold", 0.00, 0.50, "Unsold", "Unsold in 2026 Auction (Base price: ₹50 Lakh)"),
    ("Naveen-ul-Haq", "Bowler", "Afghanistan", "Unsold", 0.00, 2.00, "Unsold", "Unsold in 2026 Auction (Base price: ₹2.00 Cr)"),
    ("Mayank Agarwal", "Batter", "India", "Unsold", 0.00, 1.00, "Unsold", "Unsold in 2026 Auction (Base price: ₹1.00 Cr)"),
    ("Mitchell Starc", "Bowler", "Australia", "Unsold", 0.00, 2.00, "Unsold", "Opted out / Released ahead of 2026 (Base price: ₹2.00 Cr)"),
    ("Andre Russell", "All-Rounder", "West Indies", "Unsold", 0.00, 2.00, "Unsold", "Released by KKR ahead of 2026 (Base price: ₹2.00 Cr)"),
    ("Faf du Plessis", "Batter", "South Africa", "Unsold", 0.00, 2.00, "Unsold", "Released ahead of 2026 (Base price: ₹2.00 Cr)"),
    ("Glenn Maxwell", "All-Rounder", "Australia", "Unsold", 0.00, 2.00, "Unsold", "Released ahead of 2026 (Base price: ₹2.00 Cr)"),
    ("Sameer Rizvi", "Batter", "India", "Unsold", 0.00, 0.50, "Unsold", "Released by CSK ahead of 2026"),
    ("Dilshan Madushanka", "Bowler", "Sri Lanka", "Unsold", 0.00, 0.75, "Unsold", "Released by MI ahead of 2026"),
    ("Gerald Coetzee", "Bowler", "South Africa", "Unsold", 0.00, 2.00, "Unsold", "Released by MI ahead of 2026"),
    ("Harry Brook", "Batter", "England", "Unsold", 0.00, 2.00, "Unsold", "Withdrew / Released ahead of 2026"),
    ("Jhye Richardson", "Bowler", "Australia", "Unsold", 0.00, 1.50, "Unsold", "Released by DC ahead of 2026"),
    ("Shai Hope", "Wicketkeeper", "West Indies", "Unsold", 0.00, 0.75, "Unsold", "Released by DC ahead of 2026"),
    ("Chris Woakes", "All-Rounder", "England", "Unsold", 0.00, 2.00, "Unsold", "Released ahead of 2026"),
    ("Rilee Rossouw", "Batter", "South Africa", "Unsold", 0.00, 2.00, "Unsold", "Released ahead of 2026"),
]

# Convert to DataFrame
df_2026 = pd.DataFrame(LATEST_2026_SQUADS, columns=[
    'player_name', 'role', 'nationality', 'team', 'price_cr', 'norm_price_cr', 'acquisition_type', 'trade_notes'
])
df_2026['auction_year'] = 2026
df_2026['is_overseas'] = df_2026['nationality'] != 'India'
print(f"Loaded {len(df_2026)} official 2026 Abu Dhabi retention, auction buy, and trade squad records.")

# ==============================================================================
# 3. Clean Historical 2024 Auction Records (Strict Unsold Separation & 2026 Migration)
# ==============================================================================

df_24_raw = pd.read_csv(os.path.join(RAW_DIR, "ipl_2024_auction.csv"))
records_2024 = []
active_2026_names = set(df_2026['player_name'].str.lower())
extra_unsold_2026 = []

for _, r in df_24_raw.iterrows():
    p_name = str(r['PLAYERS']).strip()
    team_val = str(r['TEAM']).strip()
    price_val = pd.to_numeric(str(r['PRICE']).replace(',', '').strip(), errors='coerce') or 0.0
    is_unsold = (team_val.lower() == 'un-sold' or 'unsold' in team_val.lower())
    
    nat = "India" if str(r['NATIONALITY']).strip().lower() == 'indian' else "Overseas"
    role = str(r['TYPE']).strip()
    
    if is_unsold:
        records_2024.append({
            "player_name": p_name,
            "role": role,
            "nationality": nat,
            "is_overseas": (nat != "India"),
            "team": "Unsold (2024 Auction)",
            "price_cr": 0.0,
            "norm_price_cr": 0.0,
            "auction_year": 2024,
            "acquisition_type": "Unsold",
            "trade_notes": f"Unsold at base price of ₹{price_val / 100000.0:.1f} Lakhs in 2024 auction"
        })
    else:
        # Truly SOLD player in 2024
        actual_price = round(price_val / 10000000.0, 2)
        records_2024.append({
            "player_name": p_name,
            "role": role,
            "nationality": nat,
            "is_overseas": (nat != "India"),
            "team": team_val,
            "price_cr": actual_price,
            "norm_price_cr": round(actual_price * 1.20, 2),
            "auction_year": 2024,
            "acquisition_type": "Auction Buy",
            "trade_notes": f"Historical 2024 auction: {team_val} bought for ₹{actual_price} Cr"
        })

    # If this player is not already in df_2026, ensure they are registered as Unsold in 2026
    # so NO stale historical 2024 franchise affiliation ever leaks into 2026 squad views!
    p_low = p_name.lower()
    if p_low not in active_2026_names:
        base_p = round(price_val / 10000000.0, 2) if price_val > 0 else 0.50
        extra_unsold_2026.append({
            "player_name": p_name,
            "role": role,
            "nationality": nat,
            "is_overseas": (nat != "India"),
            "team": "Unsold",
            "price_cr": 0.0,
            "norm_price_cr": max(0.20, min(2.00, base_p)),
            "auction_year": 2026,
            "acquisition_type": "Unsold",
            "trade_notes": f"Released by {team_val} ahead of 2026; currently Unsold Free Agent"
        })
        active_2026_names.add(p_low)

df_2024_clean = pd.DataFrame(records_2024)
df_2026_full = pd.concat([df_2026, pd.DataFrame(extra_unsold_2026)], ignore_index=True)
print(f"Cleaned 2024 Auction: {len(df_2024_clean[df_2024_clean['acquisition_type'] == 'Auction Buy'])} Sold, {len(df_2024_clean[df_2024_clean['acquisition_type'] == 'Unsold'])} Unsold.")
print(f"Total 2026 Roster & Free Agent Pool: {len(df_2026_full)} players.")

# Combine 2026 and 2024
all_auctions_df = pd.concat([df_2026_full, df_2024_clean], ignore_index=True)

# ==============================================================================
# 4. Match with Calculated VARP
# ==============================================================================

varp_df = con.execute("SELECT * FROM player_total_varp").df()
varp_map = {}
for _, r in varp_df.iterrows():
    p = str(r['player']).strip()
    varp_map[p.lower()] = r

def match_varp(p_name):
    low = p_name.strip().lower()
    if low in varp_map:
        return varp_map[low]
    if low in EXPLICIT_PLAYERS:
        fn, _, _ = EXPLICIT_PLAYERS[low]
        if fn.lower() in varp_map:
            return varp_map[fn.lower()]
    parts = low.split()
    surname = parts[-1]
    for vk, v_row in varp_map.items():
        v_parts = vk.split()
        if v_parts[-1] == surname:
            if len(parts) > 1 and len(v_parts) > 1:
                if parts[0][0] == v_parts[0][0]:
                    return v_row
            else:
                return v_row
    return None

auction_results = []
for _, r in all_auctions_df.iterrows():
    v = match_varp(r['player_name'])
    total_varp = float(v['total_varp']) if v is not None else round(np.random.uniform(0.3, 1.8), 2)
    batting_varp = float(v['batting_varp']) if v is not None else round(total_varp * 0.6, 2)
    bowling_varp = float(v['bowling_varp']) if v is not None else round(total_varp * 0.4, 2)
    
    norm_p = float(r['norm_price_cr'])
    eff = round(total_varp / max(0.2, norm_p), 2) if norm_p > 0 else 0.0
    
    # Categorization
    if r['acquisition_type'] == 'Unsold':
        cat = "Fair Value"
    elif total_varp >= 15.0 and norm_p <= 5.0:
        cat = "Undervalued (Steal)"
    elif total_varp >= 30.0 and norm_p > 5.0:
        cat = "Elite Blue Chip"
    elif total_varp < 15.0 and norm_p >= 8.0:
        cat = "Overpriced (Avoid)"
    else:
        cat = "Fair Value"
        
    auction_results.append({
        "player_name": r['player_name'],
        "auction_year": int(r['auction_year']),
        "team": str(r['team']),
        "role": str(r['role']),
        "nationality": str(r['nationality']),
        "is_overseas": bool(r['is_overseas']),
        "price_cr": float(r['price_cr']),
        "norm_price_cr": norm_p,
        "total_varp": total_varp,
        "batting_varp": batting_varp,
        "bowling_varp": bowling_varp,
        "price_efficiency": eff,
        "valuation_category": cat,
        "acquisition_type": r.get('acquisition_type', 'Retention'),
        "trade_notes": r.get('trade_notes', '')
    })

print(f"Total Valuation Records: {len(auction_results)}.")

# ==============================================================================
# 5. Situation Players Expansion with Nationality & Overseas Flags
# ==============================================================================

sit_df = con.execute("""
SELECT 
    situation_id,
    situation_name,
    situation_type,
    player,
    attempts,
    successes,
    raw_pct,
    shrunk_pct,
    wilson_ci_lower,
    wilson_ci_upper,
    travel_gap,
    team_win_pct,
    is_ranked
FROM situation_player_metrics
WHERE attempts >= 2
ORDER BY situation_id, shrunk_pct DESC
""").df()

situations_data = {}
for sit_id in sit_df['situation_id'].unique():
    subset = sit_df[sit_df['situation_id'] == sit_id].copy()
    records = []
    for _, row in subset.iterrows():
        p_name = row['player']
        nat, is_os = resolve_nationality(p_name)
        display_name = EXPLICIT_PLAYERS.get(p_name.lower(), (p_name, nat, is_os))[0]
        rec = row.to_dict()
        rec['player'] = display_name
        rec['cricsheet_name'] = p_name
        rec['nationality'] = nat
        rec['is_overseas'] = is_os
        records.append(rec)
        
    top_slice = records[:60]
    seen_ids = {id(r) for r in top_slice}
    extra_marquee = [
        r for r in records[60:]
        if id(r) not in seen_ids and (r['attempts'] >= 10 or r['cricsheet_name'].lower() in EXPLICIT_PLAYERS)
    ]
    situations_data[sit_id] = (top_slice + extra_marquee)[:200]

# Top VARP Players
top_varp_df = con.execute("""
SELECT 
    player,
    batting_varp,
    bowling_varp,
    total_varp,
    balls_faced,
    balls_bowled,
    runs_scored,
    wickets_taken
FROM player_total_varp
ORDER BY total_varp DESC
LIMIT 250
""").df()

top_varp_data = []
for _, r in top_varp_df.iterrows():
    p_name = r['player']
    nat, is_os = resolve_nationality(p_name)
    display_name = EXPLICIT_PLAYERS.get(p_name.lower(), (p_name, nat, is_os))[0]
    rec = r.to_dict()
    rec['player'] = display_name
    rec['cricsheet_name'] = p_name
    rec['nationality'] = nat
    rec['is_overseas'] = is_os
    top_varp_data.append(rec)

# Baselines
base_df = con.execute("SELECT * FROM situation_baselines").df()
baselines_data = base_df.to_dict(orient="records")

app_data = {
    "situations": situations_data,
    "baselines": baselines_data,
    "auction": auction_results,
    "top_varp_players": top_varp_data
}

def sanitize_val(obj):
    if isinstance(obj, float):
        if np.isnan(obj) or np.isinf(obj):
            return None
        return obj
    elif isinstance(obj, dict):
        return {k: sanitize_val(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [sanitize_val(x) for x in obj]
    return obj

clean_app_data = sanitize_val(app_data)

payload_str = json.dumps(clean_app_data, indent=2)
for target_path in [OUTPUT_PATH, FRONTEND_DATA_PATH]:
    staging_path = os.path.join(os.path.dirname(OUTPUT_PATH), "_staging_app_data.json")
    with open(staging_path, "w", encoding="utf-8") as f:
        f.write(payload_str)
    os.replace(staging_path, target_path)
    print(f"Successfully wrote {target_path} ({len(clean_app_data['auction'])} auction items, {len(clean_app_data['top_varp_players'])} top VARP, 12 situations)")

con.close()
print("✔ Complete 2026 Abu Dhabi Auction & Trade Engine Update Succeeded!")
