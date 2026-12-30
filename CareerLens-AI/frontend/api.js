export async function api(path,body,method=body?'POST':'GET'){
  const form=body instanceof FormData
  const headers={}
  if(sessionStorage.token) headers.Authorization='Bearer '+sessionStorage.token
  if(body && !form) headers['Content-Type']='application/json'
  const res=await fetch('/api/'+path,{method,headers,body:form?body:JSON.stringify(body)})
  if(!res.ok){
    if(res.status===401 && sessionStorage.token){sessionStorage.removeItem('token');location.reload()}
    throw new Error((await res.json().catch(()=>({}))).detail || 'Request failed. Please try again.')
  }
  return path==='report'?res.blob():res.json()
}
export const sample={
 role:'Data Analyst',
 text:'Priya Rao · priya@example.org\nEducation: BTech, Computer Science\nSkills: Python, SQL, Excel and Pandas.\nProjects: Built a sales dashboard and analyzed 12,000 records to identify seasonal demand.',
 jd:'Analyze sales data with Python and SQL. Build Power BI dashboards, use Excel and statistics to report trends and communicate insights to the marketing team.'
}

