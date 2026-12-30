# Architecture
```mermaid
flowchart TD
 UI[React + Vite] --> API[FastAPI / JWT]
 API --> DB[(SQLite or PostgreSQL)]
 API --> G[LangGraph supervisor]
 G --> A[Resume checks]
 A --> S[Skill extraction]
 S --> M[TF-IDF and MiniLM]
 G --> P[Career plan]
 G --> I[Interview]
 G --> R[Report]
 API --> C[Document retrieval]
 C --> V[Chroma or local cosine]
 C --> L[LangChain prompt / Ollama or OpenAI]
 I --> L
```
## Entity relationships
```mermaid
erDiagram
 USERS ||--o{ RECORDS : owns
 USERS {
 string id PK
 string email UK
 string password_hash
 string name
 string role
 }
 RECORDS {
 string id PK
 string owner FK
 string kind
 string payload
 string created
 }
```
Records hold typed JSON snapshots for documents, assessments, plans and practice. Plans reference assessment IDs. Delete cascades from users. Retrieved vectors are request-local. The browser approves downstream operations by submitting a saved assessment ID and explicit action.

