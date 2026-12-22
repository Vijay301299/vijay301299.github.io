export const heading=/^(?:(?:professional|technical|key|core|work|career|relevant|employment|personal|educational|academic|additional|functional|project|software) )?(?:summary|profile|objective|skills(?: & tools)?|competencies|expertise|experience|history|education|qualifications|projects|certificates|certifications|achievements|languages|interests|details|training|awards|highlights|tools|responsibilities|strengths|declaration)[: ]*$/i
const stop=new Set(('the a an and or to of in on with by is as for at from be we you your our will can are must should have has this that all who us may about their they it other into such any more well new job title role description apply opportunity equal employer team working work years year skills required preferred ability strong good excellent knowledge understanding experience including related requirements responsibilities qualifications candidate looking join position able minimum plus using across within environment need provide ensure demonstrated proven support both high based seeking include key relevant degree').split(' '))
const tokens=s=>s.match(/[\p{L}][\p{L}\d+#]*(?:[/.][\p{L}\d]+)*/gu)||[]
const stem=t=>t.toLowerCase().replace(/(.{4})s$/,'$1')
export function tailor(res,job,role=""){
let weights=new Map, labels=new Map
for(let t of tokens(job)){
let k=stem(t)
if(stop.has(t.toLowerCase())||k.length<2||/^https?$/.test(k))continue
labels.set(k,t);weights.set(k,(weights.get(k)||0)+1+(/^[A-Z]{2}/.test(t)?1:0))
}
let known=new Set(tokens(res).map(stem)), ranked=[...weights.keys()].sort((a,b)=>weights.get(b)-weights.get(a))
ranked=ranked.slice(0,30)
const phrases=['accounts payable','accounts receivable','general ledger','sap fico','sap fi','sap co','asset accounting','record to report','month end','cost center','bank reconciliation','financial reporting','s/4hana','power bi','balance sheet','internal controls','cash flow','business process','data migration','fixed assets']
const normalized=s=>' '+s.toLowerCase().replace(/[-–,;:.()•\s]+/g,' ')+' '
const relevant=phrases.filter(p=>normalized(job).includes(' '+p+' '))
let score=s=>relevant.filter(p=>normalized(s).includes(' '+p+' ')).length*5+[...new Set(tokens(s).map(stem))].reduce((n,k)=>n+(weights.get(k)||0),0)
let sort=arr=>arr.sort((a,b)=>score(b)-score(a))
let lines=res.trim().split(/\r?\n/).map(s=>s.trim()),out=[],high=[],skills=[],section='',bullet=/^[•●▪◦‣➢✓\uf0b7]|^[-*–] +/
for(let i=0;i<lines.length;){
let s=lines[i++]
if(heading.test(s)){section=s;out.push(s);continue}
if(bullet.test(s)){
let group=[s]
while(i<lines.length&&bullet.test(lines[i]))group.push(lines[i++])
out.push(...sort(group));continue
}
if(/skills|competencies|expertise|tools/i.test(section)||/^.{0,25}(skills|tools):/i.test(s)){
let ix=s.indexOf(':')+1,parts=s.slice(ix).split(/[,;|]/).map(x=>x.trim()).filter(Boolean)
if(parts.length>1&&parts.every(x=>x.length<55)){
sort(parts);skills.push(...parts.filter(x=>score(x)&&x.length<35));s=(ix?s.slice(0,ix)+' ':'')+parts.join(', ')
}}
if(/summary|profile/i.test(section)&&s.length>90)s=sort(s.split(/(?<=[.!?])\s+(?=[A-Z])/)).join(' ')
out.push(s)
}
const matches=ranked.filter(k=>known.has(k)),missing=ranked.filter(k=>!known.has(k))
for(let phrase of relevant){
if(labels.has(phrase))continue
for(let part of phrase.split(' ')){
for(let terms of [matches,missing]){
let pos=terms.indexOf(stem(part))
if(pos>=0)terms.splice(pos,1)
}
}
labels.set(phrase,phrase)
;(normalized(res).includes(' '+phrase+' ')?matches:missing).unshift(phrase)
}
let idx=out.findIndex(x=>heading.test(x))
let focus=[...new Set(sort(skills))].slice(0,5)
if(focus.length>=3&&idx>=1&&!/skills|competencies|expertise|tools/i.test(out[idx]))out.splice(idx,0,'Core skills',focus.join(' • '),'')
let first=job.trim().split('\n')[0].replace(/^(job title|role|position)\s*:\s*/i,'').trim()
if(role)out.splice(1,0,'Target role: '+role)
else if(first.length<70&&/\b(consultant|analyst|engineer|designer|manager|developer|specialist|lead|associate|architect|accountant|administrator|intern|executive|coordinator|director|scientist|officer|technician|writer)\b/i.test(first)&&!/[.!?]/.test(first)&&matches.length)out.splice(1,0,'Target role: '+first)
return {text:out.join('\n'),matches:matches.map(k=>labels.get(k)),missing:missing.map(k=>labels.get(k))}
}
export function summary(text,paragraph){
let lines=text.split('\n'),i=lines.findIndex(x=>/^(professional |career |personal )?(summary|profile):?$/i.test(x.trim()))
if(i>=0){
let next=lines[i+1]||''
lines.splice(i+1,next.length>35&&!heading.test(next)&&!/@|\d{4}|[|]/.test(next)?1:0,paragraph)
}else{
let pos=lines.findIndex(x=>heading.test(x.trim()))
lines.splice(pos>0?pos:Math.min(lines.length,lines[1]?.startsWith('Target role:')?2:1),0,'Professional Summary',paragraph,'')
}
return lines.join('\n')
}
