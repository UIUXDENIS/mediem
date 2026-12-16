(()=>{
const IMG=["img/card-01-fata.webp", "img/card-01-verso.webp", "img/card-02-fata.webp", "img/card-02-verso.webp", "img/card-03-fata.webp", "img/card-03-verso.webp", "img/card-04-fata.webp", "img/card-04-verso.webp", "img/card-05-fata.webp", "img/card-05-verso.webp", "img/card-06-fata.webp", "img/card-06-verso.webp", "img/card-07-fata.webp", "img/card-07-verso.webp", "img/card-08-fata.webp", "img/card-08-verso.webp", "img/card-09-fata.webp", "img/card-09-verso.webp", "img/card-10-fata.webp", "img/card-10-verso.webp", "img/card-11-fata.webp", "img/card-11-verso.webp", "img/card-12-fata.webp", "img/card-12-verso.webp", "img/card-13-fata.webp", "img/card-13-verso.webp", "img/card-14-fata.webp", "img/card-14-verso.webp", "img/card-15-fata.webp", "img/card-15-verso.webp", "img/card-16-fata.webp", "img/card-16-verso.webp", "img/card-17-fata.webp", "img/card-17-verso.webp", "img/card-18-fata.webp", "img/card-18-verso.webp"];
const N=IMG.length/2, $=id=>document.getElementById(id), stage=$('deck'), root=stage.style,
 num=$('num'), prev=$('prev'), next=$('next'), turn=$('turn'), reset=$('reset');
let k=0, W, H, hx, hy, px, py, spread, drag=null;

function ringSVG(front){
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('class','fring'); s.setAttribute('viewBox','-60 -60 120 120');
  // partea din față = doar arcul care intră în gaură
  const d=front?'M 29.7 29.7 A 42 42 0 0 0 42 0':'M 42 0 A 42 42 0 1 1 41.99 -0.1';
  const id=front?'gf':'gb';
  s.innerHTML=`<defs><linearGradient id="${id}" x1="-42" y1="-42" x2="42" y2="42" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#f7f7f7"/><stop offset=".3" stop-color="#7d7f83"/><stop offset=".55" stop-color="#e9eaec"/><stop offset=".8" stop-color="#6f7175"/><stop offset="1" stop-color="#cfd1d4"/></linearGradient></defs>
  <path d="${d}" fill="none" stroke="url(#${id})" stroke-width="7" stroke-linecap="round"/>
  <path d="${d}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>`;
  return s;
}
const ringB=ringSVG(false), ringF=ringSVG(true);
ringB.style.zIndex=0; ringF.style.zIndex=1000;
stage.append(ringB,ringF);

const cards=Array.from({length:N},(_,i)=>{
  const el=document.createElement('div'); el.className='fc';
  el.innerHTML=`<div class="flip"><div class="face front"><img src="${IMG[2*i]}" alt="Card ${i+1}" draggable="false"></div><div class="face back"><img src="${IMG[2*i+1]}" alt="Verso card ${i+1}" draggable="false"></div></div><div class="eye"></div>`;
  el.dataset.i=i; stage.append(el);
  return {el,a:0,v:0,t:0,flying:false};
});

function layout(){
  const sw=stage.clientWidth, sh=stage.clientHeight, narrow=sw<700;
  spread=narrow?22:38;
  W=Math.min(narrow?sw*.78:sw/1.74,(sh-70)/1.72,400); H=W*419.528/297.638;
  hx=W*.078; hy=H*.043;
  const R=W*.13, ext=H*Math.sin(spread*Math.PI/180), left=narrow?(sw-W)/2+W*.05:Math.max(ext*.75,(sw-W-ext)/2+ext);
  const top=Math.max(14+R*1.4,(sh-H*1.18)/2+14);
  px=left+hx; py=top+hy;
  root.setProperty('--w',W+'px'); root.setProperty('--h',H+'px');
  root.setProperty('--hx',hx+'px'); root.setProperty('--hy',hy+'px'); root.setProperty('--hr',W*.027+'px');
  cards.forEach(c=>{c.el.style.left=left+'px';c.el.style.top=top+'px'});
  // inelul trece prin gaură (punctul la 45° dreapta-jos al cercului)
  const size=R*120/42, c=R*Math.SQRT1_2;
  [ringB,ringF].forEach(r=>Object.assign(r.style,{width:size+'px',height:size+'px',left:px-c-size/2+'px',top:py-c-size/2+'px'}));
}

function targets(){
  cards.forEach((c,i)=>{
    if(i<k){ const d=k-1-i; c.t=spread+Math.min(d,6)*2.2; c.z=10+i; }
    else   { const d=i-k;   c.t=Math.min(d,7)*1.9;        c.z=100+N-i; }
    if(i!==k) c.el.classList.remove('turned');
    c.el.style.visibility=(i<k-7||i>k+8)?'hidden':'visible';
  });
  num.textContent=k<N?`${k+1} / ${N}`:`${N} / ${N}`;
  info();
  prev.disabled=k===0; next.disabled=k>=N-1; turn.disabled=k>=N;
}
const TITLES=["Coperta","Cuprins","Cuvânt de salut","Ce este medierea școlară?","De ce este utilă medierea?","Ce fel de conflicte poți media?","Ce te ajută să fii un mediator bun?","Pasul 1: Introducerea","Pasul 2: Povestirea situației","Pasul 3: Găsirea unei soluții","Pasul 4: Încheierea","Care sunt secretele unei discuții reușite?","Cum arăți că ai ascultat cu atenție?","Ce este supervizarea?","Care este rolul tău în echipă?","Când ceri ajutorul unui adult?","Fișele de lucru în mediere","În încheiere"];
const CHAPTERS=[["Cuprins",1],["Medierea",3],["Conflicte",5],["Pașii",7],["Discuția",11],["Supervizarea",13],["Ajutorul adultului",15],["Fișe",16]];
const toc=$('toc');
CHAPTERS.forEach(([name,i])=>{const b=document.createElement('button');b.className='chip';b.textContent=name;b.onclick=()=>go(i);b.dataset.i=i;toc.append(b)});
function info(){
  const box=$('fcbox'); $('fctitle').textContent=TITLES[k];
  box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop');
  const on=CHAPTERS.filter(c=>c[1]<=k).pop();
  [...toc.children].forEach(b=>b.classList.toggle('on',!!on&&+b.dataset.i===on[1]));
}
function go(n){ n=Math.max(0,Math.min(N-1,n)); if(n===k)return;
  const moved=cards[n>k?k:n]; moved.flying=true; k=n; targets(); beep(430+Math.random()*60,.06); }

let last=performance.now();
function frame(now){
  const dt=Math.min((now-last)/1000,.032); last=now;
  cards.forEach((c,i)=>{
    const held=drag&&drag.card===c;
    if(!held){ // arc cu amortizare, ca un card care se leagănă pe inel
      c.v+=((c.t-c.a)*120-c.v*16)*dt; c.a+=c.v*dt;
      if(c.flying&&Math.abs(c.t-c.a)<6)c.flying=false;
    }
    c.el.style.zIndex=held||c.flying?500:c.z;
    c.el.style.transform=`rotate(${c.a}deg)${held?' scale(1.015)':''}`;
  });
  requestAnimationFrame(frame);
}

stage.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.fc'); if(!el||e.button>0)return;
  const b=stage.getBoundingClientRect(), x=e.clientX-b.left, y=e.clientY-b.top;
  drag={i:+el.dataset.i,x0:e.clientX,y0:e.clientY,rx:x-px,ry:y-py,card:null,moved:false,delta:0,hist:[]};
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove',e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x0, dy=e.clientY-drag.y0;
  if(!drag.moved&&Math.hypot(dx,dy)<6)return;
  drag.moved=true;
  const r2=Math.max(drag.rx**2+drag.ry**2,(W*.8)**2);
  const delta=(drag.rx*dy-drag.ry*dx)/r2*180/Math.PI;
  if(!drag.card){ // direcția decide ce card se mișcă
    const back=k>0&&(delta<0||drag.i<k);
    drag.back=back; drag.card=cards[back?k-1:k]; drag.a0=drag.card.a;
    drag.card.el.classList.add('drag'); drag.card.el.classList.remove('turned');
  }
  const c=drag.card;
  let a=drag.a0+delta;
  if(a<-12)a=-12+(a+12)*.25;            // rezistență la capete
  if(a>spread+25)a=spread+25;
  if(!drag.back&&k===N-1&&a>8)a=8+(a-8)*.2;
  c.a=a; c.v=0; drag.delta=delta;
  drag.hist.push([performance.now(),a]); if(drag.hist.length>6)drag.hist.shift();
});
function end(e){
  if(!drag)return;
  const d=drag; drag=null;
  if(!d.moved){
    if(e.type==='pointercancel')return;
    if(d.i===k) cards[k].el.classList.toggle('turned');
    else if(d.i<k) go(d.i);
    return;
  }
  const c=d.card; if(!c)return;
  c.el.classList.remove('drag');
  const h=d.hist, vel=h.length>1?(h.at(-1)[1]-h[0][1])/Math.max(h.at(-1)[0]-h[0][0],1)*1000:0;
  c.v=Math.max(-300,Math.min(300,vel));
  if(!d.back&&(d.delta>16||vel>90)) go(k+1);
  else if(d.back&&(d.delta<-12||vel<-90)) go(k-1);
}
stage.addEventListener('pointerup',end);
stage.addEventListener('pointercancel',end);

prev.onclick=()=>go(k-1); next.onclick=()=>go(k+1);
turn.onclick=()=>cards[k].el.classList.toggle('turned');
reset.onclick=()=>{k=0;targets()};
addEventListener('keydown',e=>{
  const q=$('carduri').getBoundingClientRect(); if(q.top>innerHeight/2||q.bottom<innerHeight/2)return;
  if(e.key==='ArrowRight')go(k+1);
  else if(e.key==='ArrowLeft')go(k-1);
  else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();turn.onclick()}
});
new ResizeObserver(layout).observe(stage);
layout(); targets(); cards.forEach(c=>c.a=c.t); requestAnimationFrame(frame);
})();
const links=[...document.querySelectorAll('.nav a')];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id))}),{rootMargin:'-50% 0px -50% 0px'});
document.querySelectorAll('.sec').forEach(s=>io.observe(s));
