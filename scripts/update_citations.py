#!/usr/bin/env python3
"""Refresh citations.json from Google Scholar.

Runs in CI (see .github/workflows/update-citations.yml) and locally.
Pure standard library — no pip install — so it is fast and has few failure
points. Two acquisition paths:

  1. Direct scrape of the public Scholar profile (free, no key). This is the
     default and works from residential IPs and often from CI.
  2. SerpApi Google Scholar Author API (reliable from CI) — used automatically
     when the ``SERPAPI_API_KEY`` environment variable / GitHub secret is set,
     and as a fallback if the direct scrape is blocked.

The script NEVER overwrites citations.json with empty/blocked data: if it
cannot read a sane citation total it exits non-zero and leaves the file alone,
so the site keeps showing the last good numbers.
"""
from __future__ import annotations

import html
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

SCHOLAR_ID = "CP9EmAwAAAAJ"
PROFILE_URL = f"https://scholar.google.com/citations?user={SCHOLAR_ID}&hl=en"
OUT = Path(__file__).resolve().parent.parent / "citations.json"

# Map a lowercased substring of the Scholar title -> our paper id in data.js.
# Keep these in sync with data.js `papers[].id`.
TITLE_TO_ID = {
    "motile living biobots": "anthrobots-2024",
    "meta-analysis of bioelectric": "bioelec",
    "morphological, behavioral, and transcriptomic life cycle": "anthrobots-2025",
    "slow-aging mice": "geroscience",
    "sleep recall bias": "sleep",
    "prefixes in old english": "germanic",
    "linear analysis mixed model phenotyper": "lamp",
}

UAS = [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/125.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/123.0 Safari/537.36",
]


def _strip(s: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", s)).strip()


def _match_id(title: str) -> str | None:
    t = title.lower()
    for needle, pid in TITLE_TO_ID.items():
        if needle in t:
            return pid
    return None


def scrape_scholar() -> dict | None:
    """Best-effort direct scrape of the public profile page."""
    last = ""
    for i in range(3):
        ua = UAS[i % len(UAS)]
        req = urllib.request.Request(
            PROFILE_URL + "&pagesize=100",
            headers={"User-Agent": ua, "Accept-Language": "en-US,en;q=0.9"},
        )
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                last = resp.read().decode("utf-8", "ignore")
        except Exception as exc:  # noqa: BLE001
            print(f"  scrape attempt {i + 1} failed: {exc}", file=sys.stderr)
            time.sleep(2 + i)
            continue
        if "gsc_rsb_std" not in last or "/sorry/" in last or "unusual traffic" in last:
            print(f"  scrape attempt {i + 1}: blocked/unexpected page", file=sys.stderr)
            time.sleep(3 + i * 2)
            continue
        std = re.findall(r'gsc_rsb_std"?>([\d,]+)<', last)
        if len(std) < 6:
            time.sleep(2)
            continue
        nums = [int(x.replace(",", "")) for x in std[:6]]
        total, h_index, i10 = nums[0], nums[2], nums[4]

        titles = re.findall(r'class="gsc_a_at"[^>]*>(.*?)</a>', last, re.S)
        cites = re.findall(r'class="gsc_a_ac[^"]*"[^>]*>(.*?)</a>', last, re.S)
        per: dict[str, int] = {}
        for idx, raw in enumerate(titles):
            pid = _match_id(_strip(raw))
            if not pid:
                continue
            c = _strip(cites[idx]) if idx < len(cites) else ""
            per[pid] = int(c) if c.isdigit() else 0
        return {"total": total, "hIndex": h_index, "i10Index": i10, "perPaper": per}
    return None


def serpapi_scholar(key: str) -> dict | None:
    url = "https://serpapi.com/search.json?" + urllib.parse.urlencode(
        {"engine": "google_scholar_author", "author_id": SCHOLAR_ID, "api_key": key, "num": 100}
    )
    try:
        with urllib.request.urlopen(url, timeout=40) as resp:
            data = json.load(resp)
    except Exception as exc:  # noqa: BLE001
        print(f"  serpapi failed: {exc}", file=sys.stderr)
        return None
    cited = (data.get("cited_by") or {}).get("table") or []
    flat: dict[str, int] = {}
    for row in cited:
        flat.update({k: v.get("all") for k, v in row.items() if isinstance(v, dict)})
    if "citations" not in flat:
        return None
    per: dict[str, int] = {}
    for art in data.get("articles", []) or []:
        pid = _match_id(art.get("title", ""))
        if pid:
            per[pid] = int(art.get("cited_by", {}).get("value", 0) or 0)
    return {
        "total": int(flat.get("citations", 0)),
        "hIndex": int(flat.get("h_index", 0)),
        "i10Index": int(flat.get("i10_index", 0)),
        "perPaper": per,
    }


def main() -> int:
    key = os.environ.get("SERPAPI_API_KEY", "").strip()
    metrics = None
    if key:
        print("Trying SerpApi (key present)…")
        metrics = serpapi_scholar(key)
    if not metrics:
        print("Scraping Google Scholar directly…")
        metrics = scrape_scholar()
    if not metrics and not key:
        # last resort: nothing
        pass

    if not metrics or not metrics.get("total"):
        print("ERROR: could not obtain a valid citation total; leaving citations.json unchanged.",
              file=sys.stderr)
        return 1

    # merge per-paper onto whatever was there so we never lose ids
    existing = {}
    if OUT.exists():
        try:
            existing = json.loads(OUT.read_text())
        except Exception:  # noqa: BLE001
            existing = {}
    per = dict(existing.get("perPaper", {}))
    per.update(metrics.get("perPaper", {}))

    # Only advance the "updated" date when a numeric metric actually changed,
    # so an unchanged run leaves citations.json byte-identical and the workflow's
    # "commit only on change" guard skips a pointless weekly commit.
    fields = ("total", "hIndex", "i10Index")
    changed = (
        any(existing.get(k) != metrics[k] for k in fields)
        or existing.get("perPaper", {}) != per
    )
    updated = date.today().isoformat() if (changed or not existing) else existing.get("updated")

    out = {
        "source": "Google Scholar",
        "profile": PROFILE_URL,
        "updated": updated,
        "total": metrics["total"],
        "hIndex": metrics["hIndex"],
        "i10Index": metrics["i10Index"],
        "perPaper": per,
    }
    OUT.write_text(json.dumps(out, indent=2) + "\n")
    print(f"Wrote {OUT.name}: {out['total']} citations, h={out['hIndex']}, "
          f"i10={out['i10Index']}, {len(per)} papers"
          + ("" if changed or not existing else " (numbers unchanged; date preserved)") + ".")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
