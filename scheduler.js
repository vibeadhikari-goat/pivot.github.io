export const clock = m => { const h=Math.floor(m/60); return `${h%12||12}:${String(m%60).padStart(2,'0')} ${h<12?'AM':'PM'}`; };
export const timeValue = m => `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
export const minutes = s => { const [h,m]=s.split(':').map(Number); return h*60+m; };
// Place flexible tasks in the first available gap, retaining their order.
export function shiftSchedule(tasks, offset, wake) {
  const fixed=tasks.filter(t=>t.type==='pillar').map(t=>({...t})).sort((a,b)=>a.start-b.start);
  const working=tasks.filter(t=>t.type==='work').map(t=>({...t})).sort((a,b)=>a.start-b.start);
  let cursor=wake+offset, warnings=[];
  const placed=[];
  for(const task of working) {
    if(task.done) { placed.push(task); continue; }
    const minimum=Math.min(task.duration,Math.max(10,Math.ceil(task.duration*.8/5)*5));
    let duration=minimum, start=Math.max(task.start+offset,cursor,wake+offset);
    for(const p of fixed) {
      if(start>=p.start+p.duration) continue;
      if(start+duration<=p.start) break;
      start=p.start+p.duration;
    }
    if(start+duration>1440) {
      warnings.push(task.name+' could not fit before midnight and was left in place.');
      placed.push(task); continue;
    }
    // Prefer the original duration where the next pillar leaves room.
    const next=fixed.find(p=>p.start>=start);
    duration=Math.min(task.duration,next?next.start-start:1440-start);
    placed.push({...task,start,duration}); cursor=start+duration;
  }
  const byId=new Map([...fixed,...placed].map(t=>[t.id,t]));
  return {tasks:tasks.map(t=>byId.get(t.id)),warnings};
}
export function lanes(tasks) {
  const ends=[], result=[];
  for(const task of [...tasks].sort((a,b)=>a.start-b.start||b.duration-a.duration)) {
    let lane=ends.findIndex(end=>end<=task.start);
    if(lane<0) lane=ends.length;
    ends[lane]=task.start+task.duration; result.push({...task,lane});
  }
  return {items:result,count:ends.length};
}
