from backend.analysis import checks, skills, match, parse
from fastapi import HTTPException
import pytest

def test_pipeline(monkeypatch):
    monkeypatch.setenv("SEMANTIC","off")
    assert skills("JavaScript, Python C++ ML postgres")==["C++","JavaScript","Machine Learning","PostgreSQL","Python"]
    assert sum(x["points"] for x in checks(""))==100
    assert match("Python SQL","SQL Python")==dict(baseline=100,semantic=None)
    assert match("Python","Java")["baseline"]==0
    with pytest.raises(HTTPException):
        parse("broken.pdf",b"not a pdf")


def test_ollama_contract(monkeypatch):
    from backend import intelligence as ai
    monkeypatch.setenv("LLM_PROVIDER","ollama")
    def mock(url,json,**kwargs):
        assert url.endswith("/api/chat")
        assert json["messages"][1]["content"]=="sample"
        return ai.httpx.Response(200,request=ai.httpx.Request("POST",url),json={"message":{"content":"Feedback"}})
    monkeypatch.setattr(ai.httpx,"post",mock)
    assert ai.generate("Review","sample","Fallback")==dict(text="Feedback",mode="ollama")
    monkeypatch.setenv("LLM_PROVIDER","openai")
    assert ai.generate("Review","sample","Fallback")["text"]=="Fallback"

