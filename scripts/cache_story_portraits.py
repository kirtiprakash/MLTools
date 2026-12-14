#!/usr/bin/env python3
"""Optional local mirror of verified Commons portraits. Run from the repository.
No external network requests are required by readers once images are mirrored.
The original credited files are preserved; no image transformation is performed.
"""
from pathlib import Path
import json, re, time, urllib.request, urllib.parse, hashlib

ROOT = Path(__file__).resolve().parent.parent
manifest = json.loads((ROOT / "story-portraits.json").read_text(encoding="utf-8"))
page = ROOT / "ml-stories.html"
html = page.read_text(encoding="utf-8")
failures = []
for p in manifest["portraits"]:
    target = ROOT / p["local"]
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.exists():
        try:
            # A direct thumbnail is preferable; fall back to the Commons original.
            name = p["file"]
            h = hashlib.md5(name.encode("utf-8")).hexdigest()
            original = "https://upload.wikimedia.org/wikipedia/commons/" + h[0] + "/" + h[:2] + "/" + urllib.parse.quote(name)
            data = None
            for url in dict.fromkeys([p["remote"], original]):
                try:
                    req = urllib.request.Request(url, headers={"User-Agent": "MLTools educational portrait mirror (https://github.com/kirtiprakash/MLTools)"})
                    with urllib.request.urlopen(req, timeout=30) as resp:
                        if not resp.headers.get("Content-Type", "").startswith("image/"):
                            raise ValueError("Expected image response")
                        data = resp.read(20_000_001)
                        if len(data) > 20_000_000:
                            raise ValueError("Image exceeds 20 MB")
                    if not (data.startswith(b"\xff\xd8\xff") or data.startswith(b"\x89PNG\r\n\x1a\n")):
                        raise ValueError("Unexpected image format")
                    break
                except Exception as error:
                    data = None
                    print(f"{p['id']}: {error}")
            if data is None:
                raise RuntimeError("No valid image returned")
            target.write_bytes(data)
        except Exception as error:
            failures.append(p["id"])
            print(f"Skipped {p['id']}: {error}")
            continue
        time.sleep(1)
    # Only switch URLs after valid local files exist.
    tag = re.compile(r'(<img\b[^>]*\bsrc=")[^"]+("[^>]*\bdata-portrait="' + re.escape(p["id"]) + r'"[^>]*>)')
    html = tag.sub(lambda m: m.group(1) + p["local"] + m.group(2), html)
page.write_text(html, encoding="utf-8")
print(f"Portrait mirror complete; {len(failures)} skipped: {', '.join(failures)}")
