import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {LayoutDashboard,ScanLine,Map,MessagesSquare,Library,Settings,LogOut,Sun,Moon,Orbit,ArrowRight,ArrowUpRight,Download,CheckCircle2,Circle,UploadCloud,Plus,Menu,X,Mic,FileText,Target,ChartNoAxesCombined,ChevronRight} from 'lucide-react'
import {ResponsiveContainer,LineChart,Line,XAxis,YAxis,Tooltip,CartesianGrid} from 'recharts'
import {api,sample} from './api'
import './style.css'

const pages=['Overview','Resume & job match','Learning roadmap','Mock interview','Document chat','Settings']
const icons=[LayoutDashboard,ScanLine,Map,Mic,MessagesSquare,Settings]
const date=t=>new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'})
const form=e=>{e.preventDefault();return Object.fromEntries(new FormData(e.currentTarget))}
const brand=<div className="brand"><Orbit size={30}/>CareerLens <small>AI</small></div>
function Artwork(){
 return <svg viewBox="0 0 330 240" aria-hidden="true" className="art">
  <defs><linearGradient id="lens" x2="1" y2="1"><stop stopColor="#bffff2"/><stop offset=".52" stopColor="#96acff"/><stop offset="1" stopColor="#666bff" stopOpacity=".15"/></linearGradient></defs>
  <g transform="translate(174 118) rotate(-32)" fill="none" stroke="url(#lens)">
   {[...Array(20)].map((_,i)=><ellipse key={i} rx={123-i*2.6} ry={49+i*1.6} transform={'rotate('+i*6+')'} strokeWidth="1.2"/>)}
   <ellipse rx="174" ry="63" strokeDasharray="3 6"/><circle cx="159" cy="25" r="7" fill="#abffeb"/><circle r="34" fill="url(#lens)"/>
  </g></svg>
}
function Auth({run,refresh}){
 const [join,set]=useState(true)
 return <div className="auth"><section>{brand}<Artwork/><h1>See where your skills<br/>can take you.</h1><p>Compare your resume with a role, then practice what matters.</p></section>
 <form className="card stack" onSubmit={e=>{const b=form(e);run(async()=>{sessionStorage.token=(await api(join?'register':'login',b)).token;await refresh()})}}>
 <h1>{join?'Create your workspace':'Welcome back'}</h1>
 {join&&<label>Full name<input required name="name" autoComplete="name"/></label>}
 <label>Email<input required type="email" name="email" autoComplete="email"/></label>
 <label>Password<input required type="password" minLength={10} maxLength={128} name="password" autoComplete={join?'new-password':'current-password'} placeholder="At least 10 characters"/></label>
 <button>{join?'Create account':'Sign in'}<ArrowRight/></button>
 <button type="button" className="link" onClick={()=>set(!join)}>{join?'Already registered? Sign in':'Create a new account'}</button>
 </form></div>
}
function Tags({list,gap=false}){
 return <div className="flex flex-wrap gap-2">{list.length?list.map(x=><span className={gap?'gap tag':'tag'} key={x}>{x}</span>):<p>None detected</p>}</div>
}
function Upload({reference=false,done}){
 const [paste,set]=useState(false)
 return <form className="stack" onSubmit={e=>{e.preventDefault();const b=new FormData(e.target);b.set('kind',reference?'reference':'resume');done(paste?'documents':'upload',paste?Object.fromEntries(b):b)}}>
 <div className="row"><h3>{reference?'Add career document':'Add resume'}</h3><button className="link" type="button" onClick={()=>set(!paste)}>{paste?'Choose file':'Paste text'}</button></div>
 {paste?<><input aria-label="Document title" name="title" required placeholder="Document title"/><textarea required minLength={20} name="text" placeholder="Paste document text" aria-label="Document text"/></>:<label className="drop"><UploadCloud/>PDF or DOCX · up to 5 MB<input type="file" required accept=".pdf,.docx" name="file"/></label>}
 <button className="secondary"><Plus/>Save {reference?'document':'resume'}</button></form>
}

function Metrics({a}){
 return <div className="metrics">{[
 ['ATS checklist',a?.ats,ScanLine,'out of 100'],
 ['Semantic match',a?.semantic,Target,'MiniLM cosine × 100'],
 ['Keyword match',a?.baseline,ChartNoAxesCombined,'TF-IDF cosine × 100'],
 ['Skills covered',a?.required.length?a.matched.length+'/'+a.required.length:null,Library,'detected requirements']
 ].map(([title,v,Icon,sub])=><article className="card" key={title}><div className="row"><span>{title}</span><Icon/></div><strong>{v??'—'}</strong><p>{a&&v==null?'Unavailable':sub}</p></article>)}</div>
}
function Overview({d,a,go,select}){
 const chart=[...d.assessment].reverse().map((x,i)=>({...x,label:'#'+(i+1)}))
 const plan=d.plan[0]
 return <>
 <div className="hero"><div><small>CAREER WORKSPACE</small><h1>{a?a.role:'Find your next step'}</h1>
 <p>{a?a.title+' · assessed '+date(a.created):'See how your skills align with a job description.'}</p>
 <button onClick={()=>go(1)}>{a?'Review match':'Analyze resume'}<ArrowUpRight/></button></div><Artwork/></div>
 <Metrics a={a}/>
 <div className="split"><section className="card stack"><div className="row"><h2>Match history</h2><span>{chart.length} assessments</span></div>
 {chart.length?<><div className="legend">● Semantic <b>● TF-IDF</b></div>
 <ResponsiveContainer width="100%" height={205}><LineChart data={chart} margin={{top:8,right:16,left:-20}}>
 <CartesianGrid vertical={false} stroke="var(--edge)" strokeDasharray="4 5"/><XAxis dataKey="label" axisLine={false} tickLine={false}/><YAxis domain={[0,100]} axisLine={false} tickLine={false}/>
 <Tooltip contentStyle={{background:'var(--surface)',borderRadius:12}} labelFormatter={(_,p)=>p?.[0]?.payload.role}/>
 <Line type="monotone" dataKey="semantic" name="Semantic" stroke="#7866f9" strokeWidth={3}/><Line dataKey="baseline" name="TF-IDF" stroke="#10af94" strokeWidth={3}/></LineChart></ResponsiveContainer></>:<p>Your first assessment will appear here. Compare scores across applications as you go.</p>}
 </section><section className="card stack"><h2>Skill gaps</h2>{a?<><Tags list={a.missing} gap/><p>{a.required.length?'Skills mentioned in the job but missing from your resume.':'No job skills recognized. Try a more detailed description.'}</p></>:<p>Match a job to discover skills to practice.</p>}
 <button className="secondary mt-auto" onClick={()=>go(a?2:1)}>{a?'Open roadmap':'Start a match'}<ArrowRight/></button></section></div>
 <section className="card stack"><h2>Practice progress</h2><p>{d.interview.filter(i=>i.answer).length} interviews completed · {plan?plan.role+' — '+plan.steps.filter(x=>x.done).length+' of '+plan.steps.length+' milestones':'No active roadmap'}</p>
 {plan&&<progress value={plan.steps.filter(x=>x.done).length} max={plan.steps.length}/>}</section>
 {chart.length>0&&<section className="card stack"><h2>Saved assessments</h2>{d.assessment.map(x=><button key={x.id} className="entry" onClick={()=>{select(x.id);go(1)}}>{x.role} · {x.title}<span>{date(x.created)}</span><ChevronRight/></button>)}</section>}
 </>
}

function Workspace({d,run,refresh,logout,dark,toggle}){
 const [page,setPage]=useState(0),[menu,show]=useState(false),[aid,select]=useState(''),[resume,choose]=useState('')
 const [pid,setPlan]=useState(''),[sid,setSession]=useState(''),[messages,chat]=useState([]),[consent,allow]=useState(false)
 const go=i=>{show(false);setPage(i);window.scrollTo(0,0)}
 const a=d.assessment.find(x=>x.id===aid)||d.assessment[0]
 const resumes=d.document.filter(x=>x.kind==='resume')
 const plans=d.plan.filter(x=>x.assessment===a?.id),plan=plans.find(x=>x.id===pid)||plans[0]
 const sessions=d.interview.filter(x=>x.assessment===a?.id),session=sessions.find(x=>x.id===sid)||sessions[0]
 const approved={assessment:a?.id,approved:true}
 const upload=(path,b)=>run(async()=>{const r=await api(path,b);if(r.kind==='resume')choose(r.id);await refresh()})
 const analyze=b=>run(async()=>{
   if(!b){const doc=await api('documents',{title:'Sample · Priya Rao',text:sample.text});choose(doc.id);b={resume:doc.id,role:sample.role,jd:sample.jd}}
   const result=await api('assessments',b);select(result.id);await refresh();document.getElementById('results')?.scrollIntoView()
 })
 const download=()=>run(async()=>{const link=document.createElement('a');link.href=URL.createObjectURL(await api('report',approved));link.download='CareerLens.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)})
 const chooser=a&&<label>Assessment<select value={a.id} onChange={e=>select(e.target.value)}>{d.assessment.map(x=><option key={x.id} value={x.id}>{x.role} · {x.title} · {new Date(x.created).toLocaleString()}</option>)}</select></label>
 const privacy=d.provider==='openai'&&<label className="row"><input type="checkbox" checked={consent} onChange={e=>allow(e.target.checked)}/>Allow sending relevant excerpts or interview content to OpenAI for this session</label>
 return <><aside className={menu?'open':''}>{brand}<button className="mobile" onClick={()=>show(false)} aria-label="Close menu"><X/></button><small>WORKSPACE</small>
 {pages.map((name,i)=>{const Icon=icons[i];return <button key={name} className={i===page?'active':''} onClick={()=>go(i)}><Icon/>{name}</button>})}
 <div className="account"><div className="avatar">{d.user.name.slice(0,1).toUpperCase()}</div><div><b>{d.user.name}</b><p>{d.user.role||'Member'}</p></div><button aria-label="Sign out" onClick={logout}><LogOut/></button></div></aside>
 <main><header><button className="mobile" aria-label="Open menu" onClick={()=>show(true)}><Menu/></button><h2>{pages[page]}</h2><button aria-label="Toggle theme" className="secondary ml-auto" onClick={toggle}>{dark?<Sun/>:<Moon/>}</button><button onClick={()=>go(1)}><Plus/>New match</button></header>
 <div className="wrap stack">
 {page===0&&<Overview {...{d,a,go,select}}/>}
 {page===1&&<>
 <div className="split"><section className="card stack"><Upload done={upload}/><button className="link" onClick={()=>analyze()}>Try a sample resume and job <ArrowRight/></button></section>
 <form className="card stack" onSubmit={e=>analyze(form(e))}>
 <label>Saved resume<select name="resume" required value={resume||resumes[0]?.id||''} onChange={e=>choose(e.target.value)}><option value="">Choose a resume</option>{resumes.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
 <label>Target role<input name="role" required minLength={2} defaultValue={d.user.role} placeholder="e.g. Data Scientist"/></label>
 <label>Job description<textarea required minLength={20} maxLength={15000} name="jd" placeholder="Paste responsibilities and requirements…"/></label>
 <button>Analyze match<ArrowRight/></button></form></div>
 <div id="results">{chooser}</div>
 {a&&<><Metrics a={a}/><div className="split"><section className="card stack"><h2>Estimated ATS checklist</h2>
 {a.checks.map(x=><div key={x.label}><div className="row">{x.passed?<CheckCircle2 color="#13b493"/>:<Circle/>}{x.label}<b className="ml-auto">{x.passed?x.points:0}/{x.points}</b></div>{!x.passed&&<p>{x.tip}</p>}</div>)}
 <p>Heuristic checks and cosine similarities cannot predict hiring decisions.</p></section>
 <section className="card stack"><h3>Matched skills</h3><Tags list={a.matched}/><h3>Missing from resume</h3><Tags list={a.missing} gap/><h3>All detected skills</h3><Tags list={a.skills}/><button onClick={()=>go(2)}>Plan learning<ArrowRight/></button><button className="secondary" onClick={download}><Download/>Download report</button></section></div></>}</>}
 {[2,3].includes(page)&&(a?chooser:<section className="card stack"><h2>Create an assessment first</h2><button onClick={()=>go(1)}>Match a job</button></section>)}
 {page===2&&a&&<><section className="card stack"><h2>Build a learning plan</h2><Tags list={a.missing} gap/><div className="flex flex-wrap gap-3">{[30,60,90].map(days=><button key={days} onClick={()=>run(async()=>{setPlan((await api('plans',{...approved,days})).id);await refresh()})}>Create {days}-day plan</button>)}</div></section>
 {plan&&<section className="card stack"><select aria-label="Saved plan" value={plan.id} onChange={e=>setPlan(e.target.value)}>{plans.map(x=><option key={x.id} value={x.id}>{x.days} days · {new Date(x.created).toLocaleString()}</option>)}</select>
 <progress max={plan.steps.length} value={plan.steps.filter(x=>x.done).length}/>
 {plan.steps.map((x,i)=><label className="step" key={i}><input type="checkbox" checked={x.done} onChange={()=>run(async()=>{await api('plans/'+plan.id+'/'+i+'?done='+!x.done,undefined,'PUT');await refresh()})}/><div>Day {x.day} · {x.topic}<p>{x.task}</p></div></label>)}</section>}</>}
 {page===3&&a&&<>{privacy}<div className="flex flex-wrap gap-3">{['Technical','HR'].map(kind=><button key={kind} onClick={()=>run(async()=>{setSession((await api('interviews',{...approved,kind,consent})).id);await refresh()})}><Mic/>Start {kind} question</button>)}</div>
 {session&&<div className="split"><section className="card stack"><p>{session.kind} · {session.mode}</p><h2>{session.question}</h2>
 {session.answer?<><p>{session.answer}</p><h3>Feedback · {session.feedbackMode}</h3><p>{session.feedback}</p></>:<form key={session.id} className="stack" onSubmit={e=>{const b=form(e);run(async()=>{await api('interviews/'+session.id,{...b,consent});await refresh()})}}><textarea aria-label="Answer" required minLength={5} name="answer" placeholder="Explain your approach…"/><button>Get feedback</button></form>}</section>
 <section className="card stack"><h3>Interview history</h3>{sessions.map(x=><button key={x.id} className="entry" onClick={()=>setSession(x.id)}>{x.kind} · {date(x.created)} · {x.answer?'Reviewed':'Open'}<ChevronRight/></button>)}</section></div>}</>}
 {page===4&&<div className="split"><section className="card stack"><h2>Ask your documents</h2>{privacy}
 {messages.map((m,i)=><article key={i} className="stack"><b>{m.question}</b><p>{m.text}</p><small>{m.mode} {m.retrieval}</small>{m.sources.map((s,j)=><details key={j}><summary>[{j+1}] {s.title}</summary><p>{s.quote}</p></details>)}</article>)}
 <form className="stack" onSubmit={e=>{const el=e.target,b=form(e);run(async()=>{const r=await api('chat',{...b,consent});chat([...messages,{...b,...r}]);el.reset()})}}><textarea aria-label="Ask a question" name="question" required minLength={3} placeholder="Which projects show my Python experience?"/><button>Ask question<ArrowRight/></button></form></section>
 <section className="card stack"><Upload reference done={upload}/>{d.document.map(x=><div className="row" key={x.id}><FileText/>{x.title}</div>)}</section></div>}
 {page===5&&<form className="card stack" onSubmit={e=>{const b=form(e);run(async()=>{await api('me',b,'PUT');await refresh();go(0)})}}><h2>Profile</h2><p>{d.user.email}</p><label>Name<input name="name" required defaultValue={d.user.name}/></label><label>Target role<input name="role" defaultValue={d.user.role}/></label><button>Save changes</button>
 <p>AI provider · {d.provider}. Local fallback is used if inference is unavailable.</p><button type="button" className="secondary" onClick={logout}>Sign out</button>
 <button type="button" className="danger" onClick={()=>confirm('Permanently erase your account, documents and all history?')&&run(async()=>{await api('me',undefined,'DELETE');logout()})}>Delete account and data</button></form>}
 </div></main></>
}
function App(){
 const [d,set]=useState(),[busy,wait]=useState(false),[error,fail]=useState(''),[dark,theme]=useState(localStorage.theme==='dark')
 const refresh=async()=>set(await api('dashboard'))
 const run=async fn=>{wait(true);fail('');try{await fn()}catch(e){fail(e.message)}finally{wait(false)}}
 const logout=()=>{sessionStorage.removeItem('token');set(null)}
 useEffect(()=>{if(sessionStorage.token)run(refresh)},[])
 useEffect(()=>{document.documentElement.classList.toggle('dark',dark);localStorage.theme=dark?'dark':'light'},[dark])
 return <>{busy&&<div className="busy" role="status">Working…</div>}{error&&<button role="alert" className="error" onClick={()=>fail('')}>{error}<X/></button>}
 {d?<Workspace {...{d,refresh,run,logout,dark,toggle:()=>theme(!dark)}}/>:<Auth {...{run,refresh}}/>}</>
}
createRoot(document.getElementById('root')).render(<App/>)

