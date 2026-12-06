#!/usr/bin/env python3
"""Rebuild azr-feed.xml (the American Zoning Report RSS feed) from azr-editions.js.

Run from the site root after adding an edition:  python3 scripts/azr_feed.py
Each feed item is one edition; its description is that edition's ready-to-post
LinkedIn text (the "linkedin" field), so Zapier, Buffer or Make can post it as is.
"""
import json
import pathlib
import re
import sys
from datetime import datetime
from email.utils import format_datetime
from xml.sax.saxutils import escape
from zoneinfo import ZoneInfo

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = "https://www.thezoneco.com/american-zoning-report.html"
MAX_ITEMS = 30

src = (ROOT / "azr-editions.js").read_text(encoding="utf-8")
start, end = src.index("["), src.rindex("]")
body = re.sub(r"/\*.*?\*/", "", src[start:end + 1], flags=re.S)  # drop the marker comment
body = re.sub(r",\s*\]$", "]", body.strip())                      # allow a trailing comma
editions = sorted(json.loads(body), key=lambda e: e["date"], reverse=True)[:MAX_ITEMS]

def pub_date(d):
    # Editions publish at 7:00 a.m. Eastern.
    return format_datetime(datetime.strptime(d, "%Y-%m-%d").replace(hour=7, tzinfo=ZoneInfo("America/New_York")))

def default_post(e):
    lines = [f"The American Zoning Report | {datetime.strptime(e['date'], '%Y-%m-%d'):%A, %B %-d, %Y}", "", e.get("headline", "")]
    lines += [f"▪ {i['place']}: {i['title']}" for i in e.get("items", [])[:5]]
    lines += ["", f"Read the full report: {PAGE}"]
    return "\n".join(lines)

items = []
for e in editions:
    link = f"{PAGE}#e-{e['date']}"
    post = e.get("linkedin") or default_post(e)
    items.append(
        "    <item>\n"
        f"      <title>{escape(e.get('headline', 'The American Zoning Report'))}</title>\n"
        f"      <link>{escape(link)}</link>\n"
        f"      <guid isPermaLink=\"false\">azr-{escape(e['date'])}</guid>\n"
        f"      <pubDate>{pub_date(e['date'])}</pubDate>\n"
        f"      <description>{escape(post)}</description>\n"
        "    </item>"
    )

latest = pub_date(editions[0]["date"]) if editions else format_datetime(datetime.now(ZoneInfo("America/New_York")))
xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>The American Zoning Report</title>
    <link>{PAGE}</link>
    <atom:link href="https://www.thezoneco.com/azr-feed.xml" rel="self" type="application/rss+xml"/>
    <description>A daily briefing from ZoneCo on zoning code rewrites, adoptions, hearings and state and federal zoning reform across the United States.</description>
    <language>en-us</language>
    <lastBuildDate>{latest}</lastBuildDate>
{chr(10).join(items)}
  </channel>
</rss>
"""
(ROOT / "azr-feed.xml").write_text(xml, encoding="utf-8")
print(f"azr-feed.xml: {len(items)} item(s)", file=sys.stderr)
