const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../public/studio/demo-engine.js');
const settings = {mode:'ISOKINETIC',speed:60,resistance:10,reps:5};

test('valid settings are normalized',()=>{assert.deepEqual(E.validate({...settings,reps:'5'}),settings);});
test('unknown modes are rejected',()=>{assert.throws(()=>E.validate({...settings,mode:'CUSTOM'}));});
test('unsafe or invalid numerical inputs are rejected for UI demo',()=>{
 for(const x of [NaN,Infinity,-1,0,121,'abc']) assert.throws(()=>E.validate({...settings,speed:x}));
 for(const x of [0,41,NaN,Infinity]) assert.throws(()=>E.validate({...settings,resistance:x}));
 for(const x of [0,21,1.5,NaN]) assert.throws(()=>E.validate({...settings,reps:x}));
});
test('synthetic samples are bounded and finite for all modes',()=>{
 for(const mode of ['ISOKINETIC','ISOMETRIC']) for(let time=0;time<80;time+=.1){
  const p=E.sample(time,{...settings,mode});
  assert(Object.values(p).every(Number.isFinite));
  assert(p.activation_percent>=0&&p.activation_percent<=100);
  assert(p.torque_Nm>=0&&p.torque_Nm<=settings.resistance);
  if(mode==='ISOMETRIC'){assert.equal(p.angle_degrees,65);assert.equal(p.velocity_degrees_per_second,0);}
 }
});
test('negative or invalid time is rejected',()=>{for(const t of [-1,Infinity,NaN])assert.throws(()=>E.sample(t,settings));});
test('summary carries an explicit simulation label and correct peak/ROM',()=>{
 const rows=Array.from({length:41},(_,i)=>E.sample(i/10,settings));
 const r=E.summarize(rows,settings,4,'sample','2026-12-12T00:00:00Z');
 assert.equal(r.simulation,true);assert.equal(r.source,'synthetic_ui_demo');
 assert.equal(r.peak_torque_Nm,9);assert.equal(r.simulated_ROM_degrees,70);assert.equal(r.completed_simulated_repetitions,1);
 assert.equal(r.samples.length,41);assert.notEqual(r.samples,rows);
});
test('empty records are rejected',()=>{assert.throws(()=>E.summarize([],settings,0,'id','date'));});
test('CSV labels all records as simulation and includes required columns',()=>{
 const r=E.summarize([E.sample(0,settings),E.sample(1,settings)],settings,1,'id','date');
 const csv=E.csv(r);assert(csv.startsWith('simulation,elapsed_seconds,'));assert.equal(csv.trim().split('\n').length,3);
 assert(csv.trim().split('\n').slice(1).every(line=>line.startsWith('true,')));
});
test('CSV export rejects non-finite values and non-simulation data',()=>{
 assert.throws(()=>E.csv({simulation:false,samples:[]}));
 assert.throws(()=>E.csv({simulation:true,samples:[{elapsed_seconds:NaN}]}));
});
