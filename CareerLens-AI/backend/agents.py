from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from .analysis import skills, checks, match
from .intelligence import generate

class State(TypedDict,total=False):
    action: str
    approved: bool
    resume: str
    jd: str
    assessment: dict
    options: dict
    output: dict

def supervise(s):
    if s["action"]!="analysis" and not s.get("approved"):
        raise PermissionError("Review your assessment and confirm first")
    return {"action":s["action"]}

def analyze(s):
    items=checks(s["resume"])
    return {"assessment":{"checks":items,"ats":sum(i["points"] for i in items if i["passed"])}}

def extract(s):
    known,required=skills(s["resume"]),skills(s["jd"])
    return {"assessment":dict(s["assessment"],skills=known,required=required,
        missing=sorted(set(required)-set(known)),matched=sorted(set(required)&set(known)))}

def compare(s):
    return {"output":dict(s["assessment"],**match(s["resume"],s["jd"]))}

def plan(s):
    a=s["assessment"]
    topics=a["missing"] or a["matched"] or a["skills"] or [a["role"]]
    days=s["options"]["days"]
    exercises={
        "SQL":"Join two tables, aggregate results and compare a window function with a subquery",
        "Python":"Clean a CSV, handle empty values and test the transformation",
        "Power BI":"Model related tables and build a report with a DAX measure and slicer",
        "Excel":"Clean a dataset and summarize it with a pivot table and lookup",
        "Statistics":"Estimate a confidence interval and explain your assumptions",
        "Machine Learning":"Train a baseline classifier and inspect errors on a held-out set",
        "React":"Build an accessible form with loading, success and error states",
        "Docker":"Containerize a small service and add a health check",
        "Git":"Open a feature branch and practice resolving a merge conflict",
    }
    steps=[]
    stages=["Read the documentation and summarize three core concepts",
            "Complete three exercises and record mistakes",
            "Build a small working example and write tests",
            "Apply the skill in a portfolio project",
            "Measure a baseline and improve one result",
            "Review edge cases and document failure modes",
            "Ask a peer for feedback and revise your solution",
            "Record a two-minute explanation of key decisions",
            "Compare two possible approaches and justify your choice",
            "Solve a timed task without notes",
            "Prepare a troubleshooting guide",
            "Rebuild the hardest part from memory",
            "Write a project README with reproducible steps",
            "Practice answering three technical follow-ups",
            "Link your work to a requirement in the target role",
            "Draft a resume bullet with an accurate outcome",
            "Revisit mistakes and repeat the weakest exercise"]
    for i in range(days//5):
        topic=topics[i%len(topics)]
        stage=min(i//len(topics),len(stages)-1)
        task=exercises.get(topic,stages[0]) if stage==0 else stages[stage]
        if i==days//5-1:
            topic=a["role"]
            task="Publish a case study using your new skills and rehearse a two-minute walkthrough"
        steps.append(dict(day=(i+1)*5,topic=topic,task=task,done=False))
    return {"output":dict(role=a["role"],assessment=a["id"],days=days,steps=steps)}

def interview(s):
    a=s["assessment"]
    opt=s["options"]
    kind=opt["kind"]
    topics=a["missing"]+a["matched"] or a["skills"] or [a["role"]]
    topic=topics[opt["index"]%len(topics)]
    brief=f'{kind} interview for {a["role"]}. Focus on {topic}.'
    if "answer" in opt:
        answer=opt["answer"]
        tips=[]
        if len(answer.split())<35:
            tips.append("Provide more detail about your specific actions.")
        if not any(c.isdigit() for c in answer):
            tips.append("Include a measurable outcome if you have one.")
        tips.append("Explain one alternative and its trade-offs." if kind=="Technical" else "Close with what you learned and how you would apply it.")
        result=generate("Give specific feedback on this answer, one strength and one improvement. No numeric score.",
                        brief+"\n"+opt["question"]+"\n"+answer," ".join(tips),opt["consent"])
    else:
        questions=(["How would you use "+topic+" in a real project, and how would you verify the result?",
                    "Describe a failure involving "+topic+". How would you isolate its cause?",
                    "What alternatives to "+topic+" would you consider and why?"] if kind=="Technical" else
                   ["Tell me about a time you handled disagreement on a team.",
                    "How have you learned an unfamiliar skill under a tight deadline?",
                    "Describe a setback and the changes you made afterwards."])
        result=generate("Ask a single interview question. No answers or preamble.",brief,
                        questions[opt["index"]%3],opt["consent"])
    return {"output":result}

def report(s):
    a=s["assessment"]
    lines=["CareerLens AI | "+a["role"],a["created"],f"Estimated ATS checklist: {a['ats']}/100",
           f"TF-IDF cosine x 100: {a['baseline']}",f"Semantic cosine x 100: {a['semantic'] if a['semantic'] is not None else 'unavailable'}"]
    for k in ("skills","matched","missing"):
        lines.append(k.title()+": "+(", ".join(a[k]) or "None detected"))
    for c in a["checks"]:
        lines.append(f"{c['label']} ({c['points']} points): "+("Passed" if c["passed"] else c["tip"]))
    lines.append("Heuristic review only. Scores do not predict a hiring decision.")
    return {"output":{"text":"\n".join(lines)}}

builder=StateGraph(State)
for name,fn in dict(supervisor=supervise,analysis=analyze,skills=extract,matching=compare,
                    planning=plan,interview=interview,report=report).items():
    builder.add_node(name,fn)
builder.add_edge(START,"supervisor")
builder.add_conditional_edges("supervisor",lambda s:s["action"],{k:k for k in ("analysis","planning","interview","report")})
builder.add_edge("analysis","skills")
builder.add_edge("skills","matching")
for name in ("matching","planning","interview","report"):
    builder.add_edge(name,END)
workflow=builder.compile()

def run(action,**kwargs):
    return workflow.invoke(dict(action=action,**kwargs))["output"]


