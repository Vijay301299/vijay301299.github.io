const list=(s='')=>s.trim().split(/\n+/).map(x=>x.trim()).filter(Boolean)
const bullets=s=>list(s).map(x=>'• '+x.replace(/^[•*-]\s*/,''))
export function build(data){
const [p,edu,jobs,projects,extras]=data
const {name,email,phone,city,link,role}=p[0], {skills='',certs,languages,bio}=extras[0]
let lines=[name,[city,phone,email].filter(Boolean).join(' | '),link].filter(Boolean)
const block=(name,arr)=>{if(arr.length)lines.push('',name,...arr)}
const records=(rows,keys)=>rows.flatMap(r=>{
let title=keys.map(k=>r[k]).filter(Boolean).join(' | ')
return [...(title?[title]:[]),...bullets(r.notes)]
})
const education=records(edu,['degree','school','year']),work=records(jobs,['position','employer','dates'])
let tools=skills.split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean)
let intro=[role&&!data[5]?.[0]?.job?'Target role: '+role+'.':'',tools.length?'Skills include '+new Intl.ListFormat('en').format(tools.slice(0,4))+'.':''].filter(Boolean).join(' ')
block('Professional Summary',[bio||intro].filter(Boolean))
if(!work.length)block('Education',education)
block('Skills',tools.length?[tools.join(', ')]:[])
block('Experience',work)
block('Projects',records(projects,['project','tech']))
if(work.length)block('Education',education)
block('Certifications',list(certs))
block('Languages',list(languages))
return lines.join('\n')
}
export const questions=[
['Who is this resume for?','Only your name is required here. Include contact details you want employers to see.',null,
['name','Full name','Your name'],['role','What job are you targeting?','Financial analyst'],['email','Email','name@example.com'],['phone','Phone','Include country code'],['city','City and country','Chennai, India'],['link','LinkedIn or portfolio','https://…']],
['What have you studied?','Start with your most recent qualification. You can include ongoing studies.','qualification',
['degree','Degree or qualification','B.Com in Accounting'],['school','School or university','Institution name'],['year','Graduation date or expected year','Expected 2027'],['notes','Relevant coursework, grades or honors','One item per line',1]],
['Where have you worked?','Include internships and volunteering. Skip this step if you have no experience yet.','role',
['position','Job title','Finance intern'],['employer','Organization','Employer name'],['dates','Dates','Jan 2025 – Jun 2025'],['notes','What did you do and what changed?','Use one line per achievement. Include numbers only when you know them.',1]],
['What have you built or researched?','Coursework and personal projects count. Explain your own contribution.','project',
['project','Project title','Monthly expense dashboard'],['tech','Tools or methods','Excel, Power Query'],['notes','What problem did you solve?','One line per contribution or result',1]],
['What else should stand out?','Add skills you can demonstrate. Leave the summary blank for an automatic introduction based on your goal and skills.',null,
['skills','Skills and tools','Excel, financial reporting, SAP FI',1],['certs','Certifications','One per line, with issuer and date',1],['languages','Languages and proficiency','English (fluent), Tamil (native)'],['bio','Professional summary','Optional introduction in your own words',1]],
['Ready to review?','Check your details below. Add a job description for a tailored draft or leave it empty for a general resume.',null,['job','Job description (optional)','Paste a job description here…',1],['company','Target company (optional)','Company name']]
]
