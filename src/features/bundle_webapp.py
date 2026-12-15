import json
import os

with open("d:/crick/outputs/app_data.json", "r") as f:
    app_data = json.load(f)

json_str = json.dumps(app_data)

# Read index.html
with open("d:/crick/index.html", "r", encoding="utf-8") as f:
    html = f.read()

# Replace or inject window.EMPIRICAL_DATA
injection = f"""
  <script>
    window.EMPIRICAL_DATA = {json_str};
  </script>
"""

# Place it right before </head>
if "window.EMPIRICAL_DATA" not in html:
    html = html.replace("</head>", f"{injection}\n</head>")

with open("d:/crick/index.html", "w", encoding="utf-8") as f:
    f.write(html)

print("Injected EMPIRICAL_DATA into d:/crick/index.html!")
