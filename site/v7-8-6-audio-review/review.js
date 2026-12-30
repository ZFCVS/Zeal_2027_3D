const $=s=>document.querySelector(s);
const rows=await (await fetch('lines.json')).json();
const takes=rows.flatMap(d=>d.takes);
const namespace='zeal:tamil-review:round3:';
const key=(d,t)=>namespace+JSON.stringify([d.id,d.line,t.recordingId,t.version,t.sha256]);
const states=new Map(),buffers=new Map();
const offline=new OfflineAudioContext(1,1,24000);
let context,active=0,playing=[],ticket=0;
const status=s=>$('#status').textContent=s;
function warn(){ $('#notice').textContent='Browser storage is unavailable. Export before leaving this page.' }
for(const row of rows)for(const t of row.takes){
  let v;
  try{v=JSON.parse(localStorage.getItem(key(row,t)))}catch{warn()}
  const decision=['Approved','Rejected','Pending'].includes(v?.finalDecision)?v.finalDecision:t.take==='R3'?'Pending':'Approved';
  states.set(t,{finalDecision:decision,finalPreferred:decision==='Approved'&&v?.finalPreferred===true,
    additionalComments:typeof v?.additionalComments==='string'?v.additionalComments:''});
}
function save(d,t){
  try{localStorage.setItem(key(d,t),JSON.stringify(states.get(t)))}catch{warn()}
}
const preferred=d=>d.takes.find(t=>states.get(t).finalPreferred&&buffers.has(t));
function summary(){
  const chosen=rows.filter(preferred).length;
  status(chosen+' of 4 preferred · '+rows.filter(d=>states.get(d.takes[1]).finalDecision==='Pending').length+' revisions pending');
}
function stop(){
  ticket++;
  for(const {node} of playing)try{node.stop()}catch{}
  playing=[];
  for(const card of document.querySelectorAll('article')){
    card.dataset.playing='false';
    card.querySelector('.play').textContent='▶ Play';
    card.querySelector('progress').value=0;
  }
  $('#compare').textContent='Play both';
}
async function play(list){
  const toggle=playing.length&&(list.length===2||playing.some(s=>s.t===list[0]&&s.el.dataset.playing==='true'));
  stop();
  if(toggle)return;
  const id=ticket;
  try{
    context??=new AudioContext();
    await context.resume();
    if(ticket!==id)return;
    let at=context.currentTime+.04;
    $('#compare').textContent='Stop';
    for(const t of list){
      const node=context.createBufferSource();
      node.buffer=buffers.get(t);node.connect(context.destination);
      node.start(at);
      playing.push({node,t,el:document.getElementById(t.recordingId),at});
      at+=node.buffer.duration+.55;
    }
    function frame(){
      if(ticket!==id)return;
      const now=context.currentTime;
      if(now>=at-.55)return stop();
      for(const {node,el,at} of playing){
        const n=(now-at)/node.buffer.duration;
        const on=n>=0&&n<1;
        if(el.dataset.playing!==String(on)){
          el.dataset.playing=String(on);
          el.querySelector('.play').textContent=on?'■ Stop':'▶ Play';
        }
        el.querySelector('progress').value=Math.min(1,Math.max(0,n));
      }
      requestAnimationFrame(frame);
    }
    frame();
  }catch{stop();status('Playback failed. Tap Play again or download the WAV.')}
}
window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
function refresh(d){
  for(const t of d.takes){
    const el=document.getElementById(t.recordingId);
    const label=el.querySelector('small');
    const state=states.get(t);
    label.dataset.state=state.finalDecision;
    label.textContent=buffers.has(t)?state.finalDecision:'Unavailable';
    for(const b of el.querySelectorAll('[data-vote]')){
      const v=b.dataset.vote;
      b.disabled=!buffers.has(t)||(v==='preferred'&&state.finalDecision!=='Approved');
      b.setAttribute('aria-pressed',String(v==='preferred'?state.finalPreferred:state.finalDecision===v));
      if(v==='preferred')b.textContent=state.finalPreferred?'★ Preferred':'☆ Preferred';
    }
  }
  summary();
}
function render(i){
  stop();active=i;
  const d=rows[i];
  document.querySelectorAll('nav button').forEach((el,k)=>el.setAttribute('aria-current',String(k===i)));
  $('#cards').replaceChildren();
  $('#event').textContent=d.event;
  $('#line').textContent=d.line;$('#meaning').textContent=d.meaning;
  $('#compare').disabled=!d.takes.every(t=>buffers.has(t));
  $('#compare').onclick=()=>play(d.takes);
  for(const t of d.takes){
    const el=$('#card').content.firstElementChild.cloneNode(true);
    el.id=t.recordingId;el.querySelector('.role').textContent=t.take==='R3'?'New performance':'Game recording';
    const state=states.get(t),button=el.querySelector('.play');
    button.disabled=!buffers.has(t);button.onclick=()=>play([t]);
    el.querySelector('time').textContent=t.duration.toFixed(2)+' s';
    for(const b of el.querySelectorAll('[data-vote]'))b.onclick=()=>{
      const v=b.dataset.vote;
      if(v==='preferred'){
        state.finalPreferred=!state.finalPreferred;
        for(const other of d.takes)if(other!==t){states.get(other).finalPreferred=false;save(d,other)}
      }else{
        state.finalDecision=v;
        if(v!=='Approved')state.finalPreferred=false;
      }
      save(d,t);refresh(d);
    };
    const box=el.querySelector('textarea');
    box.value=state.additionalComments;box.oninput=()=>{state.additionalComments=box.value;save(d,t)};
    for(const ext of ['wav','mp3']){
      const a=document.createElement('a');a.href=t.recordingId+'.'+ext;a.download=a.href.split('/').pop();
      a.textContent='Download '+ext.toUpperCase();el.querySelector('.links').append(a);
    }
    $('#cards').append(el);
  }
  refresh(d);
}
$('#export').onclick=()=>{
  const result={version:'V7.8.6',reviewRound:3,dialogues:rows.map(d=>({...d,
    preferredTake:preferred(d)?.recordingId??null,takes:d.takes.map(t=>({...t,...states.get(t)}))}))};
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}));
  a.download='ZEAL-V786-R3-decisions.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
await Promise.allSettled(takes.map(async t=>{
 const b=await (await fetch(t.recordingId+'.wav')).arrayBuffer();
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');
 if(hash!==t.sha256)throw Error('Recording changed');
 const decoded=await offline.decodeAudioData(b);
 if(Math.abs(decoded.duration-t.duration)>.001)throw Error('Invalid duration');
 buffers.set(t,decoded);
}));
['Direct impact','Near miss','Serious collision','Lane crossing'].forEach((title,i)=>{
  const b=document.createElement('button');b.textContent='ABCD'[i]+' · '+title;b.onclick=()=>render(i);$('nav').append(b);
});
render(active);
$('#export').disabled=buffers.size!==takes.length;
if($('#export').disabled)$('#notice').textContent='Some recordings did not load. Refresh before exporting.';
