/* Execute repeated fits off the UI thread. No test evaluation. */
self.window=self;
importScripts("decision-tree-data.js","mltools-benchmark.js?v=1","mltools-applied-core.js?v=1","mltools-capstone-core.js?v=2","ml-research-core.js?v=1");
self.onmessage=e=>{try{self.postMessage({result:self.MLResearch.sweep(e.data.config,e.data.options)})}catch(err){self.postMessage({error:err.message})}};
