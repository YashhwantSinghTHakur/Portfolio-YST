# Matching evaluation

The dataset has ten synthetic resumes and ten synthetic job descriptions. Each row contains a role label, resume and its intended description. The Cartesian product gives 10 positives and 90 assumed negatives. Labels are assigned by row, not by a recruiter. Related jobs can be valid alternatives.

| Method | Top-1 accuracy | ROC AUC | Average precision |
|---|---:|---:|---:|
| Pairwise TF-IDF | 0.70 | 0.9622 | 0.6649 |
| all-MiniLM-L6-v2 | 1.00 | 0.9889 | 0.9097 |

These are results from running python evaluate.py on data/pairs.json. Top-1 measures the fraction of resumes whose highest cosine score identifies the same-row description. ROC AUC and average precision use all 100 unrounded similarities. No training or threshold tuning was performed. Pairwise TF-IDF fits vocabulary and IDF on each pair. MiniLM averages normalized embeddings of 100-word chunks before cosine comparison. The UI multiplies cosine by 100 and rounds to one decimal. Negative values are possible. No probability calibration is implied.

The small English-only sample has lexical overlap and artificially clean documents. Accuracy will vary with formatting, ambiguous roles, language and experience level. Expand with consented, anonymized examples and multiple human relevance judgments before drawing deployment conclusions. Evaluate subgroups, near-miss roles and ranking quality separately.

## Checklist

The ATS estimate sums passed text checks for email (15), education headings (15), experience or projects (20), skill headings (15), quantified outcomes (20) and action verbs (15). Details and tips come from backend/analysis.py. A heading can score without strong content. No layout engine, recruiter rules, experience verification or vendor ATS is simulated. Skill detection uses an English vocabulary and aliases. It cannot infer proficiency, distinguish all ambiguous short names or reliably understand negation. Scanned PDFs need OCR. DOCX parsing reads paragraphs from the main XML part. Tables may lose structure and headers or footers may be omitted.

