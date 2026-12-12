(() => {
  'use strict';
  const root=document.querySelector('[data-demo]'); if(!root) return;
  const E=window.MovelDemoEngine; if(!E) return;
  const $=id=>document.getElementById(id);
  const en=document.documentElement.lang==='en';
  const t=(ko,eng)=>en?eng:ko;
  const STORE='robud-movel-simulation-v3';
  const state={running:false,timer:null,rows:[],seconds:0,settings:null,record:null,start:0};
  const message=value=>{$('demo-message').textContent=value;};
  const clock=value=>`${Math.floor(value/60).toString().padStart(2,'0')}:${Math.floor(value%60).toString().padStart(2,'0')}`;
  function save(){
    try {
      if($('remember-demo').checked && state.record) localStorage.setItem(STORE,JSON.stringify(state.record));
      else localStorage.removeItem(STORE);
    } catch (_) { message(t('브라우저 저장을 사용할 수 없습니다. JSON·CSV로 직접 내보내세요.','Browser storage is unavailable. Export JSON or CSV instead.')); }
  }
  function draw(){
    const rows=state.rows.slice(-300);
    if(!rows.length) return;
    const minT=rows[0].elapsed_seconds, span=Math.max(10, rows[rows.length-1].elapsed_seconds-minT);
    const make=(key,scale)=>rows.map((r,i)=>`${i?'L':'M'}${(30+(r.elapsed_seconds-minT)/span*755).toFixed(2)} ${(265-r[key]/scale*240).toFixed(2)}`).join(' ');
    $('demo-torque-path').setAttribute('d',make('torque_Nm',40));
    $('demo-angle-path').setAttribute('d',make('angle_degrees',120));
    const last=rows[rows.length-1];
    for(const [id,key] of [['activation','activation_percent'],['torque','torque_Nm'],['angle','angle_degrees'],['velocity','velocity_degrees_per_second']]) $('metric-'+id).textContent=last[key].toFixed(1);
    $('demo-clock').textContent=clock(state.seconds);
    $('demo-progress').textContent=t('가상 반복 진행','Simulated repetitions')+` ${Math.min(state.settings.reps,Math.floor(state.seconds/4))} / ${state.settings.reps}`;
  }
  function renderSummary(){
    if(!state.record) return;
    const r=state.record,wrap=$('demo-summary');wrap.className='demo-summary-grid';wrap.replaceChildren();
    for(const [label,value] of [[t('최대 가상 토크','Peak simulated torque'),r.peak_torque_Nm+' N·m'],[t('평균 가상 활성도','Mean simulated activation'),r.mean_activation_percent+'%'],[t('가상 관절 가동 범위','Simulated ROM'),r.simulated_ROM_degrees+'°'],[t('데모 시간','Demo duration'),clock(r.duration_seconds)]]){
      const article=document.createElement('article'),caption=document.createElement('span'),val=document.createElement('strong');
      caption.textContent=label;val.textContent=value;article.append(caption,val);wrap.append(article);
    }
    $('export-json').disabled=false;$('export-csv').disabled=false;
  }
  function setControls(running){
    for(const id of ['demo-mode','demo-speed','demo-resistance','demo-reps','demo-start']) $(id).disabled=running;
    $('demo-stop').disabled=!running;
    if(!running) $('demo-speed').disabled=$('demo-mode').value==='ISOMETRIC';
    $('demo-state').textContent=running?t('데모 실행 중','SIMULATING'):t('시작 대기','READY');
  }
  function stop(){
    if(!state.running) return;
    clearInterval(state.timer);state.running=false;setControls(false);
    state.record=E.summarize(state.rows,state.settings,state.seconds,'demo-'+Date.now().toString(36),new Date().toISOString());
    save();renderSummary();$('demo-state').textContent=t('기록 완료','RECORDED');
    message(t('시뮬레이션 기록을 만들었습니다. 실제 장치 측정 결과가 아닙니다.','Simulation record created. It is not a real device measurement.'));
  }
  function tick(){
    state.seconds=Math.min((performance.now()-state.start)/1000,state.settings.reps*4);
    state.rows.push(E.sample(state.seconds,state.settings));
    if(state.rows.length>1000) state.rows.shift();
    draw();
    if(state.seconds>=state.settings.reps*4) stop();
  }
  $('demo-form').addEventListener('submit',event=>{
    event.preventDefault();if(state.running || !$('demo-form').reportValidity()) return;
    try { state.settings=E.validate({mode:$('demo-mode').value,speed:$('demo-speed').value,resistance:$('demo-resistance').value,reps:$('demo-reps').value}); }
    catch (_) { message(t('입력 범위를 확인해 주세요.','Check the input ranges.'));return; }
    state.seconds=0;state.rows=[E.sample(0,state.settings)];state.running=true;state.start=performance.now();
    state.record=null;$('export-json').disabled=true;$('export-csv').disabled=true;
    $('demo-summary').className='empty-state';$('demo-summary').textContent=t('세션 진행 중입니다. 종료 후 요약을 확인하세요.','Session running. End it to view a summary.');
    setControls(true);message('');draw();state.timer=setInterval(tick,100);
  });
  $('demo-stop').addEventListener('click',stop);
  $('demo-mode').addEventListener('change',()=>{$('demo-speed').disabled=$('demo-mode').value==='ISOMETRIC';});
  $('remember-demo').addEventListener('change',save);
  function download(type){
    if(!state.record) return;
    const content=type==='json'?JSON.stringify(state.record,null,2):E.csv(state.record);
    const link=document.createElement('a');const object=URL.createObjectURL(new Blob([content],{type:type==='json'?'application/json':'text/csv;charset=utf-8'}));
    link.href=object;link.download=`movel-simulation-${state.record.id}.${type}`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(object),1000);
    message(t('시뮬레이션 파일 내보내기를 시작했습니다.','Simulation file export started.'));
  }
  $('export-json').addEventListener('click',()=>download('json'));
  $('export-csv').addEventListener('click',()=>download('csv'));
  $('clear-demo').addEventListener('click',()=>{
    if(state.running) {message(t('실행 중인 데모를 먼저 종료해 주세요.','End the running demo first.'));return;}
    state.record=null;state.rows=[];state.seconds=0;
    try{localStorage.removeItem(STORE);}catch(_){}
    $('remember-demo').checked=false;$('demo-summary').className='empty-state';
    $('demo-summary').textContent=t('저장된 데모 기록이 없습니다.','No demo record is stored.');
    $('export-json').disabled=true;$('export-csv').disabled=true;
    $('demo-torque-path').setAttribute('d','');$('demo-angle-path').setAttribute('d','');
    for(const id of ['activation','torque','angle','velocity']) $('metric-'+id).textContent='—';
    $('demo-clock').textContent='00:00';$('demo-state').textContent=t('시작 대기','READY');$('demo-progress').textContent=t('데모 시작 후 가상 신호가 표시됩니다.','Start the demo to display simulated signals.');
    message(t('브라우저와 페이지의 데모 기록을 지웠습니다. 내보낸 파일은 직접 관리해 주세요.','Demo records cleared from the page and browser. Exported files remain under your control.'));
  });
  try {
    const stored=JSON.parse(localStorage.getItem(STORE)||'null');
    if(stored?.schema==='robud.movel.simulation.v1' && stored.simulation===true && Array.isArray(stored.samples) && stored.samples.length<=1000){
      E.validate(stored.settings);E.csv(stored);
      if(['peak_torque_Nm','mean_activation_percent','simulated_ROM_degrees','duration_seconds'].every(k=>Number.isFinite(stored[k]))){
        state.record=stored;$('remember-demo').checked=true;renderSummary();
      }
    }
  }catch(_) { /* Missing, blocked or invalid local data never prevents the demo from running. */ }
  window.addEventListener('pagehide',()=>{clearInterval(state.timer);});
})();
