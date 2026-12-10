"""Generate public numerical teaching assets. No raw SMS text is published."""
import json, pathlib, urllib.request, zipfile, io, re
import numpy as np
from sklearn.datasets import load_digits, load_diabetes
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/"public-data"
OUT.mkdir(exist_ok=True)
def save(name,rows,fields,**meta):
    a=np.asarray(rows)
    assert a.ndim==2 and a.shape[1]==len(fields)+1 and np.isfinite(a).all()
    data=dict(rows=a.tolist(),fields=fields,**meta)
    (OUT/(name+".json")).write_text(json.dumps(data,separators=(",",":"),allow_nan=False))
    print(name,a.shape)
def fetch(url):
    req=urllib.request.Request(url,headers={"User-Agent":"MLTools educational dataset builder"})
    with urllib.request.urlopen(req,timeout=90) as r:return r.read()
d=load_digits()
save("digits",np.column_stack([d.data.astype(int),d.target]),["Pixel %d,%d"%(i//8+1,i%8+1) for i in range(64)],names=list(map(str,range(10))))
d=load_diabetes(scaled=False)
save("diabetes",np.column_stack([d.data,d.target]),["Age","Sex (encoded)","BMI","Blood pressure","S1","S2","S3","S4","S5","S6"],continuous=True)
z=zipfile.ZipFile(io.BytesIO(fetch("https://archive.ics.uci.edu/static/public/228/sms+spam+collection.zip")))
raw=z.read(next(n for n in z.namelist() if n.rsplit("/",1)[-1]=="SMSSpamCollection")).decode("utf-8-sig")
rows=[]
for line in raw.splitlines():
    if not line.strip():continue
    tag,msg=line.split("\t",1)
    assert tag in ("ham","spam")
    rows.append([len(msg),len(msg.split()),len(re.findall("[0-9]",msg)),msg.count("!"),msg.count("?"),len(re.findall("[A-Z]",msg)),int(tag=="spam")])
save("sms",rows,["Characters","Words","Digits","Exclamation marks","Question marks","Uppercase letters"],names=["ham","spam"])
z=zipfile.ZipFile(io.BytesIO(fetch("https://archive.ics.uci.edu/static/public/240/human+activity+recognition+using+smartphones.zip")))
if not any(n.endswith("/X_train.txt") for n in z.namelist()):
    z=zipfile.ZipFile(io.BytesIO(z.read(next(n for n in z.namelist() if n.lower().endswith(".zip")))))
def read(suffix):
    return z.read(next(n for n in z.namelist() if n.endswith(suffix))).decode()
fields=[line.split(maxsplit=1)[1] for line in read("features.txt").splitlines() if line.strip()]
for part in ("train","test"):
    x=np.loadtxt(io.StringIO(read("/X_"+part+".txt")))
    y=np.loadtxt(io.StringIO(read("/y_"+part+".txt")),dtype=int)-1
    subjects=np.loadtxt(io.StringIO(read("/subject_"+part+".txt")),dtype=int).tolist()
    assert len(x)==len(y)==len(subjects) and len(fields)==561
    # Keep original sensor measurements and participant partition.
    save("har_"+part,np.column_stack([x,y]),fields,names=["WALKING","WALKING_UPSTAIRS","WALKING_DOWNSTAIRS","SITTING","STANDING","LAYING"],subjects=subjects,partition=part)
