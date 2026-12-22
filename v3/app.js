'use strict';
const VERSION='MCFR 2025 Protocols V42';
const BUILD='2026-12-01';
const LB=2.2046226218;
const $=(s,r)=> (r||document).querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

// ---------- state ----------
const S={age:store.get('age',''),ht:store.get('ht',null),sex:store.get('sex',''),kg:store.get('kg',null),mode:store.get('mode','a'),manual:store.get('manual',false),q:'',hl:'',tab:null,unit:store.get('unit','lb')};
const byId={};PROTOCOLS.forEach(p=>{byId[p.id]=p;p.meds=MEDS[p.id]||{a:[],p:[]};});
const pg=p=>p.pages.length?'p.'+p.pages[0]+(p.pages.length>1?'–'+p.pages[p.pages.length-1]:''):'DRAFT';
const IMGSRC=n=>(window.IMGDATA&&window.IMGDATA[n])||('img/'+n+'.jpg');

// ---------- number formatting & dose calculator ----------
function fmt(n){
  if(!isFinite(n))return '—';
  const a=Math.abs(n);
  let s=a>=100?n.toFixed(0):a>=10?n.toFixed(1):a>=1?n.toFixed(2):n.toFixed(3);
  if(s.indexOf('.')>=0)s=s.replace(/0+$/,'').replace(/\.$/,'');
  return s;
}
const DRE=/^([\d.]+)(?:\s*[-–]\s*([\d.]+))?\s*(mcg|mg|g|mEq|mL|J|units)\/kg(?:\/(min|hr))?(.*)$/;
function asWritten(d){
  if(d&&d.band)return d.band.map(b=>b[2]).filter(Boolean).join(' · ');
  return String(d).replace(/\|max /g,', max ').replace(/\|min /g,', min ').replace(/ ?\(0\.1 mL\/kg\)\|?/,m=>m);
}
// returns {html} for the calculated result
function calc(d,conc,cu){
  const kg=S.kg;
  if(d&&d.band){
    if(!kg)return {need:true};
    const b=d.band.find(b=>kg>=b[0]&&kg<b[1]);
    return b&&b[2]?{res:b[2],sub:'for '+fmt(kg)+' kg'}:{fixed:true};
  }
  const parts=String(d).split('|');
  const m=parts[0].match(DRE);
  if(!m)return {fixed:true};
  if(!kg)return {need:true};
  let lo=parseFloat(m[1])*kg, hi=m[2]?parseFloat(m[2])*kg:null;
  const unit=m[3], rate=m[4];
  let capped=false, mx=null, mn=null;
  parts.slice(1).forEach(p=>{
    const c=p.trim().match(/^(max|min)\s+([\d.]+)\s*(\S+)/);
    if(c){const UF={mcg:1,mg:1000,g:1e6},cu0=c[3].replace(/\/kg.*/,''),cf=(UF[cu0]&&UF[unit])?UF[cu0]/UF[unit]:1;const v=parseFloat(c[2])*cf*(/\/kg/.test(c[3])?kg:1);if(c[1]==='max')mx=v;else mn=v;}
  });
  if(mx!==null){if(lo>mx){lo=mx;capped=true}if(hi!==null&&hi>mx){hi=mx;capped=true}}
  if(mn!==null){if(lo<mn){lo=mn;capped=true}if(hi!==null&&hi<mn){hi=mn;capped=true}}
  if(hi!==null&&Math.abs(hi-lo)<1e-9)hi=null;
  const u=unit+(rate?'/'+rate:'');
  let res=fmt(lo)+(hi!==null?'–'+fmt(hi):'')+' '+u;
  let sub='';
  if(capped)sub='MAX/MIN dose applied';
  if(conc&&!rate&&(unit==='mg'||unit==='mEq')){
    sub=(sub?sub+' · ':'')+'≈ '+fmt(lo/conc)+(hi!==null?'–'+fmt(hi/conc):'')+' mL';
  }
  return {res,sub};
}
function medCard(x){
  const c=calc(x.d,x.conc);
  let right;
  if(c.fixed){right='<div class="res fixed">'+esc(asWritten(x.d))+'</div>';}
  else if(c.need){right='<div class="res need">Enter weight<small>'+esc(asWritten(x.d))+'</small></div>';}
  else{right='<div class="res"><span class="big">'+esc(c.res)+'</span>'+(c.sub?'<small>'+esc(c.sub)+'</small>':'')+'<small class="wr">'+esc(asWritten(x.d))+'</small></div>';}
  const badges=(x.ts?'<span class="b ts">TRAUMA STAR ONLY</span>':'')+(x.src==='F'&&!x.ts?'<span class="b fm">FORMULARY</span>':'');
  return '<div class="med"><div class="mh"><b>'+esc(x.n)+'</b>'+(x.r?'<span class="rt">'+esc(x.r)+'</span>':'')+badges+'</div>'+right+(x.note?'<div class="note'+pend(x.note)+'">'+esc(x.note)+'</div>':'')+'</div>';
}

// a limit still waiting for the Medical Director's signature stands out from ordinary notes
function pend(t){return /PENDING MEDICAL DIRECTOR/.test(t)?' pend':'';}

// ---------- search index ----------
const ALIAS={
 benadryl:'diphenhydramine',versed:'midazolam',narcan:'naloxone',zofran:'ondansetron',cardizem:'diltiazem diltiazem',levophed:'norepinephrine',
 'solu-medrol':'methylprednisolone',solumedrol:'methylprednisolone',rocephin:'ceftriaxone',ancef:'cefazolin',dilaudid:'hydromorphone',pitocin:'oxytocin',
 cardene:'nicardipine',tylenol:'acetaminophen',lasix:'furosemide',epi:'epinephrine',nitro:'nitroglycerin',ntg:'nitroglycerin',tpa:'stroke',mag:'magnesium',
 amio:'amiodarone',bicarb:'sodium bicarbonate',cacl:'calcium chloride',calcium:'calcium chloride',txa:'tranexamic acid',d10:'dextrose',d50:'dextrose',
 rsi:'airway rapid sequence intubation',ibw:'ideal body weight',igel:'i-gel',cric:'cricothyrotomy',ett:'et tube',intubate:'intubation',cpap:'respiratory distress',afib:'atrial fibrillation',vtach:'ventricular tachycardia',stemi:'stemi alert',
 sepsis:'septic shock',anaphylaxis:'allergic reaction',cyanokit:'hydroxocobalamin cyanide',hydroxocobalamin:'cyanokit',plavix:'clopidogrel',
 duoneb:'duo-neb albuterol atrovent',atrovent:'ipratropium',preterm:'pre-term labor',premature:'pre-term labor',tocolysis:'pre-term labor',keppra:'seizure',ativan:'lorazepam',haldol:'haloperidol'
};
const IDX=[];
function addIdx(o){o.low=(o.title+' '+o.sub+' '+o.text).toLowerCase();IDX.push(o);}
PROTOCOLS.forEach(p=>{
  const meds=[].concat(p.meds.a||[],p.meds.p||[]);
  addIdx({kind:'Protocol',title:p.title,sub:p.cat+' · '+(p.draft?'DRAFT – not in V42':'p.'+p.pages[0]),text:p.text+' '+meds.map(x=>x.n+' '+x.d+' '+x.note).join(' '),href:'#/p/'+p.id,p});
  meds.forEach(x=>addIdx({kind:'Medication',title:x.n,sub:p.title+' · '+(p.meds.a.includes(x)?'Adult':'Pediatric')+' · '+(x.d.band?asWritten(x.d):asWritten(x.d)),text:x.note+' '+x.r,href:'#/p/'+p.id+'?m=1&h='+encodeURIComponent(x.n.split(' ')[0]),p}));
});
addIdx({kind:'Protocol',title:'Intubation — Airway Size Calculator',sub:'Tool · ideal body weight, ET tube, i-gel, cricothyrotomy, tidal volume',text:'ibw ideal body weight height tidal volume endotracheal tube et tube size igel i-gel supraglottic cric cricothyrotomy intubation airway',href:'#/intub'});
addIdx({kind:'Protocol',title:'Burn TBSA Calculator',sub:'Tool · rule of nines, peds burn chart, 1st 2nd 3rd degree, time of burn, fluids',text:'burn tbsa rule of nines lund browder palm degree first second third time of burn parkland fluid',href:'#/burn'});
addIdx({kind:'Protocol',title:'Ventilator Settings — CMV SIMV ASV',sub:'Tool · tidal volume, rate, PEEP, FiO2, ASV %MinVol',text:'ventilator vent settings cmv simv asv hamilton peep fio2 tidal volume rate minute volume',href:'#/vent'});
FORMULARY.forEach((f,i)=>addIdx({kind:'Formulary',title:f.n,sub:f.cls+(f.ts?' · Trauma Star only':''),text:f.ind+' '+f.notes+' '+f.a.map(l=>l.join(' ')).join(' ')+' '+f.p.map(l=>l.join(' ')).join(' '),href:'#/f/'+i}));
function expand(q){
  const toks=q.toLowerCase().split(/\s+/).filter(Boolean);
  return toks.map(t=>{const alt=[t];if(ALIAS[t])alt.push(...ALIAS[t].split(' '));return alt;});
}
function search(q){
  const groups=expand(q);
  const out=[];
  IDX.forEach(o=>{
    let score=0;
    for(const alts of groups){
      let hit=false;
      for(const a of alts){
        if(o.low.indexOf(a)>=0){hit=true;if(o.title.toLowerCase().indexOf(a)>=0)score+=10;else score+=1;break;}
      }
      if(!hit)return;
    }
    if(o.kind==='Medication')score+=2;
    out.push([score,o]);
  });
  out.sort((a,b)=>b[0]-a[0]);
  return out.map(x=>x[1]);
}
function snippet(o,q){
  const t=(o.text||'').replace(/\s+/g,' ');
  const tok=q.toLowerCase().split(/\s+/)[0];
  const i=t.toLowerCase().indexOf(tok);
  if(i<0)return '';
  const s=t.slice(Math.max(0,i-50),i+90);
  return '…'+s+'…';
}
function hlText(html,term){
  if(!term)return html;
  const re=new RegExp('('+term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig');
  return html.replace(re,'<mark>$1</mark>');
}

// ---------- weight bar ----------
function setKg(kg,from){
  if(from!=='age'){S.age='';const ag=$('#age');if(ag)ag.value='';}
  store.set('age',S.age);
  S.kg=(kg&&kg>0&&kg<400)?kg:null;
  store.set('kg',S.kg);
  if(!S.manual&&S.kg){S.mode=S.kg<40?'p':'a';store.set('mode',S.mode);}
  syncBar(from);
  render();
}
function syncBar(from){
  const lb=$('#lb'),kg=$('#kg');
  if(from!=='lb')lb.value=S.kg?fmt1(S.kg*LB):'';
  if(from!=='kg')kg.value=S.kg?fmt1(S.kg):'';
  $('#mAdult').classList.toggle('on',S.mode==='a');
  $('#mPeds').classList.toggle('on',S.mode==='p');
  renderBand();
}

// ---------- Pediatric color zones (Broselow-Luten weight zones; Handtevy uses the same color sequence) ----------
const ZONES=[[3,6,'GREY','#9aa0a6','#fff','3–5 kg'],[6,8,'PINK','#f06292','#fff','6–7 kg'],[8,10,'RED','#d32f2f','#fff','8–9 kg'],[10,12,'PURPLE','#7b1fa2','#fff','10–11 kg'],[12,15,'YELLOW','#fdd835','#222','12–14 kg'],[15,19,'WHITE','#ffffff','#222','15–18 kg'],[19,24,'BLUE','#1976d2','#fff','19–23 kg'],[24,30,'ORANGE','#fb8c00','#222','24–29 kg'],[30,37,'GREEN','#2e7d32','#fff','30–36 kg']];
function zoneFor(kg){return ZONES.find(z=>kg>=z[0]&&kg<z[1])||null;}
function renderBand(){
  const ab=$('#agebar');if(ab){ab.hidden=S.mode!=='p';const ag=$('#age');if(ag)ag.value=S.age||'';$('#agenote').textContent=S.age?'weight estimated from age (≈ = interpolated) — enter actual weight if known':'';}
  const el=$('#cband');if(!el)return;
  if(S.mode!=='p'||!S.kg){el.hidden=true;el.innerHTML='';return;}
  const z=zoneFor(S.kg);let h;
  if(z){
    const chip=(lab,sub)=>'<span class="zc" style="background:'+z[3]+';color:'+z[4]+'"><b>'+lab+'</b> '+z[2]+'<small>'+sub+'</small></span>';
    h=chip('BROSELOW',z[5])+chip('HANDTEVY','same color');
  } else if(S.kg<3){
    h='<span class="zc zn">Below 3 kg — preemie/newborn: use tape “small baby” zone</span>';
  } else {
    h='<span class="zc zn">Above 36 kg — past Broselow tape. Handtevy tape runs to 60 kg: read zone from tape</span>';
  }
  el.innerHTML=h;el.hidden=false;
}
function syncHt(skip){
  const t=S.ht?S.ht/2.54:null;
  if(skip!=='ft'){$('#hdft').value=t?Math.floor(t/12+1e-9):'';$('#hdin').value=t?Math.round((t-12*Math.floor(t/12+1e-9))*10)/10:'';}
  $('#hM').classList.toggle('on',S.sex==='M');$('#hF').classList.toggle('on',S.sex==='F');
}
function setHtCm(cm,skip){S.ht=cm&&cm>30&&cm<250?cm:null;store.set('ht',S.ht);syncHt(skip);render();}
function setSex(v){S.sex=v;store.set('sex',v);syncHt('ft');render();}
function fmt1(n){return (Math.round(n*10)/10).toString();}
function bindBar(){
  $('#lb').addEventListener('input',e=>{const v=parseFloat(e.target.value);setKg(v?v/LB:null,'lb');});
  $('#kg').addEventListener('input',e=>{const v=parseFloat(e.target.value);setKg(v||null,'kg');});
  $('#age').addEventListener('change',e=>{const v=parseFloat((e.target.value.split(':')[1])||'');if(!v){S.age='';setKg(null,'age');return;}S.age=e.target.value;S.mode='p';S.manual=true;store.set('mode','p');store.set('manual',true);setKg(v,'age');});
  $('#wClear').addEventListener('click',()=>{S.manual=false;store.set('manual',false);setKg(null);});
  $('#mAdult').addEventListener('click',()=>{S.mode='a';S.manual=true;store.set('mode','a');store.set('manual',true);syncBar();render();});
  $('#mPeds').addEventListener('click',()=>{S.mode='p';S.manual=true;store.set('mode','p');store.set('manual',true);syncBar();render();});
  const fh=()=>{const f=parseFloat($('#hdft').value)||0,i=parseFloat($('#hdin').value)||0;setHtCm((f*12+i)*2.54||null,'ft');};
  $('#hdft').addEventListener('input',fh);$('#hdin').addEventListener('input',fh);
  $('#hM').addEventListener('click',()=>setSex('M'));$('#hF').addEventListener('click',()=>setSex('F'));
  $('#stdM').addEventListener('click',()=>{S.sex='M';store.set('sex','M');setHtCm(69*2.54);});
  $('#stdF').addEventListener('click',()=>{S.sex='F';store.set('sex','F');setHtCm(62*2.54);});
  syncBar();syncHt();
}

// ---------- views ----------
const view=$('#view');
function route(){
  const h=location.hash||'#/';
  const [path,qs]=h.split('?');
  const params=new URLSearchParams(qs||'');
  return {path,params};
}
function setNav(k){document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.k===k));}
function render(){
  const {path,params}=route();
  const q=S.q.trim();
  if(q.length>=2){renderSearch(q);return;}
  if(path.startsWith('#/p/')){renderProtocol(path.slice(4),params);return;}
  if(path.startsWith('#/f')){renderFormulary(path.slice(4));return;}
  if(path==='#/burn'){renderBurn();return;}
  if(path==='#/vent'){renderVent();return;}
  if(path==='#/intub'){renderIntub();return;}
  if(path==='#/algo'){renderAlgo();return;}
  if(path==='#/info'){renderInfo();return;}
  renderHome();
}
function renderHome(){
  setNav('p');
  let h='<div class="hero"><img src="'+IMGSRC('logo')+'" alt="MCFR Protocols — Ground &amp; Air"></div><a class="ibtn" href="#/intub">INTUBATION — ET tube · i-gel · cric · IBW<small>auto-fills from weight</small></a><a class="ibtn" href="#/vent">VENTILATOR SETTINGS<small>Standard · CMV · SIMV · ASV</small></a><div class="intro">Enter patient weight above — every weight-based dose in every protocol calculates automatically. Tap a protocol, or search any drug or topic.</div>';
  h+='<details class="cat" open><summary>Intubation / Airway<span class="cnt">4</span></summary><a class="row" href="#/vent"><span><b>Ventilator Settings</b> — Standard · CMV · SIMV · ASV</span><span class="meta">tool</span></a><a class="row" href="#/intub"><span><b>Airway Size Calculator</b> — IBW · ET tube · i-gel · cric</span><span class="meta">tool</span></a><a class="row" href="#/p/airway_a"><span>Adult Advanced Airway (RSI)</span><span class="meta">p.97</span></a><a class="row" href="#/p/airway_p"><span>Pediatric Advanced Airway (RSI)</span><span class="meta">p.98</span></a></details>';
  const cats={};PROTOCOLS.forEach(p=>(cats[p.cat]=cats[p.cat]||[]).push(p));
  Object.keys(cats).forEach(c=>{
    h+='<details class="cat"><summary>'+esc(c)+'<span class="cnt">'+cats[c].length+'</span></summary>';
    cats[c].forEach(p=>{
      const n=(p.meds.a||[]).length+(p.meds.p||[]).length;
      h+='<a class="row" href="#/p/'+p.id+'"><span>'+esc(p.title)+'</span><span class="meta">'+(n?'💊 '+n+' · ':'')+'p.'+p.pages[0]+'</span></a>';
    });
    if(c==='Burns')h+='<a class="row" href="#/burn"><span><b>Burn TBSA Calculator</b> — adult / peds diagram, 1° 2° 3°, time</span><span class="meta">tool</span></a>';
    h+='</details>';
  });
  h+='<a class="row special" href="#/f"><span>Medication Formulary (all drugs, auto-calculated)</span><span class="meta">p.137–143</span></a>';
  view.innerHTML=h;
  window.scrollTo(0,0);
}
function renderSearch(q){
  setNav('p');
  const res=search(q);
  let h='<div class="srh">'+res.length+' result'+(res.length===1?'':'s')+' for “'+esc(q)+'”</div>';
  res.slice(0,80).forEach(o=>{
    const sn=snippet(o,q);
    h+='<a class="row sr" href="'+o.href+'" data-clear="1"><span><span class="k k'+o.kind[0]+'">'+o.kind+'</span> <b>'+esc(o.title)+'</b><br><small>'+esc(o.sub)+'</small>'+(sn?'<br><small class="sn">'+hlText(esc(sn),q.split(/\s+/)[0])+'</small>':'')+'</span></a>';
  });
  if(!res.length)h+='<div class="intro">No matches. Try a drug name (e.g. “Benadryl”, “fentanyl”), a condition, or a protocol title.</div>';
  view.innerHTML=h;
  view.querySelectorAll('[data-clear]').forEach(a=>a.addEventListener('click',()=>{S.hl=q.split(/\s+/)[0];S.q='';$('#q').value='';}));
  window.scrollTo(0,0);
}
function medsFor(p,mode){return (p.meds&&p.meds[mode])||[];}
function renderProtocol(id,params){
  setNav('p');
  const p=byId[id];
  if(!p){renderHome();return;}
  const hasA=medsFor(p,'a').length,hasP=medsFor(p,'p').length;
  const ms=medsFor(p,S.mode);
  const other=S.mode==='a'?hasP:hasA;
  let tab=params.get('t')||S.tab;
  if(!tab||(tab==='m'&&!ms.length&&!other)){tab=(hasA||hasP)?'m':(p.text?'t':'i');}
  if(params.get('m'))tab='m';
  if(tab==='i'&&!p.imgs.length)tab='t';
  const hl=params.get('h')||S.hl||'';
  let h='<div class="ph"><a class="back" href="#/">‹ All protocols</a><h1>'+esc(p.title)+'</h1><div class="sub">'+esc(p.cat)+' · '+(p.draft?'<span class="warn">DRAFT — NOT in MCFR Protocols V42</span>':'MCFR Protocols '+pg(p))+'</div></div>'+(p.draft?'<div class="draftbar">⚠ Draft for review. Not an approved MCFR / Trauma Star protocol. Not approved by the Medical Director.</div>':'');
  h+='<div class="tabs">';
  if(hasA||hasP)h+='<button data-t="m" class="'+(tab==='m'?'on':'')+'">Medications</button>';
  if(p.text)h+='<button data-t="t" class="'+(tab==='t'?'on':'')+'">Protocol text</button>';
  if(p.imgs.length)h+='<button data-t="i" class="'+(tab==='i'?'on':'')+'">'+(p.imgs.length>1?'Pages / algorithm':'Page / algorithm')+'</button>';
  h+='</div>';
  if(tab==='m'){
    if(id==='burns')h+='<a class="ibtn" href="#/burn">BURN TBSA CALCULATOR<small>Adult / Peds diagram · tap areas · 1° 2° 3° · time of burn</small></a>';
    if(typeof TRIGGERS!=='undefined'&&TRIGGERS[id]){const T=TRIGGERS[id];h+='<div class="trig"><div class="tb">'+T.big+'</div><div class="ts">'+T.sub+'</div>'+(T.rule?'<div class="tr">'+T.rule+'</div>':'')+'</div>';}
    h+='<div class="modebar">Showing <b>'+(S.mode==='a'?'ADULT':'PEDIATRIC')+'</b> medications'+(S.kg?' · calculated for <b>'+fmt(S.kg)+' kg</b> ('+fmt(S.kg*LB)+' lb)':' · <span class="warn">enter weight for weight-based doses</span>')+'</div>';
    if(ms.length)h+=ms.map(medCard).join('');
    else h+='<div class="intro">No '+(S.mode==='a'?'adult':'pediatric')+' medications are listed in this protocol.'+(other?' Tap <b>'+(S.mode==='a'?'Peds':'Adult')+'</b> above to see the '+(S.mode==='a'?'pediatric':'adult')+' list.':'')+'</div>';
    h+=p.draft?'<div class="fine">DRAFT content — not transcribed from the MCFR protocols. Requires Medical Director review before use.</div>':'<div class="fine">Doses are transcribed from the MCFR 2025 Protocols V42. “Formulary” items come from the Medication Formulary (pp.137–143) and are not written in this protocol’s own text. Always verify against the official protocol and medical control.</div>';
  } else if(tab==='t'){
    h+='<div class="ptext">'+hlText(esc(p.text),hl).split('\n').map(l=>{
      if(!l.trim())return '<div class="gap"></div>';
      if(/^•/.test(l))return '<div class="bl">'+l+'</div>';
      const up=l.replace(/<[^>]+>/g,'');
      if(up===up.toUpperCase()&&/[A-Z]{3}/.test(up)&&up.length<90)return '<h3>'+l+'</h3>';
      return '<p>'+l+'</p>';}).join('')+'</div>';
  } else {
    h+=p.imgs.map(n=>'<figure><img class="pg" loading="lazy" src="'+IMGSRC(n)+'" alt="Protocol page '+n+'" data-n="'+n+'"><figcaption>MCFR Protocols page '+n+' — tap to zoom</figcaption></figure>').join('');
  }
  view.innerHTML=h;
  view.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click',()=>{S.tab=b.dataset.t;const u='#/p/'+id+'?t='+b.dataset.t;let ok=true;try{history.replaceState(null,'',u);}catch(err){ok=false;}if(ok)render();else location.hash=u;}));
  view.querySelectorAll('img.pg').forEach(i=>i.addEventListener('click',()=>zoom(i.src)));
  const mk=view.querySelector('mark');
  if(mk&&tab==='t')mk.scrollIntoView({block:'center'});else window.scrollTo(0,0);
  S.hl='';
}
function zoom(src){
  const o=document.createElement('div');o.className='zoom';
  o.innerHTML='<button class="zc">Close ✕</button><div class="zs"><img src="'+src+'"></div>';
  o.querySelector('.zc').onclick=()=>o.remove();
  document.body.appendChild(o);
}
function renderFormulary(rest){
  setNav('f');
  const mode=S.mode;
  let h='<div class="ph"><h1>Medication Formulary</h1><div class="sub">MCFR Protocols pp.137–143 · '+(mode==='a'?'Adult':'Pediatric')+' doses · '+(S.kg?'for '+fmt(S.kg)+' kg':'<span class="warn">enter weight to calculate</span>')+'</div></div>';
  const open=rest!==''&&!isNaN(+rest)?+rest:-1;
  const sect=(ts)=>FORMULARY.map((f,i)=>({f,i})).filter(x=>!!x.f.ts===ts).map(({f,i})=>{
    const lines=(mode==='a'?f.a:f.p).map(l=>{
      const x={n:l[0],r:'',d:l[1],note:'',conc:l[2]||0};
      const c=calc(l[1],x.conc);
      const right=c.fixed?'<span class="fx">'+esc(asWritten(l[1]))+'</span>':c.need?'<span class="need">Enter weight <small>'+esc(asWritten(l[1]))+'</small></span>':'<span class="big">'+esc(c.res)+'</span>'+(c.sub?'<small>'+esc(c.sub)+'</small>':'')+'<small class="wr">'+esc(asWritten(l[1]))+'</small>';
      return '<div class="fl"><span class="lb">'+esc(l[0])+'</span><span class="rv">'+right+'</span></div>';
    }).join('');
    const used=PROTOCOLS.filter(p=>[].concat(p.meds.a,p.meds.p).some(x=>f.match.some(k=>x.n.toLowerCase().indexOf(k)>=0)));
    return '<details class="fd" '+(i===open?'open':'')+' id="f'+i+'"><summary><b>'+esc(f.n)+'</b><span class="cls">'+esc(f.cls)+'</span></summary><div class="fb">'+
      '<div class="ind"><b>Indications:</b> '+esc(f.ind)+'</div>'+(f.route?'<div class="route">ROUTE: '+esc(f.route)+'</div>':'')+lines+(f.notes?'<div class="note'+pend(f.notes)+'">'+esc(f.notes)+'</div>':'')+
      (used.length?'<div class="used"><b>Used in:</b> '+used.map(p=>'<a href="#/p/'+p.id+'?m=1">'+esc(p.title)+'</a>').join(' · ')+'</div>':'')+'</div></details>';
  }).join('');
  h+='<h2 class="sec">Ground + HEMS shared medications</h2>'+sect(false)+'<h2 class="sec ts">Trauma Star–only medications</h2>'+sect(true);
  view.innerHTML=h;
  if(open>=0){const el=$('#f'+open);if(el)el.scrollIntoView({block:'start'});}else window.scrollTo(0,0);
}

// ---------- Intubation / airway size calculator (REFERENCE SIZING — not from MCFR V42) ----------
const IGEL=[[1,2,5,'neonate'],[1.5,5,12,'infant'],[2,10,25,'small pediatric'],[2.5,25,35,'large pediatric'],[3,30,60,'small adult'],[4,50,90,'medium adult'],[5,90,999,'large adult']];
function half(n){return Math.round(n*2)/2;}
function ettFor(kg,sex){
  // returns {lo,mid,hi,note}
  if(kg>=40){
    if(sex==='M')return {mid:8.0,lo:7.5,hi:8.5,note:'Adult male (cuffed)'};
    if(sex==='F')return {mid:7.0,lo:6.5,hi:7.5,note:'Adult female (cuffed)'};
    return {mid:7.5,lo:7.0,hi:8.0,note:'Adult (cuffed) — select sex for a single size'};
  }
  let mid,note='Pediatric cuffed';
  if(kg<3)mid=3.0;else if(kg<6)mid=3.5;else if(kg<10)mid=4.0;
  else{const age=Math.max(1,kg/2-4);mid=half(age/4+3.5);note='Pediatric cuffed, est. age ≈ '+fmt(age)+' y';}
  return {mid,lo:mid-0.5,hi:mid+0.5,note};
}
function igelFor(kg){return IGEL.filter(r=>kg>=r[1]&&kg<=r[2]);}
function ibwKg(htIn,sex){
  if(!htIn||htIn<60||!sex)return null;
  return (sex==='M'?50:45.5)+2.3*(htIn-60);
}
function calcIntub(){
  const kg=S.kg,out=[];
  if(!kg)return '<div class="intro">Enter patient weight in the box at the top.</div>';
  const e=ettFor(kg,S.sex);
  const ig=igelFor(kg);
  const cric=Math.min(6.0,Math.max(3.0,e.mid-0.5));
  const htIn=S.ht?S.ht/2.54:null;
  const ibw=kg>=40?ibwKg(htIn,S.sex):null;
  let h='';
  // IBW
  if(ibw){
    h+='<div class="ic"><div class="il">IDEAL BODY WEIGHT</div><div class="iv">'+fmt(ibw)+' kg <small>('+fmt(ibw*LB)+' lb)</small></div><div class="is">Devine: '+(S.sex==='M'?'50':'45.5')+' + 2.3 × (inches over 60). Actual weight '+fmt(kg)+' kg.</div>'+
       '<div class="is"><b>Vent tidal volume 6–8 mL/kg IBW:</b> '+fmt(ibw*6)+' – '+fmt(ibw*8)+' mL</div></div>';
  } else {
    let why=kg<40?'Not used for pediatric weights (&lt; 40 kg). Use actual weight.':!S.ht?'Enter height and sex below.':(!S.sex?'Select sex below.':'Height under 5 ft (60 in): Devine formula not valid.');
    h+='<div class="ic dim"><div class="il">IDEAL BODY WEIGHT</div><div class="iv">—</div><div class="is">'+why+'</div>'+(kg<40?'<div class="is">Pediatric tidal volume 6–8 mL/kg actual weight: '+fmt(kg*6)+' – '+fmt(kg*8)+' mL</div>':'')+'</div>';
  }
  h+='<div class="ic"><div class="il">ET TUBE (cuffed)</div><div class="iv">'+e.mid.toFixed(1)+'</div><div class="is">Have '+e.lo.toFixed(1)+' and '+e.hi.toFixed(1)+' ready. '+esc(e.note)+'</div></div>';
  h+='<div class="ic"><div class="il">I-GEL SIZE</div><div class="iv">'+(ig.length?ig.map(r=>r[0]).join(' or '):'—')+'</div><div class="is">'+(ig.length?ig.map(r=>'Size '+r[0]+' ('+r[3]+', '+r[1]+(r[2]>=999?'+':'–'+r[2])+' kg)').join(' · '):'Weight below i-gel range (2 kg).')+(ig.length>1?'<br>Overlap range — choose by patient size.':'')+'</div></div>';
  // Failed-airway cric rule (app owner): under 12 y NEEDLE, 12 y and over SURGICAL. Not in V42.
  const ageKey=S.age||'';let ageY=null;
  if(/^nb|^m\d/.test(ageKey))ageY=0;else if(/^y\d+/.test(ageKey))ageY=parseInt(ageKey.slice(1));
  const needle=ageY!==null?ageY<12:kg<40;
  const basis=ageY!==null?'age from dropdown':'age not entered — based on weight (&lt; 40 kg ≈ under 12 y); confirm age';
  if(needle){
    h+='<div class="ic cr"><div class="il">FAILED AIRWAY — CRICOTHYROTOMY</div><div class="iv">NEEDLE CRIC</div><div class="is"><b>Under 12 years → needle cricothyrotomy.</b> ('+basis+')</div><div class="is">Catheter: 14 g over-the-needle (commonly 12–14 g) — reference sizing, not V42. Surgical cric is not used under 12.</div><div class="is"><b>Adapter to BVM/vent (15 mm):</b> <b>3.0 mm ET tube connector</b> fits the catheter hub directly. If it won’t seat: remove the plunger from a <b>3 mL syringe</b>, connect the catheter, and seat a <b>7.0 mm ET tube connector</b> in the syringe barrel. Reference only, not V42 — check against your kit.</div></div>';
  } else {
    h+='<div class="ic cr"><div class="il">FAILED AIRWAY — CRICOTHYROTOMY</div><div class="iv">SURGICAL CRIC</div><div class="is"><b>12 years and over → surgical cricothyrotomy.</b> ('+basis+')</div></div>';
    h+='<div class="ic"><div class="il">SURGICAL CRIC — TUBE TO USE</div><div class="iv">'+(kg>=40?'6.0':cric.toFixed(1))+' ETT</div><div class="is">'+(kg>=40?'Adult: 6.0 cuffed ETT.':'Small patient: one size below the oral estimate ('+e.mid.toFixed(1)+' − 0.5), cuffed.')+'</div><div class="is"><b>Adapter:</b> none needed — the tube’s own 15 mm connector attaches to BVM / ventilator.</div></div>';
  }
  h+='<div class="is" style="margin:4px 2px">Failed-airway sequence (V42): reattempt ETT ×1 → i-gel → BVM → cricothyrotomy. The age rule (under 12 needle / 12+ surgical) is the app owner’s direction, not in V42 — Medical Director to confirm.</div>';
  return h;
}
function renderIntub(){
  setNav('t');
  const ft=S.ht?Math.floor(S.ht/2.54/12):'',inch=S.ht?Math.round((S.ht/2.54-12*Math.floor(S.ht/2.54/12))*10)/10:'';
  let h='<div class="ph"><a class="back" href="#/">‹ All protocols</a><h1>Intubation — Airway Size Calculator</h1><div class="sub">Uses the weight at the top. Add height &amp; sex for ideal body weight.</div></div>'+
   '<div class="draftbar">Reference sizing from standard references (i-gel manufacturer weight ranges, age-based cuffed ETT formula, Devine IBW). NOT from MCFR V42 — verify against your kit, Handtevy/length-based tape and Medical Director approval.</div>'+
   '<div class="hrow"><label>ft<input id="hft" type="number" inputmode="decimal" value="'+ft+'"></label><label>in<input id="hin" type="number" inputmode="decimal" value="'+inch+'"></label><span class="eq">⇄</span><label>cm<input id="hcm" type="number" inputmode="decimal" value="'+(S.ht?Math.round(S.ht*10)/10:'')+'"></label>'+
   '<div class="seg2"><button id="sM" class="'+(S.sex==='M'?'on':'')+'">Male</button><button id="sF" class="'+(S.sex==='F'?'on':'')+'">Female</button></div></div>'+
   '<div id="icout">'+calcIntub()+'</div>'+'<a class="ibtn" href="#/vent">VENTILATOR SETTINGS<small>Standard · CMV · SIMV · ASV</small></a>'+
   '<a class="row special" href="#/p/airway_a"><span>Adult Advanced Airway — RSI drugs</span><span class="meta">p.97</span></a><a class="row special" href="#/p/airway_p"><span>Pediatric Advanced Airway — RSI drugs</span><span class="meta">p.98</span></a>';
  view.innerHTML=h;
  const upd=()=>{$('#icout').innerHTML=calcIntub();};
  const setHt=(cm,from)=>{S.ht=cm&&cm>30&&cm<250?cm:null;store.set('ht',S.ht);
    if(from!=='cm')$('#hcm').value=S.ht?Math.round(S.ht*10)/10:'';
    if(from!=='ftin'){const t=S.ht?S.ht/2.54:null;$('#hft').value=t?Math.floor(t/12):'';$('#hin').value=t?Math.round((t-12*Math.floor(t/12))*10)/10:'';}
    syncHt();upd();};
  const fromFtIn=()=>{const f=parseFloat($('#hft').value)||0,i=parseFloat($('#hin').value)||0;setHt((f*12+i)*2.54||null,'ftin');};
  $('#hft').addEventListener('input',fromFtIn);$('#hin').addEventListener('input',fromFtIn);
  $('#hcm').addEventListener('input',e=>setHt(parseFloat(e.target.value)||null,'cm'));
  const sx=v=>{S.sex=v;store.set('sex',v);$('#sM').classList.toggle('on',v==='M');$('#sF').classList.toggle('on',v==='F');syncHt('ft');upd();};
  $('#sM').addEventListener('click',()=>sx('M'));$('#sF').addEventListener('click',()=>sx('F'));
  window.scrollTo(0,0);
}

// ---------- Ventilator settings (REFERENCE — not from MCFR V42) ----------
S.vm=store.get('vm','std');
function ventBasis(){
  const kg=S.kg;if(!kg)return null;
  if(kg<40)return {w:kg,lab:'actual weight '+fmt(kg)+' kg (pediatric)',peds:true};
  const ibw=ibwKg(S.ht?S.ht/2.54:null,S.sex);
  return ibw?{w:ibw,lab:'ideal body weight '+fmt(ibw)+' kg',peds:false}:{w:null,peds:false};
}
function ventRate(kg){return kg<10?[25,30]:kg<20?[20,25]:kg<40?[16,20]:[12,16];}
function renderVent(){
  setNav('t');
  const m=S.vm,B=ventBasis();
  let h='<div class="ph"><a class="back" href="#/intub">‹ Intubation</a><h1>Ventilator Settings</h1><div class="sub">Uses the weight at the top (ideal body weight for adults — enter height &amp; sex on the Intubation page).</div></div>'+
   '<div class="draftbar">Reference starting settings from standard critical-care practice. NOT from MCFR V42 — verify with Medical Director / Trauma Star ventilator guideline. Titrate to the patient.</div>'+
   '<div class="seg3">'+[['std','Standard'],['cmv','CMV'],['simv','SIMV'],['asv','ASV']].map(x=>'<button data-m="'+x[0]+'" class="'+(m===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div><div id="vout"></div>'+
   '<a class="row special" href="#/p/vent"><span>Ventilatory Assistance (V42 standing order)</span><span class="meta">p.20</span></a>';
  view.innerHTML=h;
  const draw=()=>{
    document.querySelectorAll('.seg3 button').forEach(b=>b.classList.toggle('on',b.dataset.m===S.vm));
    $('#vout').innerHTML=ventCards(S.vm);
  };
  document.querySelectorAll('.seg3 button').forEach(b=>b.addEventListener('click',()=>{S.vm=b.dataset.m;store.set('vm',S.vm);draw();}));
  draw();window.scrollTo(0,0);
}
function vc(l,v,s){return '<div class="ic"><div class="il">'+l+'</div><div class="iv">'+v+'</div>'+(s?'<div class="is">'+s+'</div>':'')+'</div>';}
function ventCards(m){
  const kg=S.kg;if(!kg)return '<div class="intro">Enter patient weight in the box at the top.</div>';
  const B=ventBasis(),pd=kg<40,[r1,r2]=ventRate(kg);
  const vt=B&&B.w?[B.w*6,B.w*8]:null;
  const vtc=vt?'<div class="ic"><div class="il">TIDAL VOLUME (Vt) — per kg of '+B.lab+'</div>'+[6,7,8,9].map(k=>'<div class="vtr'+(k===9?' bad':'')+'"><span class="vk">'+k+' mL/kg</span><span class="vv">'+Math.round(B.w*k)+' mL</span>'+(k===9?'<span class="vf">⚠ NOT lung-protective</span>':k===6?'<span class="vf ok">lung-protective · ARDS</span>':'<span class="vf ok">lung-protective</span>')+'</div>').join('')+'<div class="is">Lung-protective range is 6–8 mL/kg; keep plateau &lt; 30. 9 mL/kg is above that range — avoid unless directed.</div></div>':vc('TIDAL VOLUME (Vt)','—','Enter height &amp; sex for ideal body weight.');
  const rate=vc('RATE',r1+' – '+r2+' /min',pd?'Age/size-based start; titrate to EtCO2 35–45.':'Start 14; titrate to EtCO2 35–45 (V42 target).');
  const ti=vc('INSPIRATORY TIME',pd?(kg<10?'0.5 – 0.7 s':'0.7 – 1.0 s'):'1.0 s','I:E about 1:2. Obstructive disease (asthma/COPD): rate 8–10, I:E 1:4 or longer.');
  const peep=vc('PEEP',pd?'5 cmH2O':'5 cmH2O','Increase for hypoxia (up to 8–10); watch BP.');
  const fio=vc('FiO2','100% → titrate','Start 100%, wean to SpO2 &gt; 94% (V42 minimum &gt; 90%).');
  const lim=vc('PRESSURE LIMITS','Peak &lt; 35 · Plateau &lt; 30','High-pressure alarm about 10 above working peak. Pediatric: plateau &lt; 28.');
  const trig=vc('TRIGGER','Flow 2–3 L/min  (or −2 cmH2O)','Set sensitive enough to avoid auto-trigger.');
  const head='<div class="is" style="margin:6px 2px"><b>V42 reminders:</b> TBI/herniation EtCO2 30–35, SpO2 &gt; 90%; avoid hyperventilation otherwise.</div>';
  if(m==='std')return head+vtc+rate+ti+peep+fio+lim+trig;
  if(m==='cmv')return '<div class="is" style="margin:6px 2px"><b>CMV (AC volume control):</b> every breath is a full set breath; set Vt and rate, patient can trigger extra full breaths. Best for post-RSI / paralyzed or sedated patients.</div>'+vtc+rate+vc('MODE','CMV / AC-VC','Fixed Vt each breath; watch peak &amp; plateau pressures.')+ti+peep+fio+lim+trig;
  if(m==='simv')return '<div class="is" style="margin:6px 2px"><b>SIMV:</b> set mandatory breaths at the set rate; spontaneous breaths are supported by pressure support. Use for patients with some respiratory drive.</div>'+vtc+vc('SET RATE',(pd?r1:Math.max(8,r1-4))+' – '+(pd?r2:r2-4)+' /min','Lower than CMV; mandatory breaths between spontaneous efforts.')+vc('PRESSURE SUPPORT',pd?'8 – 10 cmH2O':'5 – 10 cmH2O','Above PEEP; adjust until spontaneous Vt 6–8 mL/kg.')+ti+peep+fio+lim+trig;
  // ASV (Hamilton)
  const mv=pd?(kg<5?0.3:0.2):0.1;
  const base=B&&B.w?B.w:null;
  const tgt=base?base*mv:null;
  const pat=kg<5?'Neonatal':pd?'Pediatric':'Adult';
  return '<div class="is" style="margin:6px 2px"><b>ASV (Hamilton):</b> the ventilator picks Vt and rate to deliver a target minute volume at the least work of breathing. You enter patient height/sex (IBW), %MinVol, PEEP and FiO2.</div>'+
   vc('PATIENT GROUP / IBW',pat+(base?' · '+fmt(base)+' kg':''),base?'':'Enter height &amp; sex (Intubation page) — ASV uses ideal body weight.')+
   vc('% MIN VOL','100%  (range 70–120%)','Start 100%; raise 10–20% for high EtCO2, lower to wean. Adjust to EtCO2 35–45.')+
   vc('TARGET MINUTE VOLUME',tgt?(Math.round(tgt*100)/100).toFixed(2)+' L/min  at 100%':'—','IBW × '+mv+' L/min/kg ('+pat.toLowerCase()+' factor). Hamilton calculates this itself.')+
   peep+fio+vc('PAUSE / MAX PRESSURE','Pmax 35 cmH2O','Verify against your T1 default; ASV keeps pressure below this limit.')+trig+
   '<div class="is" style="margin:6px 2px">Do not use ASV with severe air-leak, uncontrolled cardiac/chest-tube leak or if IBW cannot be set. Reassess often.</div>';
}

function renderAlgo(){
  setNav('a');
  const items=[['74','Adult Cardiac Arrest algorithm'],['75','Pediatric Cardiac Arrest algorithm'],['97','Adult Advanced Airway (RSI)'],['98','Pediatric Advanced Airway'],['85','Narcotic Overdose algorithm'],
   ['110','START Triage'],['111','JumpSTART Triage'],['112','Trauma Alert Criteria (Adult)'],['113','Trauma Alert Criteria (Pediatric)'],['115','Burn TBSA charts'],['120','Whole Blood'],['134','Neonatal Resuscitation algorithm']];
  view.innerHTML='<div class="ph"><h1>Algorithms &amp; charts</h1><div class="sub">Original protocol pages (image-based). Tap to zoom.</div></div>'+items.map(i=>'<figure><figcaption class="cap">'+esc(i[1])+' · p.'+i[0]+'</figcaption><img class="pg" loading="lazy" src="'+IMGSRC(i[0])+'" alt="'+esc(i[1])+'"></figure>').join('');
  view.querySelectorAll('img.pg').forEach(i=>i.addEventListener('click',()=>zoom(i.src)));
  window.scrollTo(0,0);
}
function renderInfo(){
  setNav('i');
  view.innerHTML='<div class="ph"><h1>About this app</h1></div><div class="ptext">'+
  '<p><b>Source:</b> Monroe County Fire Rescue EMS Protocols, 2025 Version (V42 PDF). Build '+BUILD+'.</p>'+
  '<h3>HOW IT WORKS</h3><p>Type weight in pounds <i>or</i> kilograms — the other box converts (1 kg = 2.2046 lb). Every weight-based dose (mg/kg, mcg/kg, mL/kg, mcg/kg/min, J/kg) recalculates on every screen. Maximum doses written in the protocol are applied automatically and flagged.</p>'+
  '<p>Adult / Peds switches automatically below 40 kg, but you can tap to override. The protocols define pediatric by puberty, not weight (p.15).</p>'+
  '<p>Where the Medication Formulary lists a drug that is not written in a protocol’s own text, it is added to the appropriate protocol with a <b>FORMULARY</b> or <b>TRAUMA STAR ONLY</b> tag.</p>'+
  '<h3>KNOWN DIFFERENCES IN THE SOURCE DOCUMENT</h3>'+
  '<p>• <b>TXA:</b> Formulary p.141 = 1 g adult / 15 mg/kg (max 1 g) peds; Protocols pp.119/121 = 2 g for patients ≥12 years.</p>'+
  '<p>• <b>Fentanyl:</b> Formulary 1 mcg/kg; Pain Management and Chest Pain protocols allow 1–3 mcg/kg adult, max 200 mcg.</p>'+
  '<p>• <b>Glucagon (beta blocker):</b> Formulary 1 mg adult; Beta Blocker protocol 3 mg adult / 0.1 mg/kg peds.</p>'+
  '<p>• <b>Midazolam:</b> Formulary adult 2–5 mg, peds max 5 mg; protocols use 5 mg adult and several peds sections cap at 3 mg.</p>'+
  '<p>• <b>Albuterol (pediatric allergic reaction):</b> protocol lists 3 mg albuterol + 0.5 mg Atrovent; Formulary lists 2.5 mg.</p>'+
  '<p>• <b>Magnesium (peds):</b> protocol 50 mg/kg; Formulary adds max 2 g.</p>'+
  '<p>• <b>Pediatric whole blood 10 mL/kg (rapid bolus)</b> was added at your direction; V42 and the Formulary only say weight-based per HEMS policy / Handtevy.</p><p>• <b>Pre-Term Labor</b> is a DRAFT added at your request. MCFR V42 has no pre-term labor protocol; the content is from general references and needs Medical Director review.</p><p>• Not in the Formulary but written in protocols: Diltiazem (Cardizem), Labetalol, Plavix, Ceftriaxone, Cefazolin, Hydromorphone (Dilaudid), Etomidate, Rocuronium, Lidocaine, Acetaminophen, Oxytocin, Duo-Neb, Racemic epinephrine.</p>'+
  '<h3>DISCLAIMER</h3><p>Reference aid only. Not a substitute for the official MCFR protocols, medical direction, or clinical judgment. Verify every dose before administration.</p>'+
  '<p class="fine">'+VERSION+' · app build '+BUILD+'</p></div>';
  window.scrollTo(0,0);
}

// ---------- boot ----------
window.addEventListener('hashchange',()=>{ if(S.q.trim().length<2)render(); else {S.q='';$('#q').value='';render();} });
$('#q').addEventListener('input',e=>{S.q=e.target.value;render();});
$('#qc').addEventListener('click',()=>{S.q='';$('#q').value='';render();});
$('#hlogo').src=IMGSRC('logo-sm');
bindBar();render();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('sw.js').catch(()=>{});}
