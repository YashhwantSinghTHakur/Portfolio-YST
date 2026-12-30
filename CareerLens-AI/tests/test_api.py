import secrets
import pytest
from fastapi.testclient import TestClient
from backend.main import app

@pytest.fixture
def client(tmp_path,monkeypatch):
    monkeypatch.setenv("DATABASE_URL",str(tmp_path/"test.db"))
    monkeypatch.setenv("LLM_PROVIDER","off")
    monkeypatch.setenv("SEMANTIC","off")
    with TestClient(app) as c:
        yield c

def signup(c,name="Asha"):
    data = dict(name=name,email=name+"@example.org",password=secrets.token_urlsafe(16))
    r = c.post("/api/register",json=data)
    assert r.status_code == 201,r.text
    c.headers["Authorization"]="Bearer "+r.json()["token"]
    return data

def test_auth(client):
    c=client
    assert c.get("/api/me").status_code in (401,403)
    data=signup(c)
    assert c.post("/api/register",json=data).status_code==409
    assert c.put("/api/me",json={"name":"Dev","role":"ML"}).json()["role"]=="ML"
    c.headers["Authorization"]+="x"
    assert c.get("/api/me").status_code==401
    c.headers["Authorization"]="Bearer "+c.post("/api/login",json=data).json()["token"]
    assert c.get("/api/me").json()["name"]=="Dev"
    assert c.delete("/api/me").json()["deleted"]
    assert c.get("/api/me").status_code==401


def test_journey(client):
    c=client
    signup(c)
    def post(path,**body):
        r=c.post("/api/"+path,json=body)
        assert r.status_code==200,r.text
        return r.json()
    doc=post("documents",title="Resume",text="Built Python projects with SQL and Git.")
    a=post("assessments",resume=doc["id"],role="Data analyst",jd="Python SQL and Excel skills required")
    assert a["missing"]==["Excel"]
    payload=dict(approved=True,assessment=a["id"])
    assert c.post("/api/report",json={"assessment":a["id"]}).status_code==403
    assert "Excel" in c.post("/api/report",json=payload).text
    for days in (30,60,90):
        plan=post("plans",**payload,days=days)
        assert len(plan["steps"])==days//5
    assert c.put("/api/plans/"+plan["id"]+"/0?done=true").json()["steps"][0]["done"]
    for kind in ("Technical","HR"):
        session=post("interviews",kind=kind,**payload)
        assert post("interviews/"+session["id"],answer="I created three applications.")["feedback"]
    assert post("chat",question="Which Python projects?")["sources"]
    assert len(c.get("/api/dashboard").json()["interview"])==2
    signup(c,"New")
    assert c.post("/api/report",json=payload).status_code==404
    assert not c.get("/api/dashboard").json()["document"]


def test_files(client):
    from io import BytesIO
    from zipfile import ZipFile
    c=client
    signup(c)
    def upload(name,raw):
        return c.post("/api/upload",files={"file":(name,raw)})
    assert upload("fake.pdf",b"bad").status_code==422
    assert upload("fake.docx",b"PKfake").status_code==422
    buf=BytesIO()
    with ZipFile(buf,"w") as z:
        z.writestr("word/document.xml",'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Education: BTech. Built Python applications.</w:t></w:r></w:p></w:body></w:document>')
    assert upload("resume.docx",buf.getvalue()).status_code==200
    pdf=b"%PDF-1.4\n"
    offsets=[]
    stream=b"BT /F1 12 Tf 10 50 Td (Built Python applications with SQL.) Tj ET"
    for obj in [b"<< /Type /Catalog /Pages 2 0 R >>",b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
                b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 100] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
                b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
                b"<< /Length %d >>\nstream\n"%len(stream)+stream+b"\nendstream"]:
        offsets.append(len(pdf))
        pdf+=b"%d 0 obj\n"%len(offsets)+obj+b"\nendobj\n"
    xref=len(pdf)
    pdf+=b"xref\n0 6\n0000000000 65535 f \n"+b"".join(b"%010d 00000 n \n"%i for i in offsets)
    pdf+=b"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n%d\n"%xref+b"%%EOF\n"
    assert upload("cv.pdf",pdf).status_code==200
    assert len(c.get("/api/dashboard").json()["document"])==2

def test_embeddings(client,monkeypatch):
    import os
    if not os.getenv("TEST_MODEL"):
        pytest.skip("Set TEST_MODEL=1 after caching MiniLM")
    monkeypatch.setenv("SEMANTIC","on")
    signup(client)
    doc=client.post("/api/documents",json={"title":"CV","text":"Developed Python scripts for data analysis with Pandas."}).json()
    result=client.post("/api/assessments",json=dict(role="Analyst",resume=doc["id"],jd="Analyze datasets and develop reporting scripts in Python.")).json()
    assert 0<result["semantic"]<=100
    assert client.post("/api/chat",json={"question":"What programming language is used for analyzing data?"}).json()["sources"]

def test_openapi(client):
    assert "/api/assessments" in client.get("/openapi.json").json()["paths"]
    assert client.get("/docs").status_code==200
    assert client.get("/api/health").json()=={"status":"ok"}

