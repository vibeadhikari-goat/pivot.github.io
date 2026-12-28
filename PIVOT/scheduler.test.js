import test from 'node:test';
import assert from 'node:assert/strict';
import {shiftSchedule,lanes} from './scheduler.js';
test('fixed commitments stay fixed and work avoids them',()=>{
 const tasks=[{id:'w',type:'work',name:'Study',start:540,duration:120},{id:'p',type:'pillar',name:'Class',start:720,duration:60}];
 const {tasks:out,warnings}=shiftSchedule(tasks,120,420);
 assert.equal(warnings.length,0);assert.deepEqual(out[1],tasks[1]);
 assert.ok(out[0].start>=780||out[0].start+out[0].duration<=720);
 assert.equal(tasks[0].start,540);
});
test('compression respects minimum and fits gaps',()=>{
 const {tasks}=shiftSchedule([{id:'w',type:'work',name:'Study',start:480,duration:60},{id:'p',type:'pillar',name:'Class',start:550,duration:60}],20,420);
 assert.equal(tasks[0].start,500);assert.equal(tasks[0].duration,50);
});
test('overflow is reported and tasks are retained',()=>{
 const {tasks,warnings}=shiftSchedule([{id:'w',type:'work',name:'Late',start:1400,duration:40}],120,420);
 assert.equal(tasks.length,1);assert.equal(warnings.length,1);
});
test('overlapping tasks occupy separate lanes',()=>{
 const result=lanes([{start:60,duration:60},{start:90,duration:30},{start:120,duration:15}]);
 assert.equal(result.count,2);
});
