# CareerLens AI · Software requirements specification

## Scope and actors
Students and job seekers evaluate a supplied job description against their own evidence. The operator supplies storage and model configuration. No employer decisions, scraping or hiring predictions.

## Functional acceptance
1. A visitor registers, authenticates, updates a name and target role, and signs out. Private routes reject invalid tokens.
2. A member uploads a text PDF or DOCX or pastes a resume. Reject unreadable and oversized files. Supporting documents are searchable separately from match inputs.
3. Analysis shows scored checks, corrections, detected and missing skills, lexical and available semantic scores. Require explicit confirmation for generating a plan, starting practice and exporting an assessment.
4. Persist 30, 60 and 90 day plans and milestone completion. Technical and behavioral practice retain answers and feedback. Dashboard reflects actual saved activity.
5. Document chat identifies retrieved passages and communicates unavailable models. Members can erase their account and associated records.

## Quality and boundaries
Support mobile and desktop, keyboard controls, light and dark themes, private per-user storage and bounded inputs. Never log resumes or credentials. Run offline after provisioning. External inference requires operator configuration and user consent. Evaluate ranking on synthetic labeled pairs. Scans, live vacancies, recruiter ATS emulation and employment guarantees are excluded.

