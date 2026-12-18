const CARDS = [
  "Pleacă / întoarce-te și dă-le pace",
  "Spune-le să se oprească!",
  "Treci la o altă activitate / ocupă-te cu altceva",
  "Discută despre asta / lămurește situația prin vorbă",
  "Formulează un mesaj la persoana I, exprimând ce simți, ce gândești și de ce ai nevoie",
  "Cere-ți scuze",
  "Așteaptă și liniștește-te / ia o pauză să-ți treacă supărarea",
  "Ignoră",
  "Folosește jocul „Piatră, hârtie, foarfecă” pentru a alege una dintre soluțiile propuse",
  "Altceva / ceva diferit"
];
const SEG = 360 / CARDS.length;
const $ = id => document.getElementById(id);
const wheel=$('wheel'), card=$('card'), text=$('text'), label=$('label'), btn=$('spin'),
      pointer=$('pointer'), ring=$('ring'), hist=$('hist'), soundBtn=$('sound');
let rotation=0, spinning=false, sound=true, lastSeg=-1, raf=0, actx=null, turn=0, lastP=null;
const history=[], lead=$('leadRoata'), turns=$('turns'), LEAD1=lead.textContent;
const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;');

function renderHist(){
  if(!history.length){hist.innerHTML='<li class="empty" style="counter-increment:none">Aici apar soluțiile obținute.</li>';return}
  const two=Players.two;
  hist.innerHTML=history.map(h=>'<li>'+(two?'<b class="who w'+h.p+'">'+esc(Players.name(h.p))+'</b>':'')+'<span>'+esc(h.t)+'</span></li>').join('');
}
function renderTurn(){
  const two=Players.two;
  lead.textContent=two?'Învârtiți roata pe rând și descoperiți ce puteți face mai departe.':LEAD1;
  turns.querySelectorAll('.turn').forEach(b=>{b.classList.toggle('on',+b.dataset.p===turn);b.disabled=spinning});
  renderHist();
}
turns.querySelectorAll('.turn').forEach(b=>b.onclick=()=>{if(spinning)return;turn=+b.dataset.p;renderTurn()});
window.addEventListener('players:change',e=>{
  renderTurn();
  if(e.detail.type==='mode'&&!spinning){
    card.className='card idle';label.className='label';label.textContent='Soluția ta';
    text.textContent='Apasă pe roată sau pe buton ca să afli.';
  }
});
renderHist();

function beep(f=700,d=.04,v=.05){
  if(!sound) return;
  try{
    actx = actx || new (window.AudioContext||window.webkitAudioContext)();
    const o=actx.createOscillator(), g=actx.createGain();
    o.type='triangle'; o.frequency.value=f; g.gain.setValueAtTime(v,actx.currentTime);
    g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+d);
    o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime+d);
  }catch(e){}
}
function currentAngle(){
  const m=getComputedStyle(wheel).transform;
  if(m==='none') return 0;
  const [a,b]=m.slice(7,-1).split(',').map(Number);
  return ((Math.atan2(b,a)*180/Math.PI)+360)%360;
}
function segAt(a){ return Math.floor(((360-a)%360)/SEG); }

function watch(){
  const s=segAt(currentAngle());
  if(s!==lastSeg){
    lastSeg=s;
    pointer.classList.remove('tick'); void pointer.offsetWidth; pointer.classList.add('tick');
    beep(520+Math.random()*80);
  }
  if(spinning) raf=requestAnimationFrame(watch);
}
function spin(){
  if(spinning) return;
  if(actx&&actx.state==='suspended') actx.resume();
  spinning=true; btn.disabled=true; card.className='card idle spinning'; lastP=Players.two?turn:null;
  turns.querySelectorAll('.turn').forEach(b=>b.disabled=true);
  label.className='label'; label.textContent='Se învârte…';
  text.textContent=Players.two?'Se alege soluția lui '+Players.name(turn):'Se alege soluția ta';
  const nTurns=5+Math.floor(Math.random()*3);
  const target=rotation+nTurns*360+Math.random()*360;
  const dur=5200+Math.random()*1200;
  wheel.style.transition=`transform ${dur}ms cubic-bezier(.12,.62,.08,1)`;
  wheel.style.transform=`rotate(${target}deg)`;
  rotation=target; lastSeg=-1; raf=requestAnimationFrame(watch);
  setTimeout(done,dur+80);
}
function done(){
  spinning=false; cancelAnimationFrame(raf); btn.disabled=false;
  const idx=segAt(((rotation%360)+360)%360), t=CARDS[idx];
  const two=Players.two, who=two?lastP:null;
  card.className='card hit pop'; label.className='label'+(two?' w'+who:'');
  label.textContent=two?'Soluția lui '+Players.name(who):'Soluția ta'; text.textContent=t;
  ring.classList.remove('glow'); void ring.offsetWidth; ring.classList.add('glow');
  history.unshift({t,p:who===null?turn:who}); if(history.length>6) history.pop();
  if(two) turn=1-turn;          // rândul trece la cealaltă persoană
  renderTurn();
  [660,830,990].forEach((f,i)=>setTimeout(()=>beep(f,.16,.07),i*110));
  confetti();
}
btn.onclick=wheel.onclick=$('hub').onclick=spin;
soundBtn.onclick=()=>{sound=!sound;soundBtn.setAttribute('aria-pressed',sound);soundBtn.textContent=sound?'🔊 Sunet pornit':'🔇 Sunet oprit'};

/* confetti */
const cv=$('fx'), cx=cv.getContext('2d'); let parts=[];
function size(){cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio}
addEventListener('resize',size); size();
function confetti(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const r=wheel.getBoundingClientRect(), ox=(r.left+r.width/2)*devicePixelRatio, oy=(r.top+r.height/2)*devicePixelRatio;
  const cols=['#f7941d','#2a6fb8','#5ea0e0','#ffd08a','#ffffff'];
  for(let i=0;i<110;i++){const a=Math.random()*Math.PI*2, s=(5+Math.random()*11)*devicePixelRatio;
    parts.push({x:ox,y:oy,vx:Math.cos(a)*s,vy:Math.sin(a)*s-6*devicePixelRatio,w:(6+Math.random()*7)*devicePixelRatio,h:(4+Math.random()*5)*devicePixelRatio,
      r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%cols.length],life:1})}
  if(parts.length===110) loop();
}
function loop(){
  cx.clearRect(0,0,cv.width,cv.height);
  parts=parts.filter(p=>p.life>0);
  for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.28*devicePixelRatio;p.vx*=.985;p.r+=p.vr;p.life-=.011;
    cx.save();cx.globalAlpha=Math.max(p.life,0);cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.w/2,-p.h/2,p.w,p.h);cx.restore()}
  if(parts.length) requestAnimationFrame(loop); else cx.clearRect(0,0,cv.width,cv.height);
}
