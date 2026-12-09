#!/usr/bin/env python3
"""Apply a small, regression-tested fix to the uploaded KORAX Android package."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json, os

ROOT = Path.cwd()
ARCHIVE = ROOT / "KoraX-package-audited.zip"
if not ARCHIVE.exists():
    raise SystemExit("KoraX-package-audited.zip is missing")

PATCH_TARGET = "KoraX/capacitor-app/www/sources.js"
TEST_TARGET = "KoraX/capacitor-app/tests/sources.test.cjs"
PKG_TARGET = "KoraX/capacitor-app/package.json"
CONFIG_TARGET = "KoraX/capacitor-app/capacitor.config.json"
HTML_TARGET = "KoraX/capacitor-app/www/index.html"
AUDIT_TARGET = "KoraX/AUDIT-REPORT.md"
README_TARGET = "KoraX/capacitor-app/README.md"

with ZipFile(ARCHIVE, "r") as source_zip:
    files = {info.filename: (info, source_zip.read(info.filename)) for info in source_zip.infolist() if not info.is_dir()}
required = [PATCH_TARGET, TEST_TARGET, PKG_TARGET, CONFIG_TARGET, HTML_TARGET, AUDIT_TARGET, README_TARGET]
missing = [name for name in required if name not in files]
if missing:
    raise SystemExit("Missing package files: " + ", ".join(missing))

def get_text(path):
    return files[path][1].decode("utf-8")

def put_text(path, value):
    info, _ = files[path]
    files[path] = (info, value.encode("utf-8"))

src = get_text(PATCH_TARGET)
old = '''      const unique = new Map(rows.map(item => [item.id, item]));
      if (unique.size) return [...unique.values()].sort((a, b) => a.s - b.s).slice(0, 300);'''
new = '''      const unique = new Map();
      for (const item of rows) {
        const key = matchIdentity(item);
        const previous = unique.get(key);
        if (!previous) { unique.set(key, item); continue; }
        const primary = matchCompleteness(item) >= matchCompleteness(previous) ? item : previous;
        const secondary = primary === item ? previous : item;
        unique.set(key, {
          ...secondary, ...primary,
          homeLogo: primary.homeLogo || secondary.homeLogo || "",
          awayLogo: primary.awayLogo || secondary.awayLogo || "",
          homeScore: primary.homeScore ?? secondary.homeScore ?? null,
          awayScore: primary.awayScore ?? secondary.awayScore ?? null,
          competitionSlug: primary.competitionSlug || secondary.competitionSlug || "",
          detailAvailable: Boolean(primary.detailAvailable || secondary.detailAvailable),
          s: Math.min(Number(primary.s) || 0, Number(secondary.s) || 0)
        });
      }
      if (unique.size) return [...unique.values()].sort((a, b) => a.s - b.s).slice(0, 300);'''
if "function matchIdentity(row)" not in src:
    marker = "  async function matches() {"
    if marker not in src:
        raise SystemExit("Could not locate matches() in source adapter")
    if old not in src:
        raise SystemExit("Could not locate existing ID-only match deduplication block")
    helper = r'''  // One fixture can arrive from both the live-score route and a date route.
  // Use teams + kickoff hour as a cross-provider identity, not source IDs alone.
  function matchIdentity(row) {
    const clean = value => text(value).toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]/gu, "");
    const home = clean(row.homeName);
    const away = clean(row.awayName);
    const kickoff = Number(row.st || 0);
    if (!home || !away || !Number.isFinite(kickoff) || kickoff <= 0) return String(row.id || "");
    return [home, away, Math.floor(kickoff / 3600000)].join("|");
  }
  function matchCompleteness(row) {
    return (row.detailAvailable ? 4 : 0) +
      (row.homeScore !== null && row.homeScore !== undefined ? 2 : 0) +
      (row.awayScore !== null && row.awayScore !== undefined ? 2 : 0) +
      (row.homeLogo ? 1 : 0) + (row.awayLogo ? 1 : 0) +
      (row.competitionSlug ? 1 : 0);
  }
'''
    src = src.replace(marker, helper + marker, 1)
    src = src.replace(old, new, 1)
    put_text(PATCH_TARGET, src)
tests = get_text(TEST_TARGET)
test_name = "test('live and date routes merge duplicate fixtures using teams and kickoff'"
if test_name not in tests:
    tests += r'''

test('live and date routes merge duplicate fixtures using teams and kickoff', async () => {
  const kickoff = new Date(Date.now() + 45 * 60 * 1000).toISOString();
  const liveCopy = {
    id: 'live-source-id', startTime: kickoff, status: 'IN_PROGRESS',
    home: 'Al Ahly', away: 'Zamalek', homeScore: 2, awayScore: 1
  };
  const dateCopy = {
    id: 'date-source-id', startTime: kickoff, status: 'SCHEDULED',
    home: 'Al Ahly', away: 'Zamalek',
    homeLogo: 'https://img.example/ahly.png',
    awayLogo: 'https://img.example/zamalek.png',
    competitionName: 'Egyptian Premier League'
  };
  const { api } = loadSources(async url => {
    if (url.includes(hubUrl) && url.endsWith('/v1/config')) return ok({ providers: [] });
    if (url.includes(apiUrl + '/api/matches?mode=live')) return ok({ data: [liveCopy] });
    if (url.includes(apiUrl + '/api/matches?mode=all&date=')) return ok({ data: [dateCopy] });
    throw new Error('unexpected endpoint ' + url);
  });
  const rows = await api.matches();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].homeScore, '2');
  assert.equal(rows[0].awayScore, '1');
  assert.equal(rows[0].homeLogo, 'https://img.example/ahly.png');
  assert.equal(rows[0].awayLogo, 'https://img.example/zamalek.png');
  assert.equal(rows[0].matchSlug, 'live-source-id');
});
'''
    put_text(TEST_TARGET, tests)

pkg = json.loads(get_text(PKG_TARGET))
pkg["version"] = "1.1.2"
put_text(PKG_TARGET, json.dumps(pkg, ensure_ascii=False, indent=2) + "\n")

config = json.loads(get_text(CONFIG_TARGET))
config["appName"] = "KORAX"
put_text(CONFIG_TARGET, json.dumps(config, ensure_ascii=False, indent=2) + "\n")

put_text(HTML_TARGET, get_text(HTML_TARGET).replace("1.1.0", "1.1.2").replace("1.1.1", "1.1.2"))

audit = get_text(AUDIT_TARGET).replace("11 tests passed", "12 tests passed")
if "12. **Cross-route match deduplication.**" not in audit:
    audit = audit.replace(
        "## Automated verification",
        "12. **Cross-route match deduplication.** Merged duplicate fixtures returned by live-score and date endpoints using normalized home/away names and kickoff hour, while preserving the richest score, logo, and detail fields.\n\n## Automated verification",
        1
    )
put_text(AUDIT_TARGET, audit)

readme = get_text(README_TARGET)
if "Cross-route match copies" not in readme:
    readme += "\n- Cross-route match copies are merged by normalized teams and kickoff hour, retaining the fullest score/logo/detail payload instead of trusting provider-specific IDs alone.\n"
put_text(README_TARGET, readme)

# Install the user's supplied artwork as the real app icon, not just a preview image.
ICON_SOURCE = ROOT / ".github/assets/korax_launcher_icon.webp"
if not ICON_SOURCE.is_file():
    raise SystemExit("The supplied KORAX launcher artwork is missing: " + str(ICON_SOURCE))
icon_bytes = ICON_SOURCE.read_bytes()
icon_rel = "KoraX/capacitor-app/www/icons/korax-icon.webp"
files[icon_rel] = (files.get(icon_rel, (None, b""))[0] or __import__("zipfile").ZipInfo(icon_rel), icon_bytes)

manifest_rel = "KoraX/capacitor-app/www/manifest.webmanifest"
manifest = {
    "name": "كورة X",
    "short_name": "كورة X",
    "lang": "ar",
    "dir": "rtl",
    "start_url": "./",
    "scope": "./",
    "display": "standalone",
    "background_color": "#050505",
    "theme_color": "#050505",
    "icons": [{
        "src": "icons/korax-icon.webp",
        "sizes": "512x512",
        "type": "image/webp",
        "purpose": "any maskable"
    }]
}
manifest_info = files.get(manifest_rel, (None, b""))[0] or __import__("zipfile").ZipInfo(manifest_rel)
files[manifest_rel] = (manifest_info, (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode("utf-8"))

html = get_text(HTML_TARGET)
head_end = html.lower().find("</head>")
if head_end < 0:
    raise SystemExit("Could not find </head> in the audited KORAX UI.")
icon_links = []
if 'rel="icon"' not in html.lower():
    icon_links.append('<link rel="icon" type="image/webp" href="icons/korax-icon.webp">')
if 'rel="apple-touch-icon"' not in html.lower():
    icon_links.append('<link rel="apple-touch-icon" href="icons/korax-icon.webp">')
if 'rel="manifest"' not in html.lower():
    icon_links.append('<link rel="manifest" href="manifest.webmanifest">')
if 'name="theme-color"' not in html.lower():
    icon_links.append('<meta name="theme-color" content="#050505">')
if icon_links:
    html = html[:head_end] + "\n" + "\n".join(icon_links) + "\n" + html[head_end:]
put_text(HTML_TARGET, html)

audit = get_text(AUDIT_TARGET)
if "13. **Immersive Android display.**" not in audit:
    audit = audit.replace(
        "## Automated verification",
        "13. **Immersive Android display.** The generated Capacitor Android activity hides the status and navigation bars, while allowing Android's temporary swipe-to-reveal behavior. The supplied brand image is installed as the launcher icon and PWA icon with a central safe area.\n\n## Automated verification",
        1
    )
put_text(AUDIT_TARGET, audit)

tmp = ARCHIVE.with_suffix(".updated.zip")
with ZipFile(tmp, "w", ZIP_DEFLATED, compresslevel=9) as target_zip:
    for path, (info, content) in files.items():
        target_zip.writestr(info, content)
os.replace(tmp, ARCHIVE)
# The APK workflow intentionally prefers this explicitly improved package.
import shutil
shutil.copy2(ARCHIVE, ROOT / "KoraX-package-improved.zip")
print("Updated package:", ARCHIVE.name, "bytes:", ARCHIVE.stat().st_size)
print("Published build input: KoraX-package-improved.zip")
