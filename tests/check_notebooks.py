"""Execute every notebook's core cells. Optional local files/libraries are skipped by the notebooks."""
from pathlib import Path
import os
import nbformat
from nbclient import NotebookClient
root=Path(__file__).resolve().parents[1]
os.environ.setdefault("MPLBACKEND","Agg")
paths=sorted((root/"notebooks").glob("*.ipynb"))+[root/"SVM_Colab.ipynb", root/"statistics-inference.ipynb"] + [root/(name+".ipynb") for name in ("python-foundations","linear-algebra","probability","calculus-odes","mathematical-optimisation","information-theory","discrete-mathematics")]
failed=[]
for path in paths:
    print("Checking",path.relative_to(root),flush=True)
    try:
        nb=nbformat.read(path,as_version=4)
        nbformat.validate(nb)
        NotebookClient(nb,timeout=180,kernel_name="python3",resources={"metadata":{"path":str(root)}}).execute()
        print("PASS",path.name,flush=True)
    except Exception as exc:
        failed.append((path.name,str(exc)))
        print("FAIL",path.name,str(exc),flush=True)
if failed:
    raise SystemExit(f"{len(failed)} notebook(s) failed")
print(f"Passed {len(paths)} notebooks.")
