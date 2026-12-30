# CareerLens AI — Agentic Career Intelligence Platform

A local-first workspace for comparing a resume to a job description, planning practice and interviewing against gaps. The user supplies the job. The sample is synthetic. There is no job feed.

## Start with Docker Desktop

Install Python 3.12 for the setup script, start Docker Desktop with Linux containers, and run from this repository.

```powershell
python setup_env.py
docker compose up --build
```

Skip setup if a private .env already exists. The generated credentials are random hex. Keep them out of Git. The initial build downloads npm packages, CPU PyTorch, Python dependencies and MiniLM. Allow several GB. Open [CareerLens](http://127.0.0.1:8000) and [Swagger](http://127.0.0.1:8000/docs). The app waits for PostgreSQL. Stop with `docker compose down`. The named pgdata volume persists.

The container uses the host Ollama service at host.docker.internal. If inaccessible, run the native configuration below or configure a private reachable Ollama endpoint in Compose. Avoid exposing the Ollama service publicly.

## Windows local development

Use Python 3.12 and Node 22. From the repository root in PowerShell, run the following. If the Python launcher is unavailable use the full path to Python 3.12 instead of py -3.12.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe setup_env.py
.\.venv\Scripts\python.exe -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')"
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

In a second terminal run

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open [Vite](http://localhost:5173). Vite proxies /api to FastAPI. For a single server run `npm.cmd run build` from frontend and restart FastAPI. Native development uses careerlens.db. To use PostgreSQL, set DATABASE_URL to a PostgreSQL URI for a dedicated database with table creation rights. SQLite and Compose use different stores. Tables are created at startup.

### Generative AI

Install Ollama and run `ollama pull llama3.2:3b`. Start `ollama serve` if it is not already running. Set OLLAMA_MODEL for another locally installed model. Set LLM_PROVIDER=off for template questions, coaching prompts and retrieved excerpts. With LLM_PROVIDER=openai, set OPENAI_API_KEY and opt in on the relevant screen. OpenAI can incur charges. Never place a key in the frontend. Restart after configuration changes.

The embedding model is loaded only from the local cache. Set SEMANTIC=off to use lexical matching alone. A missing encoder leaves the semantic card unavailable. If Chroma is unavailable the same vectors are ranked in memory. spaCy uses a blank English pipeline and EntityRuler, with regex rules as a fallback. No language pack is required.

## Demonstration

1. Register with a name, email and password of at least ten characters. Set your target role under Settings.
2. Open Resume & job match and choose the sample. Alternatively, save a text PDF, DOCX or pasted resume and enter your own description.
3. Inspect checklist weights, matched and missing terms and both cosine scores. Download the text assessment. Repeat with another role for the history chart.
4. Open Learning roadmap, choose a duration and mark milestones complete. Choose an assessment to revisit previous plans.
5. Start a technical or HR question. Submit an answer and review saved feedback. Each question is one practice session.
6. In Document chat, ask about a project. Expand citations to verify the answer. Add optional career references. Questions are independent and the browser holds the conversation only until refresh or sign-out.

## Tests and evaluation

```powershell
$env:TEST_MODEL="1"
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe evaluate.py
docker compose config --quiet
```

Omit TEST_MODEL to skip the cached-model integration test. Tests use isolated temporary SQLite databases. See [evaluation](docs/evaluation.md), [requirements](docs/SRS.md), [architecture and ER diagrams](docs/architecture.md), [API guide](docs/API.md) and [sample data](data/pairs.json).

## Deployment boundaries

Use this as an engineering project and private prototype. Before exposing a public instance, add a TLS gateway with upload limits and rate limiting, isolate document parsing, encrypt storage and backups, and review retention and access controls. Credentials use salted scrypt and expiring HS256 bearer tokens. Browser session storage clears on sign-out. A copied token remains valid until expiry or account deletion. Configure a stable random JWT_SECRET across workers. Without it, native startup creates a temporary key.

Original uploads are parsed without permanent file storage. Extracted text, practice answers and results remain in the database in plaintext. Only upload material you have permission to process. Account deletion cascades through saved records. Backups need separate retention handling. Avoid third-party tracing. Chroma collections are recreated per request and removed afterward. No cross-user retrieval is intended. Model output is untrusted and displayed as text.

The design targets small cohorts. Dashboard history is unpaginated. Concurrent edits can overwrite one another. Add migrations, optimistic locking, background inference, token revocation, resource quotas and monitoring before a multi-tenant launch. Pin transitive dependencies and commit a generated npm lockfile after a successful networked build. Swagger UI assets normally require internet access. Raw OpenAPI JSON is available locally.

