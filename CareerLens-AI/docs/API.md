# REST API

The base path is /api. Inspect /openapi.json for schemas and /docs for interactive requests. Send JSON with Content-Length unless uploading multipart. Use the returned token with the Swagger Authorize button or the Authorization header with Bearer followed by the token. Tokens last eight hours.

| Method and path | Inputs | Result |
|---|---|---|
| GET /health | Public | Database health |
| POST /register | name, email, password | 201 and token |
| POST /login | email, password | token |
| GET /me | Bearer | Own profile |
| PUT /me | name, role | Updated profile |
| DELETE /me | Bearer | Erases account and records |
| GET /dashboard | Bearer | Profile, provider, document metadata and saved assessments, plans and interviews |
| POST /documents | title, text, kind | Saved document metadata |
| POST /upload | multipart file, kind | Extract and save PDF or DOCX |
| POST /assessments | resume ID as resume, role, jd | Checks, scores and skill sets |
| POST /plans | assessment, approved, days | Five-day milestones for 30, 60 or 90 days |
| PUT /plans/{key}/{index}?done=true | Plan ID and zero-based step, boolean query | Updated plan |
| POST /interviews | assessment, approved, kind, consent | Technical or HR question |
| POST /interviews/{key} | answer, consent | Saved feedback |
| POST /report | assessment, approved | Downloadable UTF-8 text |
| POST /chat | question, consent | Text, inference mode and source excerpts |

Document kind is resume or reference. Only resumes can be assessed. The maximum is 20 documents per account, 5 MiB per upload, 30 PDF pages, and 20–60,000 extracted characters. Password length is 10–128 characters. Job descriptions require 20–15,000 characters. File size checks also apply at the request layer.

The client first shows a saved assessment. Selecting a downstream action sends approved=true with its ID. These are user-initiated API checkpoints, not a durable paused LangGraph execution. Consent defaults to false and permits external inference only for that request. The operator must also enable OpenAI.

Errors return a detail field. 401/403 indicates authentication or approval failure, 404 indicates unavailable or unowned data, 409 a duplicate email or answered session, 413 size violations, 422 validation failure, and 503 a workflow failure. AI fallback responses use HTTP 200 with a visible mode.

