import {clock,timeValue,minutes,shiftSchedule,lanes} from './scheduler.js';
const $=id=>document.getElementById(id);
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const key='pivot-v1-'+today(), wakeKey='pivot-wake-v1';
const sample=[
 {id:'a',name:'Morning study',type:'work',start:450,duration:60},
 {id:'b',name:'Breakfast',type:'work',start:510,duration:30},
 {id:'c',name:'Project work',type:'work',start:540,duration:120},
 {id:'d',name:'Class',type:'pillar',start:720,duration:60},
 {id:'e',name:'Homework',type:'work',start:810,duration:90},
 {id:'f',name:'Exercise',type:'work',start:1020,duration:45}
];
let tasks,wake=420,history=[],offset=0,editing=null;
try {
 const saved=localStorage.getItem(key);
 tasks=saved?JSON.parse(saved):structuredClone(sample);
 if(!Array.isArray(tasks)) throw Error('Invalid saved plan');
 const w=Number(localStorage.getItem(wakeKey));if(w>=0&&w<1440&&localStorage.getItem(wakeKey)!==null) wake=w;
} catch {tasks=structuredClone(sample); notify('Saved data could not be read. Showing an example plan.');}
function notify(message){$('previewText').textContent=message}
function persist(){try{localStorage.setItem(key,JSON.stringify(tasks));localStorage.setItem(wakeKey,String(wake));return true}catch{notify('Device storage is unavailable. Changes may be lost on refresh.');return false}}
function snapshot(){history.push(structuredClone(tasks));if(history.length>30)history.shift()}
function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function durationText(n){return n>=60?(Math.floor(n/60)+'h'+(n%60?' '+n%60+'m':'')):n+' min'}
function render(view=tasks){
 $('dateTitle').textContent=new Intl.DateTimeFormat('en',{weekday:'long',month:'long',day:'numeric'}).format(new Date());
 const tl=$('timeline');tl.replaceChildren();
 const start=Math.floor(Math.min(wake,...view.map(t=>t.start))/60)*60;
 const end=Math.min(1440,Math.max(1260,Math.ceil(Math.max(wake,...view.map(t=>t.start+t.duration))/60)*60));
 const scale=1.55, width=(end-start)*scale;
 const layout=lanes(view);
 tl.style.width=width+'px';tl.style.height=Math.max(150,48+layout.count*68+14)+'px';
 for(let m=start;m<end;m+=60){
  const tick=element('div','tick');tick.style.left=(m-start)*scale+'px';
  tick.append(element('span','',clock(m)));tl.append(tick);
 }
 for(const t of layout.items){
  const b=element('button','block '+t.type+(t.done?' done':''));
  b.style.left=(t.start-start)*scale+'px';b.style.width=Math.max(5,t.duration*scale-4)+'px';b.style.top=(43+t.lane*68)+'px';
  b.append(element('b','',t.name),element('small','',clock(t.start)+' · '+durationText(t.duration)));
  b.title=t.name+' · '+clock(t.start)+' · '+durationText(t.duration);
  b.setAttribute('aria-label','Edit '+b.title);b.onclick=()=>openEditor(t.id);tl.append(b);
 }
 const now=new Date(),m=now.getHours()*60+now.getMinutes();
 if(m>=start&&m<end){const line=element('div','now-line');line.style.left=(m-start)*scale+'px';line.title='Current time';tl.append(line)}
 $('empty').hidden=view.length>0;
 $('summary').textContent=view.length+' tasks · '+view.filter(t=>t.done).length+' completed';
 $('undo').disabled=!history.length;
 const list=$('taskList');list.replaceChildren();
 for(const t of [...view].sort((a,b)=>a.start-b.start)){
  const row=element('div','task-row'+(t.done?' completed':''));
  const check=element('input');check.type='checkbox';check.checked=!!t.done;check.disabled=offset!==0;
  check.setAttribute('aria-label','Mark '+t.name+' completed');
  check.onchange=()=>{snapshot();tasks.find(x=>x.id===t.id).done=check.checked;persist();render()};
  const info=element('div','task-info');info.append(element('b','',t.name),element('small','',clock(t.start)+' · '+durationText(t.duration)));
  const tag=element('span','tag',t.type==='work'?'Working':'Pillar');
  const edit=element('button','secondary','Edit');edit.disabled=offset!==0;edit.onclick=()=>openEditor(t.id);
  row.append(check,info,tag,edit);list.append(row);
 }
}
function resetShift(){offset=0;$('shift').value=0;$('shiftValue').textContent='0 min';$('apply').disabled=true;notify('Move the slider to preview an adjustment.')}
$('shift').oninput=()=>{
 offset=Number($('shift').value);$('shiftValue').textContent=offset+' min';
 if(!offset){resetShift();render();return}
 const result=shiftSchedule(tasks,offset,wake);render(result.tasks);
 $('apply').disabled=!!result.warnings.length;
 notify(result.warnings.length?result.warnings.join(' '):'Preview · fixed commitments stay in place.');
};
$('apply').onclick=()=>{if(!offset)return;const result=shiftSchedule(tasks,offset,wake);if(result.warnings.length)return;snapshot();tasks=result.tasks;const ok=persist();resetShift();render();if(ok)notify('Shift applied. Undo is available.')};
$('undo').onclick=()=>{if(!history.length)return;tasks=history.pop();const ok=persist();resetShift();render();if(ok)notify('Previous schedule restored.')};
const form=$('taskForm');
function openEditor(id=null){
 if(offset){resetShift();render()}
 editing=id;const t=tasks.find(x=>x.id===id);
 $('editorTitle').textContent=t?'Edit task':'Add task';$('delete').hidden=!t;
 form.elements.name.value=t?.name||'';form.elements.type.value=t?.type||'work';
 form.elements.start.value=timeValue(t?.start??Math.min(1435,Math.max(wake,new Date().getHours()*60+Math.floor(new Date().getMinutes()/5)*5)));
 form.elements.duration.value=t?.duration??30;form.elements.description.value=t?.description||'';form.elements.done.checked=!!t?.done;
 $('formError').textContent='';$('editor').showModal();
}
$('add').onclick=()=>openEditor();$('cancel').onclick=()=>$('editor').close();
$('delete').onclick=()=>{snapshot();tasks=tasks.filter(t=>t.id!==editing);persist();$('editor').close();render()};
form.onsubmit=e=>{
 e.preventDefault();const f=form.elements,name=f.name.value.trim(),start=minutes(f.start.value),duration=Number(f.duration.value),type=f.type.value;
 const error=msg=>$('formError').textContent=msg;
 if(!name||!Number.isFinite(start)||duration<5||start+duration>1440){error('Enter a name and a time range ending by midnight.');return}
 if(start<wake){error('Choose a start time at or after your wake-up time.');return}
 const overlap=tasks.some(t=>t.id!==editing&&t.type!==type&&start<t.start+t.duration&&start+duration>t.start);
 if(overlap){error('This time overlaps a '+(type==='work'?'Pillar':'Working task')+'. Choose another time.');return}
 snapshot();const task={id:editing||crypto.randomUUID(),name,type,start,duration,description:f.description.value.trim(),done:f.done.checked};
 if(editing)tasks=tasks.map(t=>t.id===editing?task:t);else tasks.push(task);
 persist();$('editor').close();render();
};
$('settings').onclick=()=>{$('wake').value=timeValue(wake);$('settingsError').textContent='';$('settingsDialog').showModal()};
$('settingsCancel').onclick=()=>$('settingsDialog').close();
$('settingsForm').onsubmit=e=>{e.preventDefault();const next=minutes($('wake').value);if(tasks.some(t=>t.start<next)){$('settingsError').textContent='Wake-up time must be at or before the earliest task.';return}wake=next;persist();resetShift();render();$('settingsDialog').close()};
render();setInterval(()=>render(offset?shiftSchedule(tasks,offset,wake).tasks:tasks),60000);

$('backup').onclick=()=>{$('backupMessage').textContent='';$('importPlan').value='';$('backupDialog').showModal()};
$('backupClose').onclick=()=>$('backupDialog').close();
$('exportPlan').onclick=()=>{
 const blob=new Blob([JSON.stringify({version:1,date:today(),wake,tasks},null,2)],{type:'application/json'});
 const link=document.createElement('a'),url=URL.createObjectURL(blob);
 link.href=url;link.download='pivot-'+today()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('importPlan').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  const data=JSON.parse(await file.text());
  if(data.version!==1||!Number.isInteger(data.wake)||data.wake<0||data.wake>=1440||!Array.isArray(data.tasks)||data.tasks.length>500)throw Error();
  const ids=new Set();
  const imported=data.tasks.map(t=>{
   if(!t||typeof t.id!=='string'||ids.has(t.id)||typeof t.name!=='string'||!t.name.trim()||t.name.length>80||!['work','pillar'].includes(t.type)||!Number.isInteger(t.start)||!Number.isInteger(t.duration)||t.start<data.wake||t.duration<5||t.start+t.duration>1440)throw Error();
   ids.add(t.id);return {id:t.id,name:t.name,type:t.type,start:t.start,duration:t.duration,done:!!t.done,description:typeof t.description==='string'?t.description:''};
  });
  if(!confirm('Replace today’s plan with this backup?'))return;
  snapshot();tasks=imported;wake=data.wake;persist();resetShift();render();
  $('backupMessage').textContent='Backup restored to today’s plan.';
 }catch{$('backupMessage').textContent='This file is not a valid PIVOT backup.'}
};
