/* Deliberately synthetic UI demo. No hardware algorithm, firmware or device protocol. */
(function (root) {
  'use strict';
  function validate(settings) {
    if (!settings || !['ISOKINETIC','ISOMETRIC'].includes(settings.mode)) throw new Error('Invalid mode');
    const speed=Number(settings.speed), resistance=Number(settings.resistance), reps=Number(settings.reps);
    if (!Number.isFinite(speed) || speed<5 || speed>120) throw new Error('Invalid speed');
    if (!Number.isFinite(resistance) || resistance<1 || resistance>40) throw new Error('Invalid resistance');
    if (!Number.isInteger(reps) || reps<1 || reps>20) throw new Error('Invalid repetitions');
    return {mode:settings.mode,speed,resistance,reps};
  }
  const round = value => Math.round(value * 10) / 10;
  function sample(time, options) {
    const s=validate(options);
    if (!Number.isFinite(time) || time<0) throw new Error('Invalid time');
    const phase=time*Math.PI/2, wave=(Math.sin(phase-Math.PI/2)+1)/2;
    return {
      elapsed_seconds:round(time),
      activation_percent:round(28+34*wave+3*Math.sin(time*3)),
      torque_Nm:round(s.resistance*(.4+.5*wave)),
      angle_degrees:s.mode==='ISOMETRIC'?65:round(30+70*wave),
      velocity_degrees_per_second:s.mode==='ISOMETRIC'?0:round(s.speed*(.93+.05*Math.sin(time)))
    };
  }
  function summarize(rows, settings, seconds, id, date) {
    const config=validate(settings);
    if (!Array.isArray(rows) || rows.length===0) throw new Error('No demo samples');
    if (!Number.isFinite(seconds) || seconds<0) throw new Error('Invalid duration');
    const peak=Math.max(...rows.map(x=>x.torque_Nm));
    const angles=rows.map(x=>x.angle_degrees);
    return {
      schema:'robud.movel.simulation.v1',simulation:true,source:'synthetic_ui_demo',
      warning:'Not measured device data. Not a validated performance or exercise recommendation.',
      id:String(id),created_at:String(date),settings:config,duration_seconds:round(seconds),
      completed_simulated_repetitions:Math.min(config.reps,Math.floor(seconds/4)),
      peak_torque_Nm:round(peak),mean_activation_percent:round(rows.reduce((sum,x)=>sum+x.activation_percent,0)/rows.length),
      simulated_ROM_degrees:round(Math.max(...angles)-Math.min(...angles)),samples:rows.slice()
    };
  }
  function csv(record) {
    if (!record?.simulation || !Array.isArray(record.samples)) throw new Error('Not a simulation record');
    const keys=['elapsed_seconds','activation_percent','torque_Nm','angle_degrees','velocity_degrees_per_second'];
    const rows=record.samples.map(row=>[true,...keys.map(k=>{
      if (!Number.isFinite(row[k])) throw new Error('Non-numeric demo sample');
      return row[k];
    })].join(','));
    return 'simulation,'+keys.join(',')+'\n'+rows.join('\n')+'\n';
  }
  const engine=Object.freeze({validate,sample,summarize,csv});
  if (typeof module!=='undefined' && module.exports) module.exports=engine;
  else root.MovelDemoEngine=engine;
})(typeof window!=='undefined'?window:this);
