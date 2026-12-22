import {questions,build} from './builder.mjs'
export function setup($,finish){
let step=0,data=questions.map(()=>[{}])
let box=$('wizard'),fields=$('fields')
function button(text,action){
let b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;return b
}
function draw(){
const [title,hint,repeat,...items]=questions[step]
$('step').textContent='Step '+(step+1)+' of '+questions.length
$('track').value=step+1;$('question').textContent=title;$('hint').textContent=hint
fields.replaceChildren()
let last=step===questions.length-1
$('preview').hidden=!last
if(last)$('preview').textContent=build(data)
data[step].forEach((row,i)=>{
let grid=document.createElement('div');grid.className='inputs'
for(let [key,label,example,large] of items){
let l=document.createElement('label'),f=document.createElement(large?'textarea':'input')
if(large)l.className='wide'
f.value=row[key]||'';f.placeholder=example;f.required=key==='name'
if(key==='email')f.type='email'
f.oninput=()=>{row[key]=f.value.trim();f.setCustomValidity(key==='name'&&!row[key]?'Enter your name.':'')}
l.append(label,f);grid.append(l)
}
fields.append(grid)
if(repeat&&data[step].length>1)fields.append(button('Remove '+repeat+' '+(i+1),()=>{data[step].splice(i,1);draw()}))
})
if(repeat)fields.append(button('+ Add another '+repeat,()=>{data[step].push({});draw();fields.querySelector('.inputs:last-of-type input')?.focus()}))
$('previous').hidden=!step;$('continue').textContent=last?'Generate resume':'Continue'
$('notice').textContent='';box.scrollTop=0
}
$('resetForm').onclick=()=>{if(confirm('Clear the questionnaire answers and start a new resume?')){step=0;data=questions.map(()=>[{}]);draw()}}
$('builder').onclick=()=>{box.showModal();draw()}
$('previous').onclick=()=>{step--;draw()}
$('answers').onsubmit=e=>{
e.preventDefault()
if(step<questions.length-1){step++;draw();return}
let source=build(data)
if(!data.slice(1,5).some(rows=>rows.some(r=>Object.values(r).some(Boolean)))){
$('notice').textContent='Go back and add at least one qualification, experience, project, skill or summary.';return
}
box.close();finish(source,data[0][0].role||'',data[5][0].job||'',data[5][0].company||'')
}
}
