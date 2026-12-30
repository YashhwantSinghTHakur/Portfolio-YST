import logging
import os
import re
from functools import lru_cache
from io import BytesIO
from xml.etree import ElementTree
from zipfile import ZipFile

from fastapi import HTTPException
from pypdf import PdfReader
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

logger = logging.getLogger("uvicorn.error")
SKILLS = "Python|SQL|Excel|Power BI|Tableau|Pandas|NumPy|Machine Learning|Deep Learning|NLP|PyTorch|TensorFlow|Scikit-learn|Statistics|Data Visualization|Data Analysis|ETL|R|Java|JavaScript|TypeScript|React|Node.js|HTML|CSS|Tailwind CSS|Next.js|FastAPI|Django|Flask|Spring Boot|C++|C#|Go|Rust|Git|Docker|Kubernetes|Linux|AWS|Azure|GCP|PostgreSQL|MySQL|MongoDB|Redis|Spark|Hadoop|Airflow|REST|GraphQL|CI/CD|Testing|Figma|Communication|Leadership|Teamwork|Problem Solving|LangChain|LangGraph|RAG|LLM|Generative AI|ChromaDB|Elasticsearch|Terraform|Kafka|Jenkins|Bash|Snowflake|dbt|OpenCV|Matplotlib|Seaborn".split("|")
aliases = {s.lower():s for s in SKILLS}
aliases.update({"ml":"Machine Learning","sklearn":"Scikit-learn","js":"JavaScript","react.js":"React","nodejs":"Node.js","postgres":"PostgreSQL","powerbi":"Power BI","natural language processing":"NLP","restful":"REST"})

@lru_cache
def nlp():
    try:
        import spacy
    except ImportError:
        return None
    pipe = spacy.blank("en")
    ruler = pipe.add_pipe("entity_ruler",config={"phrase_matcher_attr":"LOWER"})
    ruler.add_patterns([{"label":"SKILL","pattern":k} for k in aliases])
    return pipe

def skills(text):
    pipe = nlp()
    found = {aliases[e.text.lower()] for e in pipe(text).ents} if pipe else set()
    for key,value in aliases.items():
        if re.search(r"(?<![\w+#])"+re.escape(key)+r"(?![\w+#])",text,re.I):
            found.add(value)
    return sorted(found)

def parse(filename, raw):
    if len(raw)>5*1024*1024:
        raise HTTPException(413,"Limit uploads to 5 MB")
    try:
        if filename.lower().endswith(".pdf") and raw.startswith(b"%PDF-"):
            pdf=PdfReader(BytesIO(raw),strict=True)
            if pdf.is_encrypted or len(pdf.pages)>30:
                raise ValueError()
            text="\n".join(page.extract_text() or "" for page in pdf.pages)
        elif filename.lower().endswith(".docx") and raw.startswith(b"PK"):
            with ZipFile(BytesIO(raw)) as z:
                if len(z.infolist())>1000 or sum(i.file_size for i in z.infolist())>20_000_000:
                    raise ValueError()
                xml=z.read("word/document.xml")
                if b"<!DOCTYPE" in xml or b"<!ENTITY" in xml:
                    raise ValueError()
                root=ElementTree.fromstring(xml)
                text="\n".join("".join(t.text or "" for t in p.findall(".//{*}t")) for p in root.findall(".//{*}p"))
        else:
            raise ValueError()
    except Exception:
        raise HTTPException(422,"Use a valid unlocked PDF (up to 30 pages) or DOCX") from None
    if not 20<=len(text.strip())<=60000 or "\x00" in text:
        raise HTTPException(422,"Need 20–60,000 readable characters. Try OCR for scans.")
    return text.strip()

@lru_cache
def model():
    try:
        from sentence_transformers import SentenceTransformer
        return SentenceTransformer(os.getenv("EMBEDDING_MODEL","sentence-transformers/all-MiniLM-L6-v2"),local_files_only=True,device="cpu")
    except Exception as err:
        logger.warning("Embeddings unavailable: %s",type(err).__name__)
        return None

def vectors(texts):
    encoder = None if os.getenv("SEMANTIC")=="off" else model()
    if encoder is not None:
        import numpy as np
        chunks=[[" ".join(words[i:i+100]) for i in range(0,len(words),100)] or [""] for words in map(str.split,texts)]
        features=encoder.encode([s for group in chunks for s in group],normalize_embeddings=True,show_progress_bar=False)
        offsets=np.cumsum([0]+list(map(len,chunks)))
        return np.stack([features[a:b].mean(axis=0) for a,b in zip(offsets,offsets[1:])])

def lexical(texts):
    try:
        return TfidfVectorizer(token_pattern=r"(?u)\b\w[\w+#]*",sublinear_tf=True).fit_transform(texts)
    except ValueError:
        return None

def match(resume,jd):
    def score(matrix):
        if matrix is not None:
            return round(float(cosine_similarity(matrix[:1],matrix[1:])[0,0])*100,1)
    texts=[resume,jd]
    return {"baseline":score(lexical(texts)),"semantic":score(vectors(texts))}

def checks(text):
    criteria=[
        ("Contact",15,r"[\w.+-]+@[\w.-]+\.\w+","Add a professional email address."),
        ("Education",15,r"\b(education|degree|b\.?tech|university|college)\b","Label your education section."),
        ("Experience",20,r"\b(experience|internship|projects?)\b","Include a project or experience section."),
        ("Skills",15,r"\b(skills|technologies|tech stack)\b","Group technologies under Skills."),
        ("Impact",20,r"\d+(?:\.\d+)?\s*(%|users|hours|ms\b|records|customers|seconds)","Quantify a real result with a metric and unit."),
        ("Action verbs",15,r"\b(built|led|created|developed|improved|reduced|designed|implemented|deployed|analyzed)\b","Start a bullet with a specific action verb.")]
    return [dict(label=k,points=w,passed=bool(re.search(p,text,re.I)),tip=t) for k,w,p,t in criteria]

