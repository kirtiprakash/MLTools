/* Shared chapter navigator. Never changes the hash for supplementary resources. */
(()=>{"use strict";
const routeWeeks=new Set(["06","09","11"]);
function jump(id){const el=document.getElementById(id);if(!el)return;
let parent=el.closest("details");if(parent)parent.open=true;
if(routeWeeks.has(document.body.dataset.mlWeek)&&el.hidden){const link=Array.from(document.querySelectorAll("nav a[href^='#']")).find(a=>a.getAttribute("href")==="#"+id);if(link){const panel=link.closest("details");if(panel)panel.open=true;link.click();return}}
el.scrollIntoView({block:"start",behavior:"auto"});
const h=el.querySelector("h2,summary");if(h){if(!h.hasAttribute("tabindex"))h.tabIndex=-1;h.focus({preventScroll:true})}
}
document.querySelectorAll("[data-ml-jump]").forEach(b=>b.addEventListener("click",()=>jump(b.dataset.mlJump)));
const split=document.getElementById("ml-split-csv");
if(split)split.onclick=()=>{let rows=["dataset,record_id,partition,original_label"];for(let [name,raw] of Object.entries(window.TREE_DATA)){let records=raw.map((r,i)=>({id:i+1,y:r.at(-1)})),parts=window.MLBenchmark.partition(records,r=>r.y);parts.forEach((p,i)=>p.forEach(r=>rows.push([name,r.id,["train","validation","test"][i],r.y].join(","))))}let url=URL.createObjectURL(new Blob([rows.join("\n")],{type:"text/csv;charset=utf-8"})),a=document.createElement("a");a.href=url;a.download="mltools-partitions-seed-2026.csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();