import test from 'node:test';
import assert from 'node:assert/strict';
import {build,all,done,full,score,fresh,plan,validate,seq,validDate} from '../model.mjs';
test('preserva progresión de dominadas y cada familia de rutinas',()=>{
  assert.deepEqual(seq,[[1,1,1,1,1,1],[2,1,2,1,2],[2,2,2,2,2],[2,2,2,2,2,2]]);
  assert.deepEqual([0,1,2,3,4,5].map(k=>all(build(k,0,3)).length),[27,35,26,12,0,1]);
  assert.equal(all(build(1,0,4)).length,42);
  assert.equal(all(build(3,0,5)).length,20);
});
test('calendario y semana inicial',()=>{
  const db=fresh('2026-12-17');assert.equal(db.start,'2026-12-21');
  assert.deepEqual(Array.from({length:7},(_,i)=>plan(db,'2026-12-'+(21+i)).k),[0,4,1,4,2,4,4]);
  assert.equal(plan(db,'2026-12-28').w,1);
  assert.equal(plan(db,'2027-03-01').w,3);
  assert.equal(validDate('2026-02-30'),false);
});
test('XP por serie, finalización, desmarcado, descanso',()=>{
  const db=fresh('2026-12-21'),d=build(5,0,3);db.days['2026-12-21']=d;
  assert.equal(score(db),0);all(d)[0][3]=true;
  assert.equal(done(d).length,1);assert.equal(full(d),true);assert.equal(score(db),30);
  all(d)[0][3]=false;assert.equal(score(db),0);assert.equal(full(build(4,0,3)),false);
});
test('restaura datos de v1 exactamente, rechaza copias incompletas',()=>{
  const x={start:'2026-12-21',days:{'2026-12-21':build(0,0,3)}};
  all(x.days['2026-12-21'])[0][2]=3;all(x.days['2026-12-21'])[0][3]=true;
  assert.deepEqual(validate(JSON.parse(JSON.stringify(x))),{schema:1,...x});
  const broken=structuredClone(x);broken.days['2026-12-21'].groups[0][1].pop();
  assert.throws(()=>validate(broken));assert.throws(()=>validate({...x,schema:9}));assert.throws(()=>validate({...x,start:'2026-02-30'}));
});
