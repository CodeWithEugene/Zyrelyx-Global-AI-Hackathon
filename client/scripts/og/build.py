"""Render one 1200x630 social card per page into client/public/og/ (run after changing a page title).

Run from the repo root with Google Chrome installed:  python3 -I client/scripts/og/build.py
Base.astro picks /og/<name>.png for each page, where <name> is the path with "/" replaced by "--" ("home" for /).
"""
import subprocess
from pathlib import Path
from urllib.parse import urlencode

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "public" / "og"
OUT.mkdir(exist_ok=True)
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

PAGES = [  # name, eyebrow, title, highlighted word
    ("home", "Before you pay", "Someone wants your money? Take a second look.", "second"),
    ("how-it-works", "How it works", "From a suspicious message to your next step", "next step"),
    ("developers", "For developers and AI agents", "Give your agent a second look", "second"),
    ("faq", "FAQ", "Straight answers about SecondLook", "answers"),
    ("privacy", "Privacy", "Your messages, handled carefully", "handled"),
    ("terms", "Terms", "Plain terms for a free prototype", "Plain"),
    ("app", "Check a message", "Is it real? Is it right? What now?", "real?"),
    ("404", "404", "Nothing to see here", "here"),
]
for name, eb, title, hl in PAGES:
    url = f"{(HERE / 'og.html').as_uri()}?{urlencode({'t': title, 'e': eb, 'h': hl})}"
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
                    "--force-device-scale-factor=1", "--window-size=1200,630", "--virtual-time-budget=2000",
                    f"--screenshot={OUT / (name + '.png')}", url], check=True, capture_output=True)
    print(name)
