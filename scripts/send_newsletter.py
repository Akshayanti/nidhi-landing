#!/usr/bin/env python3
"""
Send blog-post newsletters to the Apps Script newsletter endpoint.

Reads the built RSS feed (dist/rss.xml), finds items that haven't been sent
yet (tracked in .last-sent-guid.txt), extracts the full post body from the
matching dist/<slug>/index.html file, renders the Jinja2 email templates in
emails/, and POSTs an HMAC-signed payload to the Apps Script web app for
each new post.

Design notes:
  - GUIDs are stored one-per-line in .last-sent-guid.txt. We APPEND on
    success. If the workflow crashes mid-loop, only unsent posts will be
    retried next run.
  - The Apps Script de-duplicates internally on GUID too, so accidental
    double-runs are safe.
  - Fails closed: if NEWSLETTER_ENDPOINT or NEWSLETTER_HMAC_SECRET is unset,
    the script logs and exits 0 (treated as "no-op in setups that haven't
    wired up newsletter sending yet"). The workflow can thus run on every
    deploy without breaking deployments for the pre-setup state.

Env:
  NEWSLETTER_ENDPOINT        Apps Script web app /exec URL. Required.
  NEWSLETTER_HMAC_SECRET     64 hex chars, must match Apps Script
                             HMAC_SECRET script property. Required.
  SITE_URL                   Default https://nidhi.today. Used to make
                             relative hrefs/images absolute in email HTML,
                             and, when NEWSLETTER_FETCH_LIVE=1, as the
                             base URL to fetch /rss.xml and per-post HTML
                             from.
  NEWSLETTER_FETCH_LIVE      If set to "1", read the RSS feed and each
                             post's HTML from SITE_URL over HTTPS instead
                             of from DIST_DIR on disk. Used by
                             newsletter.yml so the workflow doesn't need
                             to `npm run build`; guarantees subscribers
                             receive exactly what's live on the web at
                             send time.
  DIST_DIR                   Default "dist". Used only when
                             NEWSLETTER_FETCH_LIVE is not set.
  MARKER_FILE                Default ".last-sent-guid.txt".
  DRY_RUN                    If set to "1", renders but does not POST.
  SEND_ONLY_MOST_RECENT      If set to "1", only the most-recent unsent
                             post is sent (useful for initial rollout so
                             you don't backfill every historical post).
"""

from __future__ import annotations

import hashlib
import hmac
import html
import json
import os
import re
import sys
import textwrap
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from typing import Iterable

try:
    from bs4 import BeautifulSoup, Comment, NavigableString  # type: ignore
    from jinja2 import Environment, FileSystemLoader, select_autoescape
except ImportError as err:
    print(f"[send_newsletter] Missing dependency: {err}. "
          f"Install with: pip install -r scripts/requirements.txt",
          file=sys.stderr)
    sys.exit(1)


REPO_ROOT = Path(__file__).resolve().parent.parent
EMAIL_TEMPLATE_DIR = REPO_ROOT / "emails"

# Teaser fallback: when the full-body HTML email exceeds this threshold we
# switch to the teaser template (title + summary + first paragraph + CTA).
# 50KB was chosen to stay well under Gmail's ~102KB clip point once MIME
# overhead + inline-styled content + JSON wrapping round-trip through the
# Apps Script payload; 50KB of HTML typically maps to ~75KB of total
# JSON payload which is still comfortably inside the "never clipped" band.
TEASER_SIZE_THRESHOLD_BYTES = 50 * 1024


# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------

@dataclass
class Config:
    endpoint: str
    secret: str
    site_url: str
    dist_dir: Path
    marker_file: Path
    dry_run: bool
    only_most_recent: bool
    fetch_live: bool


def load_config() -> Config | None:
    endpoint = os.environ.get("NEWSLETTER_ENDPOINT", "").strip()
    secret = os.environ.get("NEWSLETTER_HMAC_SECRET", "").strip()
    # Read first: a dry run writes previews and never calls the endpoint, so
    # it needs neither the endpoint nor the secret (#448).
    dry_run = os.environ.get("DRY_RUN", "").strip() == "1"
    if (not endpoint or not secret) and not dry_run:
        print("[send_newsletter] NEWSLETTER_ENDPOINT or NEWSLETTER_HMAC_SECRET "
              "not set: skipping newsletter send.")
        return None

    site_url = os.environ.get("SITE_URL", "https://nidhi.today").rstrip("/")
    dist_dir = Path(os.environ.get("DIST_DIR", str(REPO_ROOT / "dist")))
    marker_file = Path(os.environ.get("MARKER_FILE", str(REPO_ROOT / ".last-sent-guid.txt")))
    only_most_recent = os.environ.get("SEND_ONLY_MOST_RECENT", "").strip() == "1"
    fetch_live = os.environ.get("NEWSLETTER_FETCH_LIVE", "").strip() == "1"

    return Config(
        endpoint=endpoint,
        secret=secret,
        site_url=site_url,
        dist_dir=dist_dir,
        marker_file=marker_file,
        dry_run=dry_run,
        only_most_recent=only_most_recent,
        fetch_live=fetch_live,
    )


# ---------------------------------------------------------------------------
# Live-fetch helpers (used when NEWSLETTER_FETCH_LIVE=1)
# ---------------------------------------------------------------------------

_LIVE_USER_AGENT = "nidhi-newsletter/1.0 (+https://nidhi.today)"


def _http_get_bytes(url: str, timeout: int = 60) -> bytes:
    """GET a URL, return raw bytes. Small wrapper for consistent UA + timeout."""
    req = urllib.request.Request(url, headers={"User-Agent": _LIVE_USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def _live_post_url(site_url: str, relative: str) -> str:
    """
    Build the URL to fetch a post's HTML from the live site.

    astro.config.mjs sets `trailingSlash: 'always'`, so `/blog/foo/` is the
    page's canonical address and `/blog/foo` only reaches it through the
    host's redirect. The path is fetched with its slash (#448).
    """
    return site_url.rstrip("/") + _canonical_path(relative)


# ---------------------------------------------------------------------------
# RSS parsing
# ---------------------------------------------------------------------------

@dataclass
class RssItem:
    title: str
    description: str
    link: str          # site-absolute URL (e.g. https://nidhi.today/blog/xxx/)
    relative: str      # path portion (e.g. /blog/xxx/)
    pub_date: str
    guid: str          # we use link as guid if RSS didn't emit one
    categories: list[str]
    # The post's newsletter id (#438): the feed's <nidhi:id>, which is the
    # lesson's `newsletterId` or else its slug. It is what a post is known by
    # here and in the Apps Script, so a changed address never sends a lesson
    # twice. Empty when neither the feed nor a strict reading of the link
    # gives one.
    newsletter_id: str = ""


def parse_rss(src: Path | bytes) -> list[RssItem]:
    """
    Parse an RSS feed from either a filesystem path (Path) or in-memory bytes
    (typical output of _http_get_bytes in live-fetch mode).
    """
    if isinstance(src, Path):
        if not src.exists():
            raise FileNotFoundError(f"RSS feed not found at {src}. "
                                    f"Did the build step run?")
        tree = ET.parse(src)
        root = tree.getroot()
    else:
        root = ET.fromstring(src)
    channel = root.find("channel")
    if channel is None:
        raise ValueError("RSS feed has no <channel> element")

    items: list[RssItem] = []
    for node in channel.findall("item"):
        title = _text(node.find("title"))
        description = _text(node.find("description"))
        link = _text(node.find("link"))
        pub_date = _text(node.find("pubDate"))
        guid = _text(node.find("guid")) or link
        categories = [_text(c) for c in node.findall("category") if _text(c)]
        if not link:
            continue
        relative = urllib.parse.urlparse(link).path or link
        newsletter_id = _text(node.find(f"{{{NIDHI_NS}}}id")) or (legacy_slug(link) or "")
        if newsletter_id and not NEWSLETTER_ID_RE.fullmatch(newsletter_id):
            newsletter_id = ""
        items.append(RssItem(
            title=title,
            description=description,
            link=link,
            relative=relative,
            pub_date=pub_date,
            guid=guid,
            categories=categories,
            newsletter_id=newsletter_id,
        ))
    return items


# The feed's own namespace for the newsletter id (src/pages/rss.xml.ts).
NIDHI_NS = "https://nidhi.today/ns/newsletter"
NEWSLETTER_ID_RE = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
# A post's address while its id was its slug: what the marker file and the
# Apps Script recorded before #438.
_LEGACY_URL_RE = re.compile(r"https://nidhi\.today/blog/([a-z0-9]+(?:-[a-z0-9]+)*)/?")


def legacy_slug(url: str) -> str | None:
    """The slug of a lesson address recorded before #438, read strictly; None otherwise."""
    m = _LEGACY_URL_RE.fullmatch(url.strip())
    return m.group(1) if m else None


def legacy_url(newsletter_id: str) -> str:
    """The address a post was recorded under before #438: /blog/<id>/, since its id was then its slug."""
    return f"https://nidhi.today/blog/{newsletter_id}/"


def _text(el) -> str:
    return (el.text or "").strip() if el is not None else ""


# Sentinel "very old" datetime used as the sort key for RSS items with a
# missing or unparseable pubDate. Timezone-aware so comparisons with
# parsed pubDates (which can be either naive or aware) are safe after
# we normalise in _parse_pub_date_for_sort.
_EPOCH = datetime(1970, 1, 1, tzinfo=timezone.utc)


def _parse_pub_date_for_sort(pub_date: str) -> datetime:
    """
    Parse an RSS pubDate (RFC 822 / 2822) into a tz-aware datetime for
    sorting.

    Previous versions sorted RssItem.pub_date as a string, which ordered
    items by the lexicographic form of the date, so "Wed, 29 Apr 2026"
    (starts "Wed, 2…") sorted after "Wed, 06 May 2026" (starts "Wed, 0…")
    even though the second date is actually later. That bug quietly
    picked the wrong "newest" post for backfill protection and
    SEND_ONLY_MOST_RECENT, and sent emails in the wrong chronological
    order too. Parsing via email.utils fixes all three.

    Falls back to _EPOCH on unparseable input so a single malformed
    pubDate never breaks the whole send, that item just drifts to the
    bottom of the sort.
    """
    if not pub_date:
        return _EPOCH
    try:
        dt = parsedate_to_datetime(pub_date)
    except (TypeError, ValueError):
        return _EPOCH
    if dt is None:
        return _EPOCH
    # parsedate_to_datetime returns naive when the input lacks a timezone
    # (e.g. "Mon, 06 May 2026 00:00:00"). Anchor to UTC so every key we
    # produce is tz-aware and sortable against the others.
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt


# ---------------------------------------------------------------------------
# Marker file (which GUIDs have already been sent)
# ---------------------------------------------------------------------------

def load_sent_guids(path: Path) -> set[str]:
    if not path.exists():
        return set()
    return {
        line.strip()
        for line in path.read_text(encoding="utf-8").splitlines()
        if line.strip() and not line.startswith("#")
    }


EXPIRED_PREFIX = "expired:"


class MarkerError(ValueError):
    """A marker line that cannot be tied to exactly one post: nothing is sent."""


def sent_ids(lines: set[str], items: list[RssItem]) -> tuple[set[str], set[str]]:
    """
    Reads the marker into (sent ids, expired ids).

    A line is a newsletter id, `expired:<id>`, or an address recorded before
    #438. An address is read strictly as https://nidhi.today/blog/<slug>/ and
    becomes the id of the one post it names: the post whose id is that slug,
    or the post that lives at that slug now. A line that is neither, or an
    address that could name two posts, stops the run (MarkerError): guessing
    could send a lesson again or never.
    """
    by_slug: dict[str, set[str]] = {}
    for it in items:
        slug = legacy_slug(it.link)
        if slug and it.newsletter_id:
            by_slug.setdefault(slug, set()).add(it.newsletter_id)
    ids = {it.newsletter_id for it in items if it.newsletter_id}

    sent: set[str] = set()
    expired: set[str] = set()
    for line in lines:
        if line.startswith(EXPIRED_PREFIX):
            value = line[len(EXPIRED_PREFIX):]
            if not NEWSLETTER_ID_RE.fullmatch(value):
                raise MarkerError(f"marker line {line!r} is not expired:<id>")
            expired.add(value)
            continue
        if NEWSLETTER_ID_RE.fullmatch(line):
            sent.add(line)
            continue
        slug = legacy_slug(line)
        if slug is None:
            raise MarkerError(f"marker line {line!r} is neither an id nor a lesson address")
        candidates = ({slug} & ids) | by_slug.get(slug, set())
        if len(candidates) > 1:
            raise MarkerError(f"marker line {line!r} could name {sorted(candidates)}")
        # No post in the feed has it: the id is the slug, as it was then.
        sent.add(next(iter(candidates)) if candidates else slug)
    return sent, expired


def record_sent(path: Path, guid: str) -> None:
    existing = path.read_text(encoding="utf-8") if path.exists() else ""
    if existing and not existing.endswith("\n"):
        existing += "\n"
    if not existing:
        existing = "# One GUID per line. Managed by scripts/send_newsletter.py.\n"
    existing += f"{guid}\n"
    path.write_text(existing, encoding="utf-8")


# ---------------------------------------------------------------------------
# Post HTML extraction
# ---------------------------------------------------------------------------

def extract_post(
    source: Path | str,
    relative: str,
    site_url: str,
    utm_query: str | None = None,
) -> dict[str, str | int | None]:
    """Pull article content + meta for a single post.

    `source` selects where to read the post HTML from:
      - Path  → a local dist directory (used by DRY_RUN and the legacy
                build-in-the-workflow mode).
      - str   → a base URL (e.g. https://nidhi.today), used in live-fetch
                mode. The deployed page is fetched over HTTPS.

    When `utm_query` is provided, every in-body <a> pointing to site_url
    also gets UTM params appended (see absolutize_urls()).
    """
    if isinstance(source, Path):
        # Astro's static output lives at dist<relative>/index.html (with trailing /).
        rel = relative.strip("/")
        candidate = source / rel / "index.html"
        if not candidate.exists():
            # Fallback for trailing-slash variations
            candidate = source / (rel + ".html")
        if not candidate.exists():
            raise FileNotFoundError(
                f"Could not locate built post HTML for {relative} "
                f"(tried {source / rel / 'index.html'})"
            )
        html_source = candidate.read_text(encoding="utf-8")
        where = str(candidate)
    else:
        # Live fetch, at the page's canonical address (with the slash).
        url = _live_post_url(source, relative)
        where = url
        try:
            html_source = _http_get_bytes(url).decode("utf-8", errors="replace")
        except Exception as err:
            raise RuntimeError(
                f"Could not fetch post HTML from live site ({url}): {err}. "
                f"If this is a deploy-to-send race, the 45s propagation "
                f"delay in deploy.yml's trigger-newsletter job may need "
                f"tuning via the PAGES_PROPAGATION_SECONDS Actions variable."
            ) from err

    soup = BeautifulSoup(html_source, "html.parser")

    # Strip chrome we don't want in email: TOC, suggested reading, post-nav,
    # subscribe section, disclaimer (we include our own in the email footer).
    for sel in [
        ".toc",
        ".suggested-reading",
        ".post-next",
        ".subscribe",
        ".disclaimer",
        ".post-tags",
        "nav",
        "script",
        "style",
        "noscript",
    ]:
        for node in soup.select(sel):
            node.decompose()

    content_node = soup.select_one("#post-content") or soup.select_one(".prose")
    if content_node is None:
        raise RuntimeError(f"No #post-content / .prose found in {where}")
    absolutize_urls(content_node, site_url, utm_query=utm_query, page_path=relative)
    flatten_details(content_node, soup)
    style_inline(content_node)
    wrap_tables(content_node, soup)
    # Run figure replacement AFTER style_inline so the replacement table /
    # img markup we emit isn't mutated by the brand-style passes (e.g. the
    # _BRAND_STYLES["td"] data-table cell border doesn't accidentally land
    # on our figure caption cells).
    _replace_figures_with_images(content_node, relative, site_url)

    title_node = soup.select_one(".post-title") or soup.select_one("h1")
    title = title_node.get_text(strip=True) if title_node else ""

    tldr = " ".join(li.get_text(strip=True) for li in soup.select(".post-tldr li"))

    # The page shows the main path ("5 min read"); the email opens every
    # expander, so it shows the whole lesson's time from data-total-minutes.
    reading_time = None
    rt_node = soup.select_one(".post-reading-time")
    if rt_node:
        total = rt_node.get("data-total-minutes", "")
        m = re.fullmatch(r"\d+", total) or re.search(r"(\d+)", rt_node.get_text())
        if m:
            reading_time = int(m.group(0))

    level_node = soup.select_one(".level-badge, .post-meta .level")
    level = level_node.get_text(strip=True) if level_node else ""

    content_html = content_node.decode_contents()
    content_text = html_to_text(content_node)

    # First paragraph: used as the hook in the teaser-template fallback.
    # Skip over any lingering figure/aside/hr/heading, find the first
    # meaningful <p>. Strip inline styles in the teaser context since the
    # teaser template restyles from scratch. Paragraphs from an opened-up
    # expander are skipped: a quick-check answer or an evidence note makes
    # no sense as the opening hook.
    first_p = None
    for p in content_node.find_all("p"):
        if p.find_parent("div", class_=FLATTENED_DETAILS_CLASS) is not None:
            continue
        txt = p.get_text(strip=True)
        if len(txt) >= 40:       # skip tiny captions/leftovers
            first_p = p
            break
    first_paragraph_html = ""
    first_paragraph_text = ""
    if first_p is not None:
        first_paragraph_html = first_p.decode_contents()
        first_paragraph_text = first_p.get_text(" ", strip=True)

    return {
        "title": title,
        "tldr": tldr,
        "reading_time": reading_time,
        "level": level,
        "content_html": content_html,
        "content_text": content_text,
        "first_paragraph_html": first_paragraph_html,
        "first_paragraph_text": first_paragraph_text,
    }


def absolutize_urls(node, site_url: str, utm_query: str | None = None, page_path: str | None = None) -> None:
    """
    Rewrite href/src starting with '/' to absolute URLs under site_url.

    When `page_path` is given, an in-page link (`#term-...`, `#glossary`,
    `#some-heading`) becomes a link to that place on the web page: the
    glossary card sits outside the article, so it is not in the email, and
    an email client cannot follow an in-page anchor reliably anyway.

    When `utm_query` is provided, also appends newsletter UTM params to
    every in-body <a> that points to the site. Rules:
      - Only rewrite links whose final host matches site_url (skip external
        links, mailto:, tel:, fragment-only, and anything with a query that
        already contains `utm_source=`).
      - `?` if the URL has no existing query, `&` otherwise.
      - Gives the path its trailing `/` (astro.config.mjs sets
        trailingSlash: 'always'), so the link is the page's canonical
        address rather than one that rests on the host's redirect.

    `utm_query` is the canonical "utm_source=newsletter&utm_medium=email
    &utm_campaign=<slug>" string built once per post in render_email().
    """
    site_host = urllib.parse.urlparse(site_url).netloc
    for a in node.find_all("a"):
        href = a.get("href") or ""
        if page_path and href.startswith("#") and len(href) > 1:
            href = site_url + page_path + href
            a["href"] = href
        elif href.startswith("/") and not href.startswith("//"):
            href = site_url + href
            a["href"] = href

        if not utm_query:
            continue

        # Skip non-http(s), in-page anchors, and already-UTM'd URLs.
        parsed = urllib.parse.urlparse(href)
        if parsed.scheme not in ("http", "https"):
            continue
        if parsed.netloc != site_host:
            continue

        # The canonical form of the path: with its trailing slash, except a
        # file such as /rss.xml (astro.config.mjs trailingSlash: 'always').
        # Applied before the UTM check, so a link that already carries its
        # own utm_source is still sent in the canonical form.
        path = _canonical_path(parsed.path)
        if "utm_source=" in (parsed.query or ""):
            a["href"] = urllib.parse.urlunparse(parsed._replace(path=path))
            continue

        sep = "&" if parsed.query else "?"
        new_query = (parsed.query + sep + utm_query) if parsed.query else utm_query
        a["href"] = urllib.parse.urlunparse(parsed._replace(path=path, query=new_query))

    for img in node.find_all("img"):
        src = img.get("src") or ""
        if src.startswith("/") and not src.startswith("//"):
            img["src"] = site_url + src
        # Strip srcset: Gmail and friends often don't handle it, and it
        # inflates email size without much gain.
        if img.has_attr("srcset"):
            del img["srcset"]


# ---------------------------------------------------------------------------
# Inline style injection
# ---------------------------------------------------------------------------
#
# Gmail strips <style> blocks, the only reliable way to style email content
# is via the `style=""` attribute on every element. The extracted post body
# comes from dist/*/index.html where styles live in scoped <style> blocks
# that won't survive the trip into an inbox. Before the body goes into the
# Jinja template, we walk it and add brand-aligned inline styles to every
# element that would otherwise render as an unstyled default.
#
# Rules (nidhi brand):
#   - Links: teal, underlined
#   - Headings: deep blue, own tight spacing
#   - Blockquotes: left border accent, muted text
#   - Code/pre: monospace, subtle background
#   - Tables: full width, cell borders
#   - Lists / paragraphs: restore reasonable line-height on clients (notably
#     Outlook) that collapse it without explicit styles
#
# Existing `style` attributes on the element are preserved, we PREPEND
# brand defaults so authored overrides still win. Classes are kept but
# inert (they have no effect since <style> blocks are stripped).

# The mail's colours, each named for the site token it copies (:root in
# src/styles/global.css). The site's stylesheet cannot reach a mail, so the
# values are repeated here, once (#416). emails/*.html.j2 and
# scripts/newsletter.gs hold the same set.
_EMAIL: dict[str, str] = {
    "blue":   "#0A3D8F",  # --palette-blue: headings, rules
    "button": "#00796B",  # --semantic-cta-bg-light: the button (templates)
    "link":   "#005B4F",  # --color-teal-dark: links in the lesson, as on the site (8.0:1 on white)
    "text":   "#212121",  # --neutral-900: body text
    "text2":  "#616161",  # --neutral-700: secondary text
    "muted":  "#5A5A5A",  # --neutral-600: small print
    "bg":     "#F5F5F5",  # --neutral-25: quote, code and table-heading fills
    "line":   "#F0F0F0",  # --neutral-50: hairlines
    "border": "#E0E0E0",  # --neutral-200: table borders, the rule beside an opened expander
    "tint":   "#E6F2F0",  # the quick check's fill: a teal tint close to the site's quick-check box
}

_BRAND_STYLES: dict[str, str] = {
    # The site's link teal; the brand teal #009688 is 3.7:1, too faint for text (#485).
    "a":          f"color:{_EMAIL['link']};text-decoration:underline;",
    "h1":         f"color:{_EMAIL['blue']};font-weight:700;font-size:22px;line-height:1.3;margin:28px 0 12px;letter-spacing:-0.01em;",
    "h2":         f"color:{_EMAIL['blue']};font-weight:700;font-size:19px;line-height:1.3;margin:28px 0 10px;letter-spacing:-0.01em;",
    "h3":         f"color:{_EMAIL['blue']};font-weight:600;font-size:16px;line-height:1.35;margin:22px 0 8px;",
    "h4":         f"color:{_EMAIL['blue']};font-weight:600;font-size:15px;line-height:1.4;margin:18px 0 6px;",
    "p":          f"margin:0 0 14px;line-height:1.7;color:{_EMAIL['text']};",
    "ul":         f"margin:0 0 14px;padding-left:22px;line-height:1.7;color:{_EMAIL['text']};",
    "ol":         f"margin:0 0 14px;padding-left:22px;line-height:1.7;color:{_EMAIL['text']};",
    "li":         "margin-bottom:6px;",
    "blockquote": f"margin:16px 0;padding:8px 16px;border-left:3px solid {_EMAIL['blue']};background:{_EMAIL['bg']};color:{_EMAIL['text2']};font-style:italic;",
    "code":       f"background:{_EMAIL['bg']};padding:1px 5px;border-radius:3px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:0.9em;color:{_EMAIL['blue']};",
    "pre":        f"background:{_EMAIL['bg']};padding:14px 16px;border-radius:6px;overflow:auto;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:13px;line-height:1.5;margin:0 0 14px;",
    "hr":         f"border:0;border-top:1px solid {_EMAIL['line']};margin:24px 0;",
    "table":      "border-collapse:collapse;width:100%;margin:0 0 14px;font-size:14px;",
    "th":         f"border:1px solid {_EMAIL['border']};padding:8px 10px;text-align:left;background:{_EMAIL['bg']};color:{_EMAIL['blue']};font-weight:600;",
    "td":         f"border:1px solid {_EMAIL['border']};padding:8px 10px;vertical-align:top;",
    "strong":     f"font-weight:600;color:{_EMAIL['text']};",
    "em":         "font-style:italic;",
    "img":        "max-width:100%;height:auto;border:0;outline:none;display:block;margin:12px 0;border-radius:4px;",
}


# ---------------------------------------------------------------------------
# Figure replacement (inline SVG → rasterised PNG)
# ---------------------------------------------------------------------------
#
# Blog posts include hand-authored inline <figure><svg>…</svg><figcaption/>
# diagrams. Those render fine in browsers, but inline SVG is **stripped
# entirely by Gmail (web/Android/iOS), most Outlook clients, and Yahoo Mail**
# they keep the SVG's text descendants (title/desc/<text>) and discard
# the drawing primitives (rect/path/polyline/...), so the chart becomes a
# wall of run-on prose in the inbox.
#
# Inline-styling the SVG doesn't help (the whole <svg> tag is removed before
# styles even matter). The only reliable cross-client fix is to ship the
# figure as a regular raster image. The build step
# `scripts/render-email-figures.mjs` (wired in via package.json `postbuild`)
# rasterises every <figure> to dist/blog/<slug>/_figures/figure-N.png at 2×
# retina, in source order. Below we walk the article in DOM order, which
# matches that source order, since Astro renders markdown sequentially,
# and rewrite each <figure> as a table+<img>+caption block referencing the
# Nth PNG.
#
# We use a <table> for the wrapper (rather than <div> + CSS) because Outlook
# Desktop on Windows uses Word's renderer, which is reliable on table-cell
# layout but flaky on margins/padding around block-level images. Same
# rationale as the surrounding email shell template.

def _figure_slug(relative: str) -> str | None:
    """
    Extract the blog slug from a path like `/blog/<slug>/` (or `/blog/<slug>`).
    Returns None for any path that isn't /blog/*: figures only ever live
    inside blog posts, so non-blog newsletters (none today, but reserved for
    future) skip the figure-replacement pass entirely.
    """
    m = re.match(r"^/blog/([^/]+)/?", relative)
    return m.group(1) if m else None


def _replace_figures_with_images(node, relative: str, site_url: str) -> None:
    """
    Replace every <figure><svg>…</svg><figcaption/></figure> in `node` with
    an email-safe <table><img>+<caption></table> that points at the build-
    time rasterised PNG.

    Numbering matches DOM order (= markdown source order = the rasteriser's
    figure-1.png, figure-2.png, …). Alt text comes from the SVG's <title>
    or <desc> (already there for accessibility on the live site) so screen
    readers and image-blocked clients still describe the chart.

    Captions keep their inner HTML, including links that absolutize_urls()
    has already absolutized + UTM-tagged, so a `<a href="…">` inside a
    figcaption survives intact.
    """
    slug = _figure_slug(relative)
    if not slug:
        return

    figures = node.find_all("figure")
    for idx, fig in enumerate(figures, start=1):
        # Alt text: SVG's <desc> if it fits, else its <title>, then figcaption text,
        # then a generic fallback. Truncated to keep alt sane (some clients
        # render the alt as visible body text when images are blocked).
        alt = ""
        svg = fig.find("svg")
        if svg is not None:
            # The <desc> carries the figure's point and the <title> only its
            # name, so the description wins when it fits the alt limit.
            for sel in ("desc", "title"):
                el = svg.find(sel)
                text = el.get_text(" ", strip=True) if el else ""
                if text and (sel == "title" or len(text) <= 240):
                    alt = text
                    break

        cap = fig.find("figcaption")
        cap_html = cap.decode_contents() if cap else ""
        cap_text = cap.get_text(" ", strip=True) if cap else ""

        if not alt:
            alt = cap_text or f"Figure {idx}"
        if len(alt) > 240:
            alt = alt[:237].rstrip() + "…"

        png_url = f"{site_url}/blog/{slug}/_figures/figure-{idx}.png"

        # Build the replacement as a parsed BS4 fragment. The img is sized
        # via the explicit `width="544"` attribute (Outlook ignores CSS
        # sizing on images) and has `max-width:100%; height:auto;` for
        # responsive scaling on narrower mobile inboxes.
        replacement_html = (
            f'<table role="presentation" cellpadding="0" cellspacing="0" '
            f'border="0" style="margin:24px auto;width:100%;'
            f'border-collapse:collapse;">'
            f'<tr><td align="center" style="padding:0;text-align:center;">'
            f'<img src="{html.escape(png_url, quote=True)}" '
            f'alt="{html.escape(alt, quote=True)}" '
            f'width="544" '
            f'style="display:block;margin:0 auto;max-width:100%;'
            f'height:auto;border:0;outline:none;border-radius:8px;">'
            f'</td></tr>'
        )
        if cap_html.strip():
            replacement_html += (
                f'<tr><td align="center" '
                f'style="padding:10px 16px 0;font-size:14px;color:{_EMAIL["muted"]};'
                f'line-height:1.55;font-style:italic;text-align:center;">'
                f'{cap_html}</td></tr>'
            )
        replacement_html += "</table>"

        fragment = BeautifulSoup(replacement_html, "html.parser")
        # `replace_with` takes a single node; the outer <table> is exactly
        # one node so passing the parsed fragment's first child does the job.
        new_table = fragment.find("table")
        if new_table is not None:
            fig.replace_with(new_table)


# Lessons fold their deep layer (`details.lesson-depth`) and their quick
# checks (`details.quick-check`) into <details> expanders. Email clients
# disagree on <details>: Gmail drops the element and runs the contents on
# with no label, Apple Mail collapses it behind a control readers may miss.
# So every expander is opened up before sending: a <div> that keeps the
# class, with the summary as a bold lead line and the contents below it.
# Same email-safe shapes as the summary box in post.html.j2: a tinted card
# for a quick check, a quiet left rule for the deep layer. Bottom padding
# is 0 because the last paragraph inside already carries a 14px margin.
_FLATTENED_DETAILS_STYLES: dict[str, str] = {
    "quick-check": f"background-color:{_EMAIL['tint']};border-radius:6px;padding:12px 16px 0;margin:0 0 14px;",
}
_FLATTENED_DETAILS_DEFAULT_STYLE = f"border-left:2px solid {_EMAIL['border']};padding:2px 0 0 14px;margin:0 0 14px;"
# Appended after the brand <p> style by style_inline, so it wins: keeps the
# lead line close to the text it introduces.
_FLATTENED_LEAD_STYLE = "margin:0 0 6px;"
FLATTENED_DETAILS_CLASS = "email-expander"


def flatten_details(node, soup) -> None:
    """
    Replace every <details> in `node` with an always-open <div>. Innermost
    first, so an expander nested in another one is flattened too. Runs
    before style_inline, so the lead line's <p>/<strong> pick up the brand
    styles like any other paragraph.
    """
    for details in reversed(node.find_all("details")):
        classes = details.get("class") or []
        style = next(
            (_FLATTENED_DETAILS_STYLES[c] for c in classes if c in _FLATTENED_DETAILS_STYLES),
            _FLATTENED_DETAILS_DEFAULT_STYLE,
        )
        wrapper = soup.new_tag("div")
        wrapper["class"] = [*classes, FLATTENED_DETAILS_CLASS]
        wrapper["style"] = style
        summary = details.find("summary", recursive=False)
        if summary is not None:
            summary.extract()
            wrapper.append(_summary_lead(summary, soup))
        for child in list(details.contents):
            wrapper.append(child.extract())
        details.replace_with(wrapper)
        # Line breaks around the block, so the plaintext version keeps it a
        # paragraph of its own even when the HTML has no whitespace there.
        wrapper.insert_before("\n")
        wrapper.insert_after("\n")
    # A <summary> outside any <details> is malformed, but keep its text.
    for summary in node.find_all("summary"):
        summary.replace_with(_summary_lead(summary, soup))


def _summary_lead(summary, soup):
    """The summary's own children (links, emphasis) inside <p><strong>."""
    lead = soup.new_tag("p")
    lead["style"] = _FLATTENED_LEAD_STYLE
    strong = soup.new_tag("strong")
    for child in list(summary.contents):
        strong.append(child.extract())
    # Trim whitespace at the edges so the plaintext line starts with words.
    if strong.contents and isinstance(strong.contents[0], NavigableString):
        strong.contents[0].replace_with(strong.contents[0].lstrip())
    if strong.contents and isinstance(strong.contents[-1], NavigableString):
        strong.contents[-1].replace_with(strong.contents[-1].rstrip())
    lead.append(strong)
    return lead


def style_inline(node) -> None:
    """
    Prepend brand-default inline styles onto every element in `node` that
    has a rule in _BRAND_STYLES. Preserves any existing inline style so
    authored overrides still take effect (CSS last-wins: we prepend, so
    the author's declarations come later and override).
    """
    # Wrap `code` inside `pre`, browsers typically give the outer <pre> its
    # styling, but our code styling assumes standalone inline code. Drop the
    # inner code's background so it doesn't double-up visually.
    for pre in node.find_all("pre"):
        for inner_code in pre.find_all("code"):
            existing = inner_code.get("style", "")
            inner_code["style"] = "background:transparent;padding:0;color:inherit;" + (";" + existing if existing else "")

    for tag in node.find_all(True):
        name = tag.name.lower()
        base = _BRAND_STYLES.get(name)
        if not base:
            continue
        existing = tag.get("style", "").strip()
        tag["style"] = base + (existing if not existing or existing.endswith(";") else existing + ";")


def wrap_tables(node, soup) -> None:
    """
    Put each lesson table in a box that scrolls sideways. The mail's outer
    table has a fixed layout, so a wide table can no longer widen the whole
    mail on a phone (#478); it scrolls inside its own box instead. Layout
    tables (a figure and its caption) are left alone. Runs after
    style_inline, so the note it adds keeps its own style.
    """
    for table in node.find_all("table"):
        if table.get("role") == "presentation" or table.find_parent("table") is not None:
            continue
        box = soup.new_tag("div")
        box["style"] = "overflow-x:auto;margin:0 0 14px;"
        table.replace_with(box)
        box.append(table)
        # A mail app shows no scrollbar and gives the box no keyboard focus,
        # so a table wide enough to be cut off says so, and where the whole
        # of it can be read.
        first_row = table.find("tr")
        if first_row is not None and len(first_row.find_all(["th", "td"])) >= 5:
            note = soup.new_tag("p")
            note["style"] = f"font-size:14px;color:{_EMAIL['muted']};margin:0 0 6px;"
            note["data-html-only"] = ""  # the text part writes whole rows
            note.string = "Wide table: scroll it sideways, or read it on nidhi.today."
            box.insert_before(note)


# Elements that start and end a paragraph in the plain-text part. Everything
# else is inline and stays on its line: taking every tag boundary as a line
# break made "A <em>projection</em> takes" read as three lines (#485).
_TEXT_BLOCKS = {
    "p", "div", "section", "article", "aside", "blockquote", "pre", "figure",
    "figcaption", "ul", "ol", "dl", "dt", "dd", "hr", "details",
    "summary", "h1", "h2", "h3", "h4", "h5", "h6",
    # Reached only inside a layout table (a figure and its caption): a data
    # table is written row by row instead.
    "table", "tr", "td", "th",
}


def html_to_text(node) -> str:
    """HTML to plain text for the text part of the mail.

    Inline elements stay inside their sentence, block elements become
    paragraphs, a list item starts with "- ", and a table is written one row
    to a line with " | " between its cells, so a row still reads as a row.
    """
    out: list[str] = []

    def squash(text: str) -> str:
        return re.sub(r"\s+", " ", text)

    def walk(el, in_pre: bool = False) -> None:
        for child in el.children:
            name = (getattr(child, "name", None) or "").lower()
            if not name:
                if isinstance(child, Comment):
                    continue
                if not in_pre and not str(child).strip() and (el.name or "").lower() in ("ul", "ol", "table", "tr"):
                    continue  # the gap between two list items is not text
                out.append(str(child) if in_pre else squash(str(child)))
                continue
            if name in ("script", "style") or child.has_attr("data-html-only"):
                continue
            if name == "br":
                out.append("\n")
                continue
            if name == "img":
                alt = squash(child.get("alt", "")).strip()
                if alt:
                    out.append(f"[Figure: {alt}]")
                continue
            if name == "table" and child.get("role") != "presentation":
                out.append("\n\n")
                for row in child.find_all("tr"):
                    cells = [squash(c.get_text(" ", strip=True)) for c in row.find_all(["th", "td"])]
                    if any(cells):
                        out.append(" | ".join(cells) + "\n")
                out.append("\n")
                continue
            if name == "li":
                # One item to a line; the list around it makes the paragraph.
                if not (out and out[-1].endswith("\n")):
                    out.append("\n")
                out.append("- ")
                walk(child, in_pre)
                out.append("\n")
                continue
            block = name in _TEXT_BLOCKS
            if block:
                out.append("\n\n")
            walk(child, in_pre or name == "pre")
            if block:
                out.append("\n\n")

    walk(node)
    text = html.unescape("".join(out))
    text = "\n".join(re.sub(r"[ \t]+", " ", line).strip() for line in text.split("\n"))
    # Collapse excessive blank lines (preserve paragraph breaks).
    text = re.sub(r"\n{3,}", "\n\n", text)
    # Wrap for readability in text email clients. A table row is left whole:
    # folding it would break the row apart again.
    wrapped_lines: list[str] = []
    for line in text.splitlines():
        if not line.strip():
            wrapped_lines.append("")
            continue
        if " | " in line:
            wrapped_lines.append(line)
            continue
        wrapped_lines.extend(textwrap.wrap(line, width=78) or [""])
    return "\n".join(wrapped_lines).strip() + "\n"


# ---------------------------------------------------------------------------
# Jinja2 rendering
# ---------------------------------------------------------------------------

def build_jinja() -> Environment:
    return Environment(
        loader=FileSystemLoader(str(EMAIL_TEMPLATE_DIR)),
        # Only the HTML templates are escaped. The plain-text ones end in
        # .txt.j2: escaping them turned every apostrophe and ampersand into
        # an entity and broke the parameters of every link in the text part.
        autoescape=lambda name: bool(name) and name.endswith(".html.j2"),
        trim_blocks=True,
        lstrip_blocks=True,
    )


def _utm_query(campaign: str) -> str:
    """
    Canonical newsletter UTM query fragment (without leading ? or &).

    Kept as a single source of truth so every link in every email uses
    the same source/medium pair. Campaign varies by email purpose:
      - newsletter post → post slug
      - welcome email   → "welcome"
      - confirmation    → "confirm"
    """
    return (
        f"utm_source=newsletter"
        f"&utm_medium=email"
        f"&utm_campaign={campaign}"
    )


def _canonical_path(path: str) -> str:
    """
    A site path in the form the site serves it: astro.config.mjs sets
    `trailingSlash: 'always'`, so a page's path ends in "/" ("/blog/x/",
    "/"), and a file ("/rss.xml") keeps its name as it is.
    """
    if not path.startswith("/"):
        path = "/" + path
    if path.endswith("/") or "." in path.rsplit("/", 1)[-1]:
        return path
    return path + "/"


def _with_utm(url: str, campaign: str) -> str:
    """
    Append nidhi's standard newsletter UTMs to an outbound email link.

    - Puts the path in its canonical form first (_canonical_path), so the
      link reaches the page directly rather than through the host's redirect,
      which would have to keep the query string (#448).
    - Joins an existing query with "&", before any "#" part.
    - Campaign is the post slug so we can segment newsletter traffic per post
      in PostHog / GA.
    """
    parsed = urllib.parse.urlsplit(url)
    query = f"{parsed.query}&{_utm_query(campaign)}" if parsed.query else _utm_query(campaign)
    return urllib.parse.urlunsplit(parsed._replace(path=_canonical_path(parsed.path), query=query))


def _post_slug(relative: str) -> str:
    """Derive a UTM-safe slug from /blog/<slug>/ paths."""
    parts = [p for p in relative.strip("/").split("/") if p]
    slug = parts[-1] if parts else "post"
    return re.sub(r"[^a-zA-Z0-9_-]", "-", slug).strip("-") or "post"


def render_email(env: Environment, *, item: RssItem, post: dict, site_url: str) -> tuple[str, str]:
    """
    Render both HTML and plaintext email bodies for a post.

    UTM tagging strategy: *every* outbound link in the final email carries
    `utm_source=newsletter&utm_medium=email&utm_campaign=<post-slug>`. This
    includes the brand banner, the "Read on nidhi.today" CTA, every in-body
    article link (handled by absolutize_urls), the unsubscribe link (which
    already carries `?t=TOKEN`, so UTM joins with `&`), privacy, and RSS.
    The one-click unsubscribe *header* (RFC 8058) is left bare: it's
    machine-parsed by Gmail/Outlook, not clicked by a human.

    Size-based teaser fallback: we render the full version first. If the
    HTML body is at or above TEASER_SIZE_THRESHOLD_BYTES, we re-render
    using post_teaser.html.j2 / post_teaser.txt.j2, title, summary, first
    paragraph, and a CTA to read on the site. Avoids Gmail's ~102KB clip
    point and keeps the inbox light for long explainers.
    """
    campaign = _post_slug(item.relative)
    utm_query = _utm_query(campaign)
    post_url_tracked = _with_utm(item.link, campaign)
    blog_url = _with_utm(f"{site_url}/blog/", campaign)

    ctx = {
        "title": post["title"] or item.title,
        "description": item.description,
        "tldr": post["tldr"],
        "reading_time": post["reading_time"],
        "level": post["level"],
        "content_html": post["content_html"],
        "content_text": post["content_text"],
        "first_paragraph_html": post.get("first_paragraph_html", ""),
        "first_paragraph_text": post.get("first_paragraph_text", ""),
        "post_url": item.link,                # raw, kept in context for
                                              # compatibility; templates use
                                              # post_url_tracked for clicks
        "post_url_tracked": post_url_tracked,
        "blog_url": blog_url,
        "site_url": site_url,
        "utm_query": utm_query,
        "pub_date": item.pub_date,
    }

    html_full = env.get_template("post.html.j2").render(**ctx)
    html_size = len(html_full.encode("utf-8"))
    if html_size >= TEASER_SIZE_THRESHOLD_BYTES:
        print(
            f"[send_newsletter]   full HTML is {html_size / 1024:.1f}KB "
            f"(>= {TEASER_SIZE_THRESHOLD_BYTES / 1024:.0f}KB threshold), "
            f"falling back to teaser template."
        )
        html_out = env.get_template("post_teaser.html.j2").render(**ctx)
        text_out = env.get_template("post_teaser.txt.j2").render(**ctx)
    else:
        html_out = html_full
        text_out = env.get_template("post.txt.j2").render(**ctx)
    return html_out, text_out


# ---------------------------------------------------------------------------
# HMAC + HTTP
# ---------------------------------------------------------------------------

# The most lessons one run sends without BACKFILL_OK=1 (see main).
MAX_POSTS_PER_RUN = 3
# A lesson older than this that has not gone out is not sent: it is recorded
# as expired and the run warns. Mail about a lesson weeks old is a marker
# that was lost or an id that changed, not news (#438). BACKFILL_OK=1, after
# a review, sends it anyway.
MAX_POST_AGE = timedelta(days=14)
def _now() -> datetime:
    """The clock the age window reads; the tests set it."""
    return datetime.now(timezone.utc)


# A pubDate this far ahead of the clock is a wrong date, not a scheduled post
# (the feed lists only posts whose date has passed when it was built).
FUTURE_SKEW = timedelta(hours=1)
# How the Apps Script says it stopped (newsletter.gs, sendPostFanOut_). Every
# stop leaves the post unmarked so the next run resumes it; only these are
# expected and quiet: a reader waits for a retry on a later run.
QUIET_STOPS = {"retry_waiting"}


def sign(secret: str, body: bytes) -> str:
    return hmac.new(secret.encode("utf-8"), body, hashlib.sha256).hexdigest()


def post_to_apps_script(cfg: Config, payload: dict) -> dict:
    # ASCII-only JSON body (default ensure_ascii=True). Why it matters:
    # the HMAC is computed by Python over these bytes and re-verified by
    # Apps Script over whatever bytes it re-derives from e.postData.contents
    # + its internal charset. Blog post HTML contains non-ASCII typography
    # (em-dashes, curly quotes, etc.), and the roundtrip
    #   Python-bytes → HTTP → Apps-Script-string → Apps-Script-bytes
    # over multi-byte UTF-8 sequences is not guaranteed to be byte-identical
    # across Apps Script runtime versions / Google's ingress normalization.
    # Encoding non-ASCII as \uXXXX escapes makes the wire format ASCII-only,
    # so every intermediate layer preserves bytes exactly and HMAC always
    # matches. JSON.parse on the receiving side faithfully reconstructs
    # the original characters, so the email content is unaffected.
    body = json.dumps(payload).encode("utf-8")
    signature = sign(cfg.secret, body)
    # Apps Script doesn't reliably expose custom request headers to the script
    # context, so we send the signature as a query-string parameter alongside
    # the required `action=send_post`. The Apps Script handler HMACs the raw
    # body and compares.
    sep = "&" if "?" in cfg.endpoint else "?"
    url = f"{cfg.endpoint}{sep}action=send_post&sig={signature}"

    req = urllib.request.Request(
        url,
        data=body,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "User-Agent": "nidhi-newsletter/1.0 (+https://nidhi.today)",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=360) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
    except Exception as err:
        raise RuntimeError(f"POST to Apps Script failed: {err}") from err

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return {"ok": False, "raw": raw}


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> int:
    cfg = load_config()
    if cfg is None:
        return 0

    # Source of truth: either the deployed site (live mode, used by the
    # decoupled newsletter.yml workflow) or the local dist/ directory
    # (legacy path + DRY_RUN testing).
    if cfg.fetch_live:
        rss_url = f"{cfg.site_url}/rss.xml"
        print(f"[send_newsletter] live fetch: {rss_url}")
        try:
            rss_bytes = _http_get_bytes(rss_url)
        except Exception as err:
            print(f"[send_newsletter] could not fetch live RSS from {rss_url}: {err}",
                  file=sys.stderr)
            return 2
        items = parse_rss(rss_bytes)
        post_source: Path | str = cfg.site_url
    else:
        rss_path = cfg.dist_dir / "rss.xml"
        items = parse_rss(rss_path)
        post_source = cfg.dist_dir

    try:
        sent, expired = sent_ids(load_sent_guids(cfg.marker_file), items)
    except MarkerError as err:
        print(f"[send_newsletter] {err}. Nothing was sent. Repair the marker "
              f"file on the newsletter-state branch.", file=sys.stderr)
        _write_gh_output({"any_failed": "1", "total_sent": "0", "total_failed": "0",
                          "total_partial": "0", "posts_attempted": "0"})
        return 2

    no_id = [it for it in items if not it.newsletter_id]
    for it in no_id:
        print(f"[send_newsletter] {it.link} has no newsletter id and is not "
              f"sent: check <nidhi:id> in the feed.", file=sys.stderr)

    pending = [it for it in items
               if it.newsletter_id and it.newsletter_id not in sent and it.newsletter_id not in expired]
    if not pending and not no_id:
        print(f"[send_newsletter] No new posts to send "
              f"(feed has {len(items)}, {len(sent)} already sent).")
        return 0


    # First-run protection: if the marker file is empty and we have a huge
    # backlog, don't spam subscribers with every historical post. Require
    # explicit opt-in with BACKFILL_OK=1 to actually send every post; by
    # default only the newest gets sent and the rest are recorded as
    # already-sent so they never fire retroactively.
    if not sent and len(pending) > 1 and not os.environ.get("BACKFILL_OK"):
        print(f"[send_newsletter] First run with {len(pending)} unsent posts. "
              f"Marking all but the newest as already-sent to avoid backfill "
              f"spam. Set BACKFILL_OK=1 to override.")
        pending.sort(key=lambda it: _parse_pub_date_for_sort(it.pub_date), reverse=True)
        newest = pending[0]
        print(f"[send_newsletter]   keeping newest: {newest.title} "
              f"({newest.pub_date})")
        if not cfg.dry_run:
            for it in pending[1:]:
                record_sent(cfg.marker_file, it.newsletter_id)
        pending = [newest]

    if cfg.only_most_recent and len(pending) > 1:
        pending.sort(key=lambda it: _parse_pub_date_for_sort(it.pub_date), reverse=True)
        if not cfg.dry_run:
            for it in pending[1:]:
                record_sent(cfg.marker_file, it.newsletter_id)
        pending = pending[:1]

    # Age: a post dated in the future is refused; one older than
    # MAX_POST_AGE is recorded as expired, not sent and not counted as sent.
    now = _now()
    backfill = bool(os.environ.get("BACKFILL_OK"))
    future = [it for it in pending if _parse_pub_date_for_sort(it.pub_date) > now + FUTURE_SKEW]
    for it in future:
        print(f"[send_newsletter] {it.link} is dated {it.pub_date}, in the "
              f"future: not sent.", file=sys.stderr)
    too_old = [] if backfill else [
        it for it in pending if it not in future
        and now - _parse_pub_date_for_sort(it.pub_date) > MAX_POST_AGE
    ]
    for it in too_old:
        print(f"::warning title=Lesson not sent::{it.link} ({it.pub_date}) is more "
              f"than {MAX_POST_AGE.days} days old and was never sent. It is "
              f"recorded as expired:{it.newsletter_id}. To send it after all, "
              f"remove that line from the marker and run with BACKFILL_OK=1.")
        if not cfg.dry_run:
            record_sent(cfg.marker_file, EXPIRED_PREFIX + it.newsletter_id)
    pending = [it for it in pending if it not in future and it not in too_old]
    # An expired post is a warning, not a failure; a post with no id or a
    # date in the future is a failure, so the run is red and someone looks.
    held_back = bool(no_id or future)
    if not pending:
        _write_gh_output({"any_failed": "1" if held_back else "0", "total_sent": "0",
                          "total_failed": "0", "total_partial": "0", "posts_attempted": "0",
                          "expired": str(len(too_old))})
        return 2 if held_back else 0

    # A run sends a few lessons at most. More than that waiting at once is
    # not a publishing day: it is a marker file that was lost or ids that
    # changed, and sending
    # would mail the back catalogue to every subscriber. Nothing is sent and
    # nothing is recorded; the run fails so that someone looks.
    if len(pending) > MAX_POSTS_PER_RUN and not os.environ.get("BACKFILL_OK"):
        print(
            f"[send_newsletter] {len(pending)} posts are waiting, more than the "
            f"{MAX_POSTS_PER_RUN} one run sends. Nothing was sent. If the feed's "
            f"addresses changed or the marker file was lost, repair the marker "
            f"file; to send them all on purpose, set BACKFILL_OK=1; to send only "
            f"the newest and mark the rest as sent, set SEND_ONLY_MOST_RECENT=1.",
            file=sys.stderr,
        )
        _write_gh_output({
            "any_failed": "1",
            "total_sent": "0",
            "total_failed": "0",
            "total_partial": "0",
            "posts_attempted": "0",
        })
        return 2

    # Send oldest first so subscribers see them in chronological order.
    pending.sort(key=lambda it: _parse_pub_date_for_sort(it.pub_date))

    env = build_jinja()
    print(f"[send_newsletter] {len(pending)} post(s) to send.")

    any_failed = held_back
    total_sent = 0
    total_failed = 0
    total_partial = 0
    stops: list[str] = []
    for item in pending:
        print(f"[send_newsletter] → {item.title}  ({item.link})")
        try:
            # Derive UTMs before extraction so in-body article links get
            # tagged with the same campaign that render_email uses on
            # banner/CTA/footer links.
            campaign = _post_slug(item.relative)
            utm_query = _utm_query(campaign)
            post = extract_post(
                post_source, item.relative, cfg.site_url,
                utm_query=utm_query,
            )
            html_out, text_out = render_email(
                env, item=item, post=post, site_url=cfg.site_url,
            )
        except Exception as err:
            print(f"[send_newsletter]   extract/render failed: {err}", file=sys.stderr)
            any_failed = True
            continue

        payload = {
            "subject": str(post["title"] or item.title),
            "html": html_out,
            "text": text_out,
            "url": item.link,
            # The Apps Script keys the send on the id, and treats a record
            # under the post's old address as the same post.
            "guid": item.newsletter_id,
            "legacy_guid": legacy_url(item.newsletter_id),
            "pubDate": item.pub_date,
            "title": post["title"] or item.title,
            "description": item.description,
        }

        size_kb = len(json.dumps(payload)) / 1024
        if size_kb > 95:
            print(f"[send_newsletter]   WARNING: payload is {size_kb:.1f}KB, "
                  f"Gmail may clip emails over ~102KB.", file=sys.stderr)

        if cfg.dry_run:
            out = REPO_ROOT / "emails" / "_preview" / f"{slugify(item.newsletter_id)}.html"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(html_out, encoding="utf-8")
            print(f"[send_newsletter]   DRY_RUN: wrote preview to {out}")
            # Still record as "sent" so the caller's workflow matches steady-state
            # behaviour, but ONLY for dry runs that set DRY_RUN_RECORD=1.
            if os.environ.get("DRY_RUN_RECORD") == "1":
                record_sent(cfg.marker_file, item.newsletter_id)
            continue

        try:
            resp = post_to_apps_script(cfg, payload)
        except Exception as err:
            print(f"[send_newsletter]   POST failed: {err}", file=sys.stderr)
            any_failed = True
            continue

        if not resp.get("ok"):
            print(f"[send_newsletter]   Apps Script rejected: {resp}", file=sys.stderr)
            # Actionable hints for the common misconfigurations that
            # produce a well-formed !ok response. bad_signature is
            # almost always a secret-mismatch between the Actions secret
            # (NEWSLETTER_HMAC_SECRET) and the Apps Script Script
            # Property (HMAC_SECRET), they share one key and must be
            # byte-identical. from_email_not_sendable means someone
            # removed the "Send mail as" alias in Gmail settings.
            err = str(resp.get("error", ""))
            if err == "bad_signature":
                print(
                    "[send_newsletter]   HINT: GitHub Actions secret "
                    "NEWSLETTER_HMAC_SECRET does not match the Apps "
                    "Script property HMAC_SECRET. Both must be the SAME "
                    "value (output of `openssl rand -hex 32`). Copy one "
                    "side to the other, redeploy the Apps Script (Deploy "
                    "→ Manage deployments → ✏️ → New version), and re-run.",
                    file=sys.stderr,
                )
            elif err.startswith("from_email_not_sendable"):
                print(
                    "[send_newsletter]   HINT: the Gmail account that "
                    "owns the Apps Script can't send as FROM_EMAIL. Go "
                    "to Gmail settings → Accounts and Import → \"Send "
                    "mail as\" on the owner account and verify that "
                    "address. Then curl ?action=health to confirm.",
                    file=sys.stderr,
                )
            any_failed = True
            continue

        # The Apps Script found nobody to send to and did not mark the lesson
        # as sent. A list that reads as empty is far more often a Sheet that
        # could not be read than a newsletter with no readers, so this is a
        # failure: the guid is not recorded, and the next run tries again.
        if resp.get("no_recipients"):
            print("[send_newsletter]   NO RECIPIENTS: the Apps Script found no "
                  "confirmed subscriber. The lesson was not sent and is not "
                  "marked as sent. Check the subscriber sheet (run ?action=health).",
                  file=sys.stderr)
            any_failed = True
            continue

        sent_count = int(resp.get("sent", 0) or 0)
        failed_count = int(resp.get("failed", 0) or 0)
        total_sent += sent_count
        total_failed += failed_count

        # Partial responses mean Apps Script ran out of its 5-minute budget
        # and has persisted a per-guid `send_progress:<guid>` marker. The
        # idempotency marker (`sent_guid:<guid>`) has NOT been written yet.
        # If we recorded the guid in .last-sent-guid.txt here, the workflow
        # would never retry and the remaining subscribers would silently
        # never get the email. Skip recording and flag as failure so the
        # next workflow run picks up where this one left off.
        if resp.get("partial"):
            stopped = str(resp.get("stopped", ""))
            waiting = int(resp.get("retry_waiting", 0) or 0)
            print(
                f"[send_newsletter]   PARTIAL: sent={sent_count} failed={failed_count}"
                + (f" stopped={stopped}" if stopped else "")
                + (f" retry_waiting={waiting}" if waiting else "")
                + "; NOT marked, the next run resumes it.",
                file=sys.stderr,
            )
            if stopped in QUIET_STOPS:
                # Planned: a reader or two wait a while before they are tried
                # again. Not an alert, unless someone was given up on.
                continue
            total_partial += 1
            if stopped:
                stops.append(stopped)
            any_failed = True
            continue

        record_sent(cfg.marker_file, item.newsletter_id)
        print(f"[send_newsletter]   sent={sent_count} failed={failed_count}")

    # Emit step outputs so the workflow can make smart decisions about
    # failure notification without re-parsing stderr.
    _write_gh_output({
        "any_failed": "1" if any_failed else "0",
        "total_sent": str(total_sent),
        "total_failed": str(total_failed),
        "total_partial": str(total_partial),
        "posts_attempted": str(len(pending)),
        "stopped": ",".join(stops),
        "expired": str(len(too_old)),
    })

    return 2 if any_failed else 0


def _write_gh_output(kv: dict[str, str]) -> None:
    """
    Append key=value pairs to the file pointed to by $GITHUB_OUTPUT, which
    is how GitHub Actions reads step outputs. No-op if the env var isn't
    set (local runs, DRY_RUN, manual invocations). Uses the documented
    heredoc form so values with newlines would survive if we ever emit
    any, though we don't today.
    """
    out_path = os.environ.get("GITHUB_OUTPUT", "").strip()
    if not out_path:
        return
    try:
        with open(out_path, "a", encoding="utf-8") as fh:
            for k, v in kv.items():
                if "\n" in v:
                    fh.write(f"{k}<<__END__\n{v}\n__END__\n")
                else:
                    fh.write(f"{k}={v}\n")
    except OSError as err:
        print(f"[send_newsletter] could not write GITHUB_OUTPUT: {err}", file=sys.stderr)


def slugify(s: str) -> str:
    return re.sub(r"[^a-z0-9-]+", "-", s.lower()).strip("-") or "post"


if __name__ == "__main__":
    sys.exit(main())
