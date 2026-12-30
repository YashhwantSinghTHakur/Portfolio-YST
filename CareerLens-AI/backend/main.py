import base64
import hashlib
import hmac
import json
import logging
import os
import secrets
import time
from contextlib import asynccontextmanager
from uuid import uuid4

from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, ConfigDict

from .store import database, init

log = logging.getLogger("uvicorn.error")
secret = os.getenv("JWT_SECRET") or secrets.token_urlsafe(48)
if len(secret) < 32:
    raise RuntimeError("Use a JWT_SECRET of at least 32 characters")

@asynccontextmanager
async def lifespan(app):
    init()
    yield

app = FastAPI(title="CareerLens AI", lifespan=lifespan)

@app.middleware("http")
async def privacy(request: Request, call_next):
    if request.method in ("POST","PUT","PATCH"):
        size = request.headers.get("content-length","")
        if not size.isdecimal() or int(size) > 5_300_000:
            return JSONResponse({"detail":"Request must specify size and fit within 5 MB"},413)
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response

from fastapi.exceptions import RequestValidationError

@app.exception_handler(RequestValidationError)
async def invalid(request, exc):
    err = exc.errors()[0]
    return JSONResponse({"detail": f"{err['loc'][-1]} — {err['msg']}"},422)

def encode(data):
    return base64.urlsafe_b64encode(data).decode().rstrip("=")

def sign(data):
    return encode(hmac.digest(secret.encode(), data.encode(), "sha256"))

header = encode(b'{"alg":"HS256","typ":"JWT"}')

def token(uid):
    body = encode(json.dumps({"sub":uid,"exp":int(time.time())+28800}).encode())
    data = f"{header}.{body}"
    return data+"."+sign(data)

def user(auth: HTTPAuthorizationCredentials = Depends(HTTPBearer())):
    try:
        alg, body, sig = auth.credentials.split(".")
        if alg != header or not hmac.compare_digest(sig,sign(alg+"."+body)):
            raise ValueError()
        claims = json.loads(base64.urlsafe_b64decode(body+"==="))
        if claims["exp"] <= time.time():
            raise ValueError()
    except (ValueError, KeyError, TypeError):
        raise HTTPException(401,"Session invalid or expired")
    with database() as q:
        row = q("SELECT id,name,email,role FROM users WHERE id=?", (claims["sub"],)).fetchone()
        if not row:
            raise HTTPException(401,"Account unavailable")
        return dict(row)

def hashed(password,salt):
    return hashlib.scrypt(password.encode(),salt=salt.encode(),n=2**15,r=8,p=3,maxmem=67108864).hex()

class Credentials(BaseModel):
    email: str = Field(pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$",max_length=254)
    password: str = Field(min_length=10,max_length=128)

class Profile(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    name: str = Field(min_length=1,max_length=80)
    role: str = Field(default="",max_length=100)

class Registration(Credentials):
    name: str = Field(min_length=1,max_length=80)

@app.get("/api/health")
def health():
    with database() as q:
        q("SELECT 1")
    return {"status":"ok"}

@app.post("/api/register",status_code=201)
def register(c: Registration):
    uid, salt = uuid4().hex, secrets.token_hex(16)
    digest = salt+":"+hashed(c.password,salt)
    with database() as q:
        if not q("INSERT INTO users VALUES(?,?,?,?,?) ON CONFLICT(email) DO NOTHING",(uid,c.email.lower(),digest,c.name,"")).rowcount:
            raise HTTPException(409,"Email already registered")
    return {"token":token(uid)}

@app.post("/api/login")
def login(c: Credentials):
    with database() as q:
        row = q("SELECT * FROM users WHERE email=?", (c.email.lower(),)).fetchone()
    salt, digest = row["password_hash"].split(":") if row else (secrets.token_hex(16),"")
    if not hmac.compare_digest(hashed(c.password,salt),digest) or not row:
        raise HTTPException(401,"Incorrect email or password")
    return {"token":token(row["id"])}

@app.get("/api/me")
def me(u=Depends(user)):
    return u

@app.put("/api/me")
def update(p: Profile,u=Depends(user)):
    with database() as q:
        q("UPDATE users SET name=?,role=? WHERE id=?", (p.name,p.role,u["id"]))
    return {**u,**p.model_dump()}

@app.delete("/api/me")
def erase(u=Depends(user)):
    with database() as q:
        q("DELETE FROM users WHERE id=?", (u["id"],))
    return {"deleted":True}


from typing import Literal
from fastapi import UploadFile, Form
from . import analysis
from .store import history, get, save

class Document(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    title: str = Field(min_length=1,max_length=150)
    text: str = Field(min_length=20,max_length=60000)
    kind: Literal["resume","reference"]="resume"

def add_document(doc,u):
    if "\x00" in doc.text or len(history(u["id"],"document"))>=20:
        raise HTTPException(422,"Invalid text or document limit reached (20)")
    result=save(u["id"],"document",doc.model_dump())
    result.pop("text")
    return result

@app.post("/api/documents")
def paste(doc:Document,u=Depends(user)):
    return add_document(doc,u)

@app.post("/api/upload")
def upload(file:UploadFile,kind:Literal["resume","reference"]=Form("resume"),u=Depends(user)):
    name=(file.filename or "upload").strip()[:150]
    return add_document(Document(title=name,text=analysis.parse(name,file.file.read(5242881)),kind=kind),u)

@app.get("/api/dashboard")
def dashboard(u=Depends(user)):
    records={k:history(u["id"],k) for k in ("document","assessment","plan","interview")}
    for doc in records["document"]:
        doc.pop("text")
    return {**records,"user":u,"provider":os.getenv("LLM_PROVIDER","ollama")}


from .agents import run
from .intelligence import retrieve
from fastapi.responses import PlainTextResponse

def execute(action,**state):
    try:
        return run(action,**state)
    except PermissionError:
        raise HTTPException(403,"Confirm this action first")
    except Exception as e:
        log.error("Workflow %s failed (%s)",action,type(e).__name__)
        raise HTTPException(503,"Workflow unavailable. Please retry.") from None

class Assessment(BaseModel):
    model_config=ConfigDict(str_strip_whitespace=True)
    resume: str
    role: str=Field(min_length=2,max_length=100)
    jd: str=Field(min_length=20,max_length=15000)

@app.post("/api/assessments")
def assess(a:Assessment,u=Depends(user)):
    doc=get(u["id"],"document",a.resume)
    if doc["kind"]!="resume":
        raise HTTPException(422,"Choose a resume")
    result=execute("analysis",resume=doc["text"],jd=a.jd)
    return save(u["id"],"assessment",dict(result,role=a.role,resume=a.resume,title=doc["title"]))

class Approval(BaseModel):
    assessment: str
    approved: bool=False

class Plan(Approval):
    days: Literal[30,60,90]

def approved_run(action,p,u,**options):
    return execute(action,assessment=get(u["id"],"assessment",p.assessment),approved=p.approved,options=options)

@app.post("/api/plans")
def make_plan(p:Plan,u=Depends(user)):
    return save(u["id"],"plan",approved_run("planning",p,u,days=p.days))

def revise(uid,kind,item):
    key=item["id"]
    with database() as q:
        q("UPDATE records SET payload=? WHERE owner=? AND kind=? AND id=?", (json.dumps(item),uid,kind,key))
    return item

@app.put("/api/plans/{key}/{index}")
def progress(key:str,index:int,done:bool,u=Depends(user)):
    item=get(u["id"],"plan",key)
    if not 0<=index<len(item["steps"]):
        raise HTTPException(404,"Unknown milestone")
    item["steps"][index]["done"]=done
    return revise(u["id"],"plan",item)

class Practice(Approval):
    kind: Literal["Technical","HR"]
    consent: bool=False

@app.post("/api/interviews")
def start(p:Practice,u=Depends(user)):
    index=sum(i["kind"]==p.kind for i in history(u["id"],"interview"))
    r=approved_run("interview",p,u,kind=p.kind,index=index,consent=p.consent)
    return save(u["id"],"interview",dict(assessment=p.assessment,kind=p.kind,index=index,question=r["text"],mode=r["mode"]))

class Answer(BaseModel):
    model_config=ConfigDict(str_strip_whitespace=True)
    answer: str=Field(min_length=5,max_length=5000)
    consent: bool=False

@app.post("/api/interviews/{key}")
def respond(key:str,p:Answer,u=Depends(user)):
    item=get(u["id"],"interview",key)
    if "answer" in item:
        raise HTTPException(409,"Already answered")
    r=approved_run("interview",Approval(assessment=item["assessment"],approved=True),u,
                   **item,answer=p.answer,consent=p.consent)
    return revise(u["id"],"interview",dict(item,answer=p.answer,feedback=r["text"],feedbackMode=r["mode"]))

@app.post("/api/report",response_class=PlainTextResponse)
def export(p:Approval,u=Depends(user)):
    return PlainTextResponse(approved_run("report",p,u)["text"],headers={"Content-Disposition":"attachment; filename=CareerLens.txt"})

class Question(BaseModel):
    question: str=Field(min_length=3,max_length=1000)
    consent: bool=False

@app.post("/api/chat")
def chat(p:Question,u=Depends(user)):
    docs=history(u["id"],"document")
    if not docs:
        raise HTTPException(422,"Add a resume or career document first")
    return retrieve(docs,p.question,p.consent)


# Serve the Vite build after registering API and Swagger routes.
from pathlib import Path
from fastapi.staticfiles import StaticFiles
dist=Path(__file__).resolve().parents[1]/"frontend"/"dist"
if (dist/"index.html").is_file():
    app.mount("/",StaticFiles(directory=dist,html=True),name="frontend")

