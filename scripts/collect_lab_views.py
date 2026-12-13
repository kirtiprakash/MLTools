"""Read the public badges without adding visits. Only aggregate counts are saved."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import sys
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET


def laboratories():
    # The course sidebar is the canonical list. Roadmap entries aren't labs.
    src = (Path(__file__).resolve().parents[1] / "ml-sidebar.js").read_text()
    groups, _ = json.JSONDecoder().raw_decode(src.split("const groups=", 1)[1])
    ids = [lab["url"][:-5] for part in groups for lab in part["labs"]
           if re.fullmatch(r"[a-z0-9-]+\.html", lab["url"])]
    if not ids or len(set(ids)) != len(ids):
        raise ValueError("Missing or duplicate laboratory IDs")
    return ids


def parse_badge(svg):
    root = ET.fromstring(svg)
    if root.tag.split("}")[-1] != "svg":
        raise ValueError("Expected SVG")
    # SVG badges repeat their text for the drop shadow.
    words = {''.join(t.itertext()).strip() for t in root.iter()
             if t.tag.split("}")[-1] == "text"}
    values = {int(t) for t in words if re.fullmatch(r"[0-9]{1,15}", t)}
    if "Views" not in words or len(values) != 1:
        raise ValueError("No numeric view badge")
    return values.pop()


def read_counter(lab):
    query = urlencode({"page_id": "kirtiprakash.MLTools." + lab,
                       "left_text": "Views", "query_only": "true"})
    req = Request("https://visitor-badge.laobi.icu/badge?" + query,
                  headers={"User-Agent": "MLTools/1.0 (+https://kirtiprakash.github.io/MLTools/about.html)"})
    try:
        with urlopen(req, timeout=12) as resp:
            return parse_badge(resp.read(32768))
    except (OSError, ValueError, ET.ParseError) as error:
        print(f"{lab}: {error}", file=sys.stderr)
        return None


def collect(previous):
    ids = laboratories()
    with ThreadPoolExecutor(max_workers=4) as pool:
        counts = dict(zip(ids, pool.map(read_counter, ids)))
    missing = [lab for lab, n in counts.items() if n is None]
    if len(missing) == len(ids):
        raise RuntimeError("No counters available. Keeping the previous snapshot.")
    # The release snapshot has verified counts for existing counters and a
    # starting value of zero for the eighteen newly instrumented labs.
    initial = json.loads((Path(__file__).resolve().parents[1] / "lab-views-initial.json").read_text())
    for lab in missing:
        last = previous.get("views", {}).get(lab)
        counts[lab] = initial["views"].get(lab) if last is None else last
    known = [n for n in counts.values() if n is not None]
    print(f"{len(known)}/{len(ids)} available, {len(missing)} not refreshed, {sum(known)} views")
    print(json.dumps(counts, sort_keys=True))
    return {"updated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "views": counts, "unrefreshed": missing}


if __name__ == "__main__":
    target = Path(sys.argv[1])
    data = collect(json.loads(target.read_text()) if target.exists() else {})
    target.write_text(json.dumps(data, indent=2) + "\n")
