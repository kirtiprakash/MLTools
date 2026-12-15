#!/usr/bin/env python3
"""Viewport and touch-oriented QA for the published course and its resource pages.
Emulation checks browser engines and CSS viewport sizes, not physical devices.
"""
import argparse
import json
import pathlib
import re
import time
from site_audit import ROOT, OUT, PAGES, server, check_links

LABS = set(["intelligence","data-splitting","knn","linear-regression","logistic-regression","bayesian-learning","classification-evaluation","regularisation","decision-trees","ensemble-learning","svm","gaussian-processes","clustering","probabilistic-clustering","dimensionality-reduction","anomaly-detection","graph-learning","probabilistic-graphical-models","probabilistic-networks","hidden-markov-models","time-series","causal-inference","neural-networks","convolutional-learning","neural-sequences","transformers","representation-learning","knowledge-graphs","generative-models","foundation-models","knowledge-grounded-ai","optimisation","reinforcement-learning","data-ethics-privacy","model-comparison"])
VIEWPORTS = [(320, 568), (360, 800), (375, 667), (390, 844), (430, 932), (768, 1024), (844, 390)]
OVERFLOW = """(requested) => {
 const de=document.documentElement, width=de.scrollWidth;
 const visible=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
 const contained=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){if(['auto','scroll','hidden','clip'].includes(getComputedStyle(p).overflowX)&&p.clientWidth>0)return true}return false};
 const offenders=[...document.querySelectorAll('body *')].filter(e=>visible(e)&&e.getBoundingClientRect().right>requested+3&&!contained(e)&&!e.closest('.skip')).slice(0,12).map(e=>({tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className.slice(0,120):'',right:Math.round(e.getBoundingClientRect().right)}));
 return {requested,width,innerWidth,offenders};
}"""
def run():
    from playwright.sync_api import sync_playwright
    ap=argparse.ArgumentParser()
    ap.add_argument("--engine",choices=["chromium","webkit"],required=True)
    ap.add_argument("--shard",type=int,default=0)
    ap.add_argument("--shards",type=int,default=1)
    args=ap.parse_args()
    prefix=f"{args.engine}-{args.shard}"
    output=OUT/f"mobile-{prefix}"
    output.mkdir(parents=True,exist_ok=True)
    results=[]
    missing,_=check_links()
    selected=PAGES[args.shard::args.shards]
    with server() as base,sync_playwright() as p:
        browser=getattr(p,args.engine).launch(headless=True)
        for name in selected:
            for width,height in VIEWPORTS:
                # Actual mobile/touch emulation for both engines, not only window resizing.
                context=browser.new_context(viewport={"width":width,"height":height},is_mobile=True,has_touch=True,device_scale_factor=1,accept_downloads=True,reduced_motion="reduce")
                page=context.new_page()
                page.set_default_timeout(7000)
                errors=[]; checks=[]; overflow=[]
                page.on("pageerror",lambda error:errors.append("JS: "+str(error)))
                page.on("response",lambda r:errors.append("HTTP "+str(r.status)+" "+r.url) if r.url.startswith(base) and r.status>=400 else None)
                # Assess the local teaching experience; external counters and optional links are not needed.
                context.route("**/*",lambda route:route.continue_() if route.request.url.startswith(base) else route.abort())
                def check(ok,label):
                    if not ok: errors.append(label)
                    else: checks.append(label)
                def measure(label):
                    value=page.evaluate(OVERFLOW,width)
                    if value["width"]>width+3 or value["innerWidth"]>width+3:
                        value["section"]=label;overflow.append(value)
                        errors.append(f"{label}: document width {value['width']}, viewport {value['innerWidth']}, expected {width}")
                try:
                    response=page.goto(base+name+".html",wait_until="domcontentloaded",timeout=30000)
                    if name=="machine-learning-in-motion":
                        page.wait_for_url("**/intelligence.html?experiment=gallery#experiments",wait_until="load")
                    check(response is not None and response.ok,"Page response")
                    check(page.locator("h1").count()==1,"One page title")
                    if name in {"index", "atlas", "resources", "ml-stories", "about", "feedback"}:
                        active=page.locator("header [data-header-tabs] a[aria-current=page]")
                        check(active.evaluate("""a=>{
                            const r=a.getBoundingClientRect(), bar=a.parentElement.getBoundingClientRect();
                            return r.left>=bar.left-1 && r.right<=bar.right+1 && r.height>=44;
                        }"""),"Current tab visible and touch sized")
                        drawer=page.locator("#ml-sidebar")
                        check(drawer.is_hidden(),"Section drawer initially closed")
                        page.locator(".ml-sidebar-toggle").tap()
                        heading=drawer.locator(".ml-sidebar-heading:visible")
                        check(heading.text_content()==active.text_content(),"Sidebar matches active tab")
                        check(drawer.evaluate("el=>el.scrollWidth<=el.clientWidth+1"),"Sidebar fits screen")
                        drawer.locator(".ml-sidebar-close").tap()
                        check(drawer.is_hidden(),"Section drawer closes")
                    if name in LABS:
                        page.wait_for_function("Boolean(window.MLToolsLabPath?.units?.length)")
                        units=page.evaluate("window.MLToolsLabPath.units")
                        check(len(set(u["group"] for u in units))==5,"Five learning sections")
                        check(page.locator("#ml-path-select").is_visible(),"Activity selector visible")
                        check(page.locator("#ml-sidebar").is_hidden(),"Drawer initially closed")
                        # Tap native sidebar controls, not a scripted class toggle.
                        toggle=page.locator(".ml-sidebar-toggle")
                        if toggle.count():
                            toggle.tap()
                            page.locator("#ml-sidebar").wait_for(state="visible")
                            check(toggle.get_attribute("aria-expanded")=="true","Touch opens drawer")
                            page.locator(".ml-sidebar-close").tap()
                            page.locator("#ml-sidebar").wait_for(state="hidden")
                            check(toggle.get_attribute("aria-expanded")=="false","Touch closes drawer")
                        check(page.locator("#ml-path-select").evaluate("(e)=>parseFloat(getComputedStyle(e).fontSize)>=16&&e.getBoundingClientRect().height>=44"),"Readable activity selector and touch size")
                        check(page.locator(".ml-path-reading").evaluate("(e)=>e.getBoundingClientRect().height>=44"),"Reading toggle touch size")
                        sample=units if width==390 else [next(u for u in units if u["group"]==g) for g in range(5)]
                        touched_slider=False
                        for u in sample:
                            page.locator("#ml-path-select").select_option(u["id"])
                            page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
                            check(page.locator("#ml-six-folds > .ml-six-fold:visible").count()==1,"One focused activity")
                            measure(u["id"])
                            if width==390 and u["group"]==1 and not touched_slider:
                                sliders=page.locator("#ml-six-folds input[type=range]:visible:enabled")
                                if sliders.count():
                                    slider=sliders.first
                                    slider.scroll_into_view_if_needed()
                                    rect=slider.bounding_box()
                                    before=slider.input_value()
                                    slider.tap(position={"x":max(2,rect["width"]*(.2 if float(before or 0)>float(slider.get_attribute("min") or 0) else .8)),"y":rect["height"]/2})
                                    touched_slider=True
                                    checks.append("Range control tapped")
                            if width==390 and u["group"] in [0,1,2] and u==next(v for v in units if v["group"]==u["group"]):
                                page.screenshot(path=str(output/f"{name}-{width}-section-{u['group']+1}.png"),animations="disabled",timeout=15000)
                        first=next(u for u in units if u["group"]==0)
                        page.locator("#ml-path-select").select_option(first["id"])
                        check(page.locator("#ml-lab-at-a-glance").is_visible(),"Overview visible")
                        page.locator(".ml-path-reading").tap()
                        check(page.locator("#ml-six-folds > .ml-six-fold:visible").count()==5,"Reading mode")
                        measure("Reading mode")
                        page.locator(".ml-path-reading").tap()
                        check(page.locator("#ml-six-folds > .ml-six-fold:visible").count()==1,"Return to focused mode")
                        if width==390:
                            quiz=next(u for u in units if u["group"]==4)
                            page.locator("#ml-path-select").select_option(quiz["id"])
                            first_answer=page.locator("form[data-ml-quiz] label:has(input[type=radio]):visible").first
                            if first_answer.count():
                                first_answer.tap()
                                check(first_answer.locator("input").is_checked(),"Quiz answer touch selection")
                        if name=="model-comparison" and width==390:
                            page.locator("#ml-path-select").select_option("comparison")
                            page.locator("#cap-models input").evaluate_all("nodes=>nodes.forEach(e=>{e.checked=['majority','knn'].includes(e.value);e.dispatchEvent(new Event('change',{bubbles:true}))})")
                            page.locator("#cap-size").select_option(".25")
                            page.locator("#cap-run").tap()
                            page.locator("#cap-results").wait_for(state="visible",timeout=60000)
                            check(page.locator("#cap-table tbody tr").count()==2,"Mobile model comparison")
                            measure("Research results")
                            page.locator("#ml-path-select").select_option("research-notebook")
                            with page.expect_download(timeout=15000) as download:
                                page.locator("#research-export-json").tap()
                            check(download.value.suggested_filename=="mltools-research.json","Research JSON export")
                    else:
                        measure("Page")
                        if name=="experiments" and width==390:
                            for route in ("gallery","challenge","quiz"):
                                page.goto(base+"experiments.html#"+route,wait_until="domcontentloaded")
                                page.wait_for_function("document.querySelector('main h2')!==null")
                                check(page.locator("nav a[aria-current='page']").count()>=1,"Gallery route "+route)
                                measure("Gallery "+route)
                        if width==390:
                            page.screenshot(path=str(output/f"{name}-{width}.png"),animations="disabled",timeout=15000)
                except Exception as exc:
                    errors.append("Exception: "+str(exc).splitlines()[0])
                finally:
                    if errors:
                        try:page.screenshot(path=str(output/f"{name}-{width}-failure.png"),animations="disabled",timeout=5000)
                        except Exception:pass
                    context.close()
                result={"page":name,"engine":args.engine,"width":width,"height":height,"checks":len(checks),"errors":sorted(set(errors)),"overflow":overflow}
                results.append(result)
                print(json.dumps(result),flush=True)
        browser.close()
    report={"engine":args.engine,"shard":args.shard,"pages":len(selected),"viewports":len(results),"link_errors":missing,"results":results}
    (output/"report.json").write_text(json.dumps(report,indent=2))
    print("MOBILE SUMMARY",json.dumps({"engine":args.engine,"shard":args.shard,"viewports":len(results),"clean":sum(not x["errors"] for x in results),"link_errors":len(missing)}),flush=True)
    return int(bool(missing or any(r["errors"] for r in results)))

if __name__=="__main__":
    raise SystemExit(run())
