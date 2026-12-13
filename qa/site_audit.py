#!/usr/bin/env python3
"""MLTools QA: real Chromium rendering, local links and notebook execution."""
import argparse
import concurrent.futures
import contextlib
import http.server
import json
import os
import pathlib
import re
import threading
import time
import traceback
from urllib.parse import urlsplit, unquote
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "qa-output"
OUT.mkdir(exist_ok=True)
PAGES = [
    "about",
    "anomaly-detection",
    "atlas",
    "bayesian-learning",
    "calculus-odes",
    "causal-inference",
    "classification-evaluation",
    "clustering",
    "convolutional-learning",
    "curriculum-roadmap",
    "data-ethics-privacy",
    "data-splitting",
    "datasets",
    "decision-trees",
    "dimensionality-reduction",
    "discrete-mathematics",
    "ensemble-learning",
    "experiments",
    "feedback",
    "foundation-models",
    "gaussian-processes",
    "generative-models",
    "graph-learning",
    "handbook",
    "hidden-markov-models",
    "index",
    "information-theory",
    "intelligence",
    "knn",
    "knowledge-graphs",
    "knowledge-grounded-ai",
    "linear-algebra",
    "linear-regression",
    "logistic-regression",
    "machine-learning-in-motion",
    "mathematical-optimisation",
    "ml-stories",
    "model-comparison",
    "neural-networks",
    "neural-sequences",
    "notation",
    "optimisation",
    "probabilistic-clustering",
    "probabilistic-graphical-models",
    "probabilistic-networks",
    "probability",
    "python-foundations",
    "references",
    "regularisation",
    "reinforcement-learning",
    "representation-learning",
    "resources",
    "statistics-inference",
    "svm",
    "time-series",
    "transformers"
]
# The gallery is a client-side router; these routes are exercised in mobile_audit.py.
DYNAMIC_ROUTES = {"experiments.html": {"gallery", "challenge", "quiz"}}

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.ids = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.append(attrs["id"])
        for key in ("href", "src"):
            if key in attrs:
                self.links.append(attrs[key])

def check_links():
    parsed = {}
    def parse(path):
        if path not in parsed:
            p = Links()
            p.feed(path.read_text(encoding="utf-8"))
            parsed[path] = p
        return parsed[path]
    missing = []
    notebooks = set()
    for name in PAGES:
        file = ROOT / (name + ".html")
        if not file.exists():
            missing.append({"page": name, "error": "Missing page"})
            continue
        p = parse(file)
        for link in p.links:
            u = urlsplit(link)
            if u.scheme or u.netloc or link.startswith("//"):
                if "colab.research.google.com/github/kirtiprakash/MLTools/blob/" in link:
                    match = re.search(r"/blob/[^/]+/(notebooks/[^?#]+\.ipynb)", link)
                    if match:
                        target = ROOT / unquote(match.group(1))
                        notebooks.add(target)
                        if not target.exists():
                            missing.append({"page":name,"link":link,"error":"Missing Colab source"})
                continue
            target = (file.parent / unquote(u.path)).resolve() if u.path else file
            if target.is_dir():
                target = target / "index.html"
            if not target.exists():
                missing.append({"page":name,"link":link,"error":"Missing local target"})
            elif u.fragment and target.suffix == ".html" and unquote(u.fragment) not in parse(target).ids and unquote(u.fragment) not in DYNAMIC_ROUTES.get(target.name, set()):
                missing.append({"page":name,"link":link,"error":"Missing anchor"})
            if target.suffix == ".ipynb":
                notebooks.add(target)
        duplicates = sorted({i for i in p.ids if p.ids.count(i) > 1})
        if duplicates:
            missing.append({"page":name,"error":"Duplicate HTML IDs","ids":duplicates})
    return missing, notebooks

@contextlib.contextmanager
def server():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(ROOT), **kwargs)
        def log_message(self, *args):
            pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Quiet)
    thread = threading.Thread(target=srv.serve_forever, daemon=True)
    thread.start()
    try:
        yield "http://127.0.0.1:" + str(srv.server_port) + "/"
    finally:
        srv.shutdown()
        srv.server_close()

def check_gallery(page, controls):
    # Each route replaces the main element's children. Reacquire each tile
    # from the gallery and check its plot, reset control and return link.
    tiles = page.locator("main a.tile")
    routes = tiles.evaluate_all("items => items.map(a => a.hash)")
    if len(set(routes)) != 9 or len(routes) != 9:
        raise AssertionError("Expected nine distinct gallery experiments")
    for i, route in enumerate(routes):
        tiles.nth(i).click()
        page.wait_for_url("**/experiments.html" + route)
        page.locator("main #plot").wait_for(state="visible")
        page.locator("main #reset").click()
        page.locator('main .pager a[href="#gallery"]').click()
        tiles.nth(i).wait_for(state="visible")
        controls.append(route)
    for tab in ("challenge-link", "quiz-link", "home"):
        page.locator("#" + tab).click()
        page.locator("#" + tab + "[aria-current=page]").wait_for(state="visible")
        page.locator("main h2").first.wait_for(state="visible")
        controls.append(tab)

def browser_audit(shard=0, shards=1):
    selected = PAGES[shard::shards]
    from playwright.sync_api import sync_playwright
    missing, _ = check_links()
    results = []
    screens = OUT / "screenshots"
    screens.mkdir(exist_ok=True)
    with server() as base, sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        for name in selected:
            for width, height, device in [(1440, 1000, "desktop"), (390, 844, "mobile")]:
                page = browser.new_page(viewport={"width":width,"height":height}, device_scale_factor=1, is_mobile=device == "mobile", has_touch=device == "mobile")
                page.set_default_timeout(5000)
                errors = []
                controls = []
                page.on("pageerror", lambda error: errors.append("JS: " + str(error)))
                page.on("response", lambda response: errors.append("HTTP " + str(response.status) + " " + response.url) if response.url.startswith(base) and response.status >= 400 else None)
                page.on("requestfailed", lambda req: errors.append("Local request failed: "+req.url+" "+str(req.failure)) if req.url.startswith(base) and req.failure != "net::ERR_ABORTED" else None)
                try:
                    response = page.goto(base+name+".html", wait_until="load", timeout=45000)
                    page.wait_for_timeout(400)
                    page.evaluate("() => window.MLToolsLabPath?.setReading(true)")
                    if not response or not response.ok:
                        errors.append("Navigation unsuccessful")
                    page.screenshot(path=str(screens / (name+"-"+device+".png")), timeout=30000, full_page=True, animations="disabled")
                    initial = page.evaluate("({title:document.title, headings:[...document.querySelectorAll('h1')].map(e=>e.textContent), width:document.documentElement.scrollWidth, viewport:innerWidth})")
                    if initial["width"] > width + 5:
                        errors.append("Horizontal document overflow: "+str(initial["width"]-width)+" px")
                    if not initial["headings"]:
                        errors.append("Missing h1")
                    # Exercise each initially visible range/select with one changed valid value.
                    items = page.locator("input[type=range], select:not(#ml-path-select)").all()
                    for el in items:
                        try:
                            if not el.is_visible() or not el.is_enabled():
                                continue
                            info = el.evaluate("(e)=>({id:e.id, tag:e.tagName, value:e.value, min:e.min, max:e.max, step:e.step, options:e.options?[...e.options].filter(o=>!o.disabled).map(o=>o.value):[]})")
                            if info["tag"] == "SELECT":
                                alt = next((x for x in info["options"] if x != info["value"]), None)
                                if alt is None:
                                    continue
                                el.select_option(alt, timeout=3000)
                            else:
                                el.evaluate("(e)=>{let old=e.value; e.stepUp(); if(e.value===old)e.stepDown(); e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true}));}")
                            controls.append(info["id"] or info["tag"])
                        except Exception as exc:
                            errors.append("Control interaction: "+str(exc).splitlines()[0])
                    # Exercise chapter navigation and representative non-destructive actions.
                    selectors = ["[data-ml-jump]", "a[href^='#']:not(.skip)", "button"]
                    if name == "experiments":
                        check_gallery(page, controls)
                        selectors = []
                    for sel in selectors:
                        checked=0
                        for el in page.locator(sel).all():
                            try:
                                if not el.is_visible() or not el.is_enabled():
                                    continue
                                label = (el.inner_text(timeout=1500) or "").strip()
                                if sel.startswith("a[") and not re.search(r"experiment|projection|PCA|section|learning|next|chapter|lab|intuit|curve",label,re.I):
                                    continue
                                if sel == "button" and (not re.search(r"reset|next|run experiment|run search|compare|reconstruct|flatten|new example|play|pause|restart",label,re.I) or re.search(r"test|reveal|download|export|copy|holdout",label,re.I)):
                                    continue
                                if el.evaluate("(e)=>Boolean(e.closest(\"#ml-path-strip,.ml-path-controls,#ml-sidebar,.ml-focus-exit\"))"):
                                    continue
                                el.scroll_into_view_if_needed(timeout=5000)
                                el.click(timeout=5000)
                                checked+=1
                                controls.append(label[:80] or sel)
                                if checked>=8:
                                    break
                            except Exception as exc:
                                errors.append("Action interaction ["+sel+"; "+str(locals().get("label", ""))[:80]+"]: "+str(exc).splitlines()[0])
                    page.wait_for_timeout(200)
                    if device == "desktop":
                        page.screenshot(path=str(screens / (name+"-interacted.png")), timeout=30000, full_page=True, animations="disabled")
                except Exception as exc:
                    errors.append("Browser audit: "+str(exc).splitlines()[0])
                finally:
                    page.close()
                result={"page":name,"device":device,"controls":len(controls),"errors":sorted(set(errors))}
                results.append(result)
                print(json.dumps(result), flush=True)
        browser.close()
    report={"pages":len(selected),"viewports":len(results),"link_errors":missing,"results":results}
    (OUT/"browser-report.json").write_text(json.dumps(report,indent=2))
    for problem in missing:
        print("LINK ERROR:", json.dumps(problem), flush=True)
    print("BROWSER SUMMARY:",json.dumps({"viewports":len(results),"clean":sum(not r["errors"] for r in results),"link_errors":len(missing)}),flush=True)
    return int(bool(missing or any(r["errors"] for r in results)))

def run_one(path):
    import nbformat
    from nbclient import NotebookClient
    start = time.monotonic()
    rel = str(path.relative_to(ROOT))
    result = {"notebook":rel}
    try:
        nb = nbformat.read(path,as_version=4)
        nbformat.validate(nb)
        result["code_cells"] = sum(c.cell_type=="code" for c in nb.cells)
        # Preserve the author's Run All behavior. Do not uncomment optional cells or reveal holdouts.
        client = NotebookClient(nb,timeout=240,kernel_name="python3",resources={"metadata":{"path":str(path.parent)}},allow_errors=False)
        client.execute()
        result["executed_code_cells"] = sum(c.cell_type=="code" and c.execution_count is not None for c in nb.cells)
        result["status"] = "passed"
        dest=OUT/"executed"/path.name
        dest.parent.mkdir(exist_ok=True)
        nbformat.write(nb,dest)
    except Exception as exc:
        result["status"]="failed"
        result["error"]=str(exc)[-10000:]
    result["seconds"]=round(time.monotonic()-start,1)
    print(json.dumps(result),flush=True)
    return result

def notebook_audit(shard, shards):
    _, linked = check_links()
    paths=sorted(set((ROOT/"notebooks").glob("*.ipynb")) | linked)
    selected=paths[shard::shards]
    print("NOTEBOOK INVENTORY:",json.dumps([str(p.relative_to(ROOT)) for p in paths]),flush=True)
    results=[run_one(p) for p in selected]
    (OUT/f"notebooks-{shard}.json").write_text(json.dumps(results,indent=2))
    print("NOTEBOOK SUMMARY:",json.dumps({"shard":shard,"selected":len(results),"passed":sum(r["status"]=="passed" for r in results)}),flush=True)
    return int(any(r["status"]!="passed" for r in results))

if __name__=="__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("mode",choices=["browser","notebooks"])
    ap.add_argument("--shard",type=int,default=0)
    ap.add_argument("--shards",type=int,default=1)
    args=ap.parse_args()
    raise SystemExit(browser_audit(args.shard,args.shards) if args.mode=="browser" else notebook_audit(args.shard,args.shards))
