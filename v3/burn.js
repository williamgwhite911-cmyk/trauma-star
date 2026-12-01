// ---------- Burn TBSA calculator (diagrams: Trauma Star ABLS adult / MCFR peds) ----------
// Regions sum to 100%. Each region is one body part; tap it on either view. Hand-placed hotspots over the supplied diagrams.
const BURN_ADULT={img:'burn_a',xv:0.389,regions:[
 {id:'head',k:1,n:'Head & Neck',p:9},{id:'chest',k:2,n:'Chest (anterior)',p:9},{id:'abd',k:3,n:'Abdomen (anterior)',p:9},
 {id:'ubk',k:4,n:'Upper back',p:9},{id:'lbk',k:5,n:'Lower back / buttocks',p:9},{id:'per',k:6,n:'Perineum / genitalia',p:1},
 {id:'rarm',k:7,n:'Right arm',p:9},{id:'larm',k:8,n:'Left arm',p:9},{id:'rleg',k:9,n:'Right leg',p:18},{id:'lleg',k:10,n:'Left leg',p:18}]};
const BURN_PEDS={img:'burn_p',xv:0.3078,regions:[
 {id:'head',k:1,n:'Head & Neck',p:18},{id:'chest',k:2,n:'Chest (anterior)',p:9},{id:'abd',k:3,n:'Abdomen (anterior)',p:9},
 {id:'ubk',k:4,n:'Upper back',p:9},{id:'lbk',k:5,n:'Lower back',p:9},{id:'per',k:6,n:'Perineum / genitalia',p:1},
 {id:'butR',k:7,n:'Buttock (right)',p:2.5},{id:'butL',k:8,n:'Buttock (left)',p:2.5},{id:'rarm',k:9,n:'Right arm',p:9},{id:'larm',k:10,n:'Left arm',p:9},
 {id:'rth',k:11,n:'Right thigh',p:6.5},{id:'lth',k:12,n:'Left thigh',p:6.5},{id:'rlg',k:13,n:'Right lower leg',p:4.5},{id:'llg',k:14,n:'Left lower leg',p:4.5}]};
// Chest, abdomen, arms and legs are sectioned into quarters (each = 1/4 of that part's %). Map ids: 20+4*(k-1)+q.
(function(){
 const T={chest:['Upper right','Upper left','Lower right','Lower left'],abd:['Upper right','Upper left','Lower right','Lower left']};
 const L=['Upper','Upper-mid','Lower-mid','Lower'];
 [BURN_ADULT,BURN_PEDS].forEach(M=>{
  const out=[];
  M.regions.forEach(r=>{
   if(['head','ubk','lbk','per','butR','butL'].includes(r.id)){out.push(r);return;}
   if(T[r.id]){for(let q=0;q<4;q++)out.push({id:r.id+'_'+q,k:20+4*(r.k-1)+q,n:r.n.replace(/ \(anterior\)/,'')+' – '+T[r.id][q].toLowerCase()+' quadrant',p:r.p/4,base:r.id,q:q});return;}
   [['a','front',20],['p','back',100]].forEach(([v,vn,b0])=>{for(let q=0;q<4;q++)out.push({id:r.id+'_'+v+q,k:b0+4*(r.k-1)+q,n:r.n+' ('+vn+') – '+L[q].toLowerCase()+' quarter',p:r.p/8,base:r.id,v:v,q:q});});
  });
  M.regions=out;
 });
})();
// Region maps (img/burn_*_map.png) were generated from the two diagrams: each pixel of a body part holds that part's id.
const BMAPS={};
function loadBurnMap(M,cb){
  const key=M.img;
  if(BMAPS[key]){cb(BMAPS[key]);return;}
  const im=new Image();
  im.onload=()=>{
    const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;
    const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
    let d;try{d=x.getImageData(0,0,w,h).data;}catch(e){cb(null);return;}
    const ids=new Uint8Array(w*h),sum={};
    for(let i=0;i<w*h;i++){const k=d[i*4];ids[i]=k;if(k){const px=i%w,py=(i/w)|0,v=px<M.xv*w?0:1,s=sum[k+'_'+v]||(sum[k+'_'+v]=[0,0,0]);s[0]+=px;s[1]+=py;s[2]++;}}
    const cent={};Object.keys(sum).forEach(q=>{const [k,v]=q.split('_'),s=sum[q];(cent[k]=cent[k]||[]).push([s[0]/s[2],s[1]/s[2]]);});
    BMAPS[key]={w,h,ids,cent};cb(BMAPS[key]);
  };
  im.onerror=()=>cb(null);
  im.src=(window.IMGDATA&&window.IMGDATA[M.img+'_map'])||('img/'+M.img+'_map.png');
}
const BURN={deg:2,ext:1,sel:{},palm:{1:0,2:0,3:0},t:undefined};
const DEGC={1:'#fbc02d',2:'#fb8c00',3:'#8b0000'};
function burnModel(){return S.mode==='p'?BURN_PEDS:BURN_ADULT;}
function burnTotals(){
  const M=burnModel(),tot={1:0,2:0,3:0};
  M.regions.forEach(r=>{const s=BURN.sel[r.id];if(s)tot[s.d]+=r.p*s.e;});
  [1,2,3].forEach(d=>tot[d]+=BURN.palm[d]);
  return tot;
}
const rf=n=>(Math.round(n*10)/10).toString();
function burnAgeY(){const k=S.age||'';if(/^nb|^m\d/.test(k))return 0;if(/^y\d+/.test(k))return parseInt(k.slice(1));return null;}
function fmtT(ms){return new Date(ms).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});}
function toLocalInput(ms){const d=new Date(ms-new Date(ms).getTimezoneOffset()*60000);return d.toISOString().slice(0,16);}
function elapsedTxt(){
  if(!BURN.t)return 'Set time of burn';
  const m=Math.max(0,Math.round((Date.now()-BURN.t)/60000));
  return Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')+' min since burn';
}
function burnResult(){
  const T=burnTotals(),kg=S.kg,tb=T[2]+T[3],peds=S.mode==='p';
  let h='<div class="ic bres"><div class="il">COMPUTED BURN — TBSA (2nd + 3rd degree)</div><div class="iv">'+rf(tb)+'% <small>TBSA</small></div>'+
   '<div class="bdeg"><span style="background:'+DEGC[1]+';color:#222">1° '+rf(T[1])+'%</span><span style="background:'+DEGC[2]+';color:#222">2° '+rf(T[2])+'%</span><span style="background:'+DEGC[3]+'">3° '+rf(T[3])+'%</span></div>'+
   '<div class="is">Type: <b>'+BTYPES[BURN.type].n+'</b> · 1st-degree (superficial) burns are <b>not</b> counted in TBSA. Time of burn: <b id="bel">'+elapsedTxt()+'</b></div></div>';
  const alert=T[2]>15||T[3]>5;
  h+='<div class="ic '+(alert?'balert':'')+'"><div class="il">V42 BURN TREATMENT LEVEL</div><div class="iv">'+(alert?'TRAUMA ALERT':'Dry sterile dressing')+'</div><div class="is">'+(alert?'2nd degree &gt; 15% TBSA <b>or</b> 3rd degree &gt; 5% TBSA → <b>Trauma Alert</b>. Dry sterile burn sheet + Normal Saline.':(tb>0?'1st &amp; 2nd degree &lt; 15% TBSA or 3rd degree &lt; 5% TBSA → apply a dry sterile dressing.':'Tap body areas to add burns.'))+'</div>';
  if(alert){
    const a=burnAgeY();let rate;
    if(a!==null)rate=a<=5?'125 mL/hr (≤ 5 years)':a<=13?'250 mL/hr (6–13 years)':'500 mL/hr (14 years and older)';
    else if(!peds)rate='500 mL/hr (14 years and older)';
    else rate=null;
    h+=rate?'<div class="iv sm">NS '+rate+'</div><div class="is">V42 rate is by <b>age</b>, not weight or %TBSA.</div>':'<div class="is"><b>V42 Normal Saline by age:</b> ≤ 5 y 125 mL/hr · 6–13 y 250 mL/hr · ≥ 14 y 500 mL/hr. Pick the child’s age in the header to show one rate.</div>';
  }
  h+='</div>';
  if(tb>0&&kg){
    h+='<div class="ic dim"><div class="il">RESUSCITATION — NOT IN V42 (reference; Medical Director to confirm; the V42 NS rate above is the protocol)</div>'+resusBlock(tb,kg,peds)+'</div>';
  }
  return h;
}
function drawBurn(M,mp,cv){
  const {w,h,ids,cent}=mp;cv.width=w;cv.height=h;
  const g=cv.getContext('2d'),img=g.createImageData(w,h),d=img.data;
  const col={};M.regions.forEach(r=>{const s=BURN.sel[r.id];if(s){const c=DEGC[s.d].match(/\w\w/g).map(x=>parseInt(x,16));col[r.k]=[c[0],c[1],c[2],s.e===1?170:s.e===.5?125:85];}});
  for(let i=0;i<w*h;i++){const c=col[ids[i]];if(c){d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=c[3];}}
  if(!mp.lines){const L=new Uint8Array(w*h),gp=k=>k>=100?1000+((k-100)>>2):k>=20?((k-20)>>2):-1;
    for(let y=1;y<h-2;y++)for(let x=1;x<w-2;x++){const a=ids[y*w+x];if(a<20)continue;const b=ids[y*w+x+1],c=ids[(y+1)*w+x];
      if(b!==a&&b>=20&&gp(b)===gp(a)){for(let t=-1;t<=2;t++)L[y*w+x+t]=1;}
      if(c!==a&&c>=20&&gp(c)===gp(a)){for(let t=-1;t<=2;t++)L[(y+t)*w+x]=1;}}
    mp.lines=L;}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(mp.lines[i]&&((x+y)%14)<8){d[i*4]=20;d[i*4+1]=20;d[i*4+2]=20;d[i*4+3]=235;}}
  g.putImageData(img,0,0);
  g.textAlign='center';g.textBaseline='middle';g.font='900 '+Math.round(w/30)+'px system-ui,sans-serif';g.lineWidth=Math.round(w/200);g.strokeStyle='#000';g.fillStyle='#fff';g.lineJoin='round';
  M.regions.forEach(r=>{const s=BURN.sel[r.id];if(!s)return;const t=s.d+'°'+(s.e<1?' '+(s.e*100)+'%':'');(cent[r.k]||[]).forEach(p=>{g.strokeText(t,p[0],p[1]);g.fillText(t,p[0],p[1]);});});
}

BURN.type='thermal';BURN.given=0;
const BTYPES={
 thermal:{n:'🔥 Flame / Scald',v42:[
  'Stop the burning process: irrigate with copious room-temperature water or normal saline for 2 minutes. Never apply ice directly to burns.',
  'Do NOT remove tar, clothing, etc. that is adhered to the skin. Remove jewelry and watches from the burned area.',
  'Airway: consider an advanced airway for respiratory involvement (hoarse voice, singed nasal hairs, carbonaceous sputum, stridor, facial burns).',
  'Consider carbon monoxide and cyanide exposure (Cyanokit is in the Formulary).',
  'Consider the Pain Management protocol. Do NOT use the IM route.',
  'Dry sterile dressing if 1st/2nd &lt; 15% or 3rd &lt; 5% TBSA. If 2nd &gt; 15% or 3rd &gt; 5%: Trauma Alert, dry sterile burn sheet, Normal Saline by age.'],
  ext:['High-flow oxygen for smoke inhalation / suspected CO.','Prevent hypothermia — keep the patient warm and covered after cooling.','Reassess the airway frequently; swelling can progress.']},
 chem:{n:'🧪 Chemical',v42:[
  'Irrigate liquid chemical burns with copious amounts of water or sterile saline. Brush off dry chemicals before irrigation.',
  'Remove the patient’s clothing and decontaminate before transport so crew and equipment are not contaminated. Wear protective clothing and/or respiratory protection as needed when removing chemicals.',
  'Treat as a burn: determine TBSA, remove jewelry, consider Pain Management (no IM), consider CO / cyanide exposure, consider an advanced airway for respiratory involvement.'],
  ext:['Identify the agent (container, placard, SDS); call Poison Control 1-800-222-1222.','Eye involvement: flush continuously with water or saline; remove contact lenses if present.','Do not delay irrigation to “neutralize” the chemical.','Hydrofluoric acid or other special agents: ask Poison Control / Medical Direction about specific antidotes.']},
 elec:{n:'⚡ Electrical',v42:[
  'Treat associated burns as indicated.',
  'If the patient is in cardiac arrest, follow the appropriate cardiac arrest protocol.'],
  ext:['Make sure the power source is off and the scene is safe before touching the patient.','Continuous cardiac monitor and 12-lead — arrhythmias can occur.','Look for entry and exit wounds. Skin burns under-represent deep tissue damage, so the TBSA % may understate the injury.','Consider spinal motion restriction after a fall or being thrown; watch for muscle injury (dark urine).']}
};
function burnPopup(t){
  const T=BTYPES[t];if(!T)return;
  document.querySelectorAll('.bpop').forEach(e=>e.remove());
  const d=document.createElement('div');d.className='bpop';
  d.innerHTML='<div class="bpb" role="dialog"><h2>'+T.n+' burn — interventions</h2><div class="il">PER V42 (Burn Injuries p. 114)</div><ul>'+T.v42.map(x=>'<li>'+x+'</li>').join('')+'</ul><div class="il nv">ADDITIONAL — NOT IN V42 (owner-added; Medical Director to confirm)</div><ul class="nv">'+T.ext.map(x=>'<li>'+x+'</li>').join('')+'</ul><button class="bbtn wide" id="bpok">OK</button></div>';
  d.addEventListener('click',e=>{if(e.target===d)d.remove();});
  document.body.appendChild(d);d.querySelector('#bpok').addEventListener('click',()=>d.remove());
}
function v42Cap(peds){const a=burnAgeY();if(a!==null)return a<=5?125:a<=13?250:500;return peds?null:500;}
function resusBlock(tb,kg,peds){
  const f=2,tot=f*kg*tb,h8=tot/2,cl4=4*kg*tb,given=BURN.given||0,el=BURN.t?(Date.now()-BURN.t)/3600000:null;
  const hh=x=>{const m=Math.round(x*60);return Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')+' min';};
  let rateN=null,give='',why='';
  if(el===null){rateN=h8/8;why='Set the <b>time of burn</b> for a rate based on time elapsed. Without it, this is the first-8-h average ('+Math.round(h8)+' mL ÷ 8 h).';}
  else if(el<8){const rem=Math.max(0,h8-given),left=8-el;
    if(rem>0)rateN=rem/left;else give='First-8-h volume met → LR '+Math.round(h8/16)+' mL/hr from '+fmtT(BURN.t+8*3600000);
    why='Burn at <b>'+fmtT(BURN.t)+'</b> · <b>'+hh(el)+'</b> ago. First-8-h target <b>'+Math.round(h8)+' mL total</b> (until '+fmtT(BURN.t+8*3600000)+'); given <b>'+Math.round(given)+' mL</b>; remaining <b>'+Math.round(rem)+' mL</b> over <b>'+hh(left)+'</b>.';}
  else if(el<24){const rem=Math.max(0,tot-given),left=24-el;
    if(rem>0)rateN=rem/left;else give='24-h volume met';
    why='Burn at <b>'+fmtT(BURN.t)+'</b> · <b>'+hh(el)+'</b> ago (past the first 8 h). 24-h total <b>'+Math.round(tot)+' mL</b>; given <b>'+Math.round(given)+' mL</b>; remaining <b>'+Math.round(rem)+' mL</b> over <b>'+hh(left)+'</b> (until '+fmtT(BURN.t+24*3600000)+'). Planned hours 8–24 rate: '+Math.round(h8/16)+' mL/hr.';}
  else{give='Past 24 h';why='More than 24 h since the burn at <b>'+fmtT(BURN.t)+'</b> — the Parkland window has passed.';}
  const late=el!==null&&el>4&&el<24;BURN._mc=el!==null&&el>4;
  if(late&&!give){rateN=h8/8;why+=' <b>Late presentation:</b> start at the standard hourly rate ('+Math.round(h8/8)+' mL/hr = first-8-h volume ÷ 8 h); do not “catch up” the missed hours with a bolus or a faster rate.';}
  let flag='';
  if(BURN._mc)flag+='<div class="is cflag mc">📞 <b>More than 4 hours since the burn — CONTACT MEDICAL CONTROL for burn resuscitation</b> and start at an hourly rate. (Owner-directed rule — not in V42; Medical Director to confirm.)</div>';
  if(rateN!==null){const cap=v42Cap(peds);let r=rateN;
    if(cap&&rateN>cap){r=cap;flag+='<div class="is cflag">⚠ Calculated rate <b>'+Math.round(rateN)+' mL/hr</b> is above the V42 age-based rate (<b>'+cap+' mL/hr</b>). Showing the V42 rate — call medical control / the burn center before going higher.</div>';}
    else if(!cap)flag+='<div class="is cflag">Pick the child’s age in the header — the rate is capped at the V42 age-based rate (≤ 5 y 125 · 6–13 y 250 · ≥ 14 y 500 mL/hr).</div>';
    give='LR '+Math.round(r)+' mL/hr';}
  const mt=kg<=10?4*kg:kg<=20?40+2*(kg-10):60+(kg-20);BURN._give=give;BURN._maint=(peds||kg<30)?Math.round(mt):0;
  let o='<div class="giveb"><div class="il">GIVE — FLUIDS FROM TIME OF BURN (hourly rate, never a bolus)</div><div class="iv">'+give+'</div><div class="is">'+why+'</div>'+flag+'</div>';
  o+='<div class="is"><b>ABA 2025 (modified Brooke)</b> 2 mL × '+fmt(kg)+' kg × '+rf(tb)+'% = <b>'+Math.round(tot)+' mL TOTAL over 24 h</b> · first 8 h <b>'+Math.round(h8)+' mL total</b> · next 16 h <b>'+Math.round(h8)+' mL total</b> ('+Math.round(h8/16)+' mL/hr). <b>These are totals given over hours — NOT a bolus.</b></div>';
  o+='<div class="is">Classic Parkland (4 mL) for comparison: '+Math.round(cl4)+' mL / 24 h — about double; higher volumes raise the risk of overload and edema.</div>';
  if(!peds&&kg>=40){const ru=tb*10+(kg>80?Math.floor((kg-80)/10)*100:0);o+='<div class="is"><b>ABLS Rule of 10</b> (adults ≥ 40 kg): '+rf(tb)+' × 10 = <b>'+Math.round(ru)+' mL/hr</b> initial LR'+(kg>80?' (+100 mL/hr per 10 kg over 80 kg included)':'')+'; titrate to urine output 0.5 mL/kg/hr.</div>';}
  if(peds||kg<30){o+='<div class="giveb d5"><div class="il">PEDS MAINTENANCE — GIVE IN ADDITION</div><div class="iv">D5LR '+Math.round(mt)+' mL/hr</div><div class="is">4-2-1 rule for '+fmt(kg)+' kg. Goal urine output 1 mL/kg/hr; titrate to urine output.</div></div>';}
  if(BURN.type==='elec')o+='<div class="is"><b>Electrical:</b> skin TBSA understates deep injury — fluid needs are often higher; titrate to urine output (aim 1 mL/kg/hr if urine is dark).</div>';
  return o;
}
function renderBurn(){
  setNav('p');
  if(BURN.t===undefined)BURN.t=store.get('burnT',null);
  const peds=S.mode==='p',M=burnModel();
  let h='<div class="ph"><a class="back" href="#/p/burns">‹ Burn Injuries</a><h1>Burn TBSA Calculator</h1><div class="sub">'+(peds?'Pediatric diagram (MCFR peds burn chart)':'Adult diagram (Trauma Star ABLS Rule of Nines)')+' — switch Adult / Peds at the top.</div></div>'+
   '<div class="il" style="margin:4px 2px">TYPE OF BURN (tap for interventions)</div><div class="seg3 btype">'+Object.keys(BTYPES).map(k=>'<button data-t="'+k+'" class="'+(BURN.type===k?'on':'')+'">'+BTYPES[k].n+'</button>').join('')+'</div>'+
   '<div class="ic"><div class="il">TIME OF BURN</div><div class="trow"><input type="datetime-local" id="bt" value="'+(BURN.t?toLocalInput(BURN.t):'')+'"><button id="bnow" class="bbtn">Now</button></div><div class="is" id="bel2">'+elapsedTxt()+'</div></div>'+
   '<div class="il" style="margin:8px 2px 4px">1) PICK BURN DEPTH, THEN TAP BODY AREAS</div><div class="degs">'+
   [1,2,3].map(d=>'<button data-d="'+d+'" class="deg d'+d+(BURN.deg===d?' on':'')+'">'+d+'°<small>'+(d===1?'superficial · red, painful':d===2?'partial · blisters':'full · white, leathery')+'</small></button>').join('')+'</div>'+
   '<div class="il" style="margin:8px 2px 4px">AMOUNT TO COUNT WHEN YOU TAP</div><div class="seg3 ext">'+[[1,'Whole'],[.5,'½ (half)'],[.25,'¼ (quarter)']].map(x=>'<button data-e="'+x[0]+'" class="'+(BURN.ext===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div>'+
   '<div class="is" style="margin:2px 2px 6px"><b>Whole</b> = the whole part on the side you tap · <b>½</b> = the half you tap (upper or lower) · <b>¼</b> = only the quarter you tap. Dashed lines show the quarters. Front and back are always separate — every button adds only the side you tap (to count a whole limb, tap its front and its back).</div><div id="btot" class="btot"></div><div class="zrow"><button id="bzoom" class="bbtn">🔍 Zoom diagram</button><span>zoom in, then scroll sideways to reach small areas</span></div><button id="bmin" class="bmin" hidden>✕ Minimize diagram</button><div class="bwrap"><div class="bimg"><img src="'+IMGSRC(M.img)+'" alt="Burn diagram"><canvas id="bcv"></canvas></div></div>'+
   '<div class="palm"><svg class="palmic" viewBox="0 0 64 72" width="44" height="50" aria-label="Palm with fingers = 1% TBSA"><g fill="#f3c9a5" stroke="#8a4b1f" stroke-width="2" stroke-linejoin="round"><rect x="9" y="30" width="38" height="36" rx="12"/><rect x="11" y="6" width="8" height="32" rx="4"/><rect x="21" y="2" width="8" height="36" rx="4"/><rect x="31" y="5" width="8" height="33" rx="4"/><rect x="41" y="12" width="8" height="28" rx="4"/><rect x="1" y="34" width="8" height="24" rx="4" transform="rotate(-35 5 46)"/></g><text x="28" y="54" text-anchor="middle" font-size="15" font-weight="900" fill="#b71c1c" font-family="system-ui,sans-serif">1%</text></svg><span>Patchy / small burns — patient’s palm (with fingers) = 1% TBSA:</span><button id="pm" class="bbtn">− 1%</button><b id="pv">'+BURN.palm[BURN.deg]+'%</b><button id="pp" class="bbtn">+ 1%</button><small>at '+BURN.deg+'°</small></div>'+
   '<div id="bsel"></div><div class="ic"><div class="il">FLUID ALREADY GIVEN (mL) — optional</div><input type="number" id="bgiven" inputmode="numeric" min="0" placeholder="0" value="'+(BURN.given||'')+'" style="width:120px;font-size:18px;padding:6px"></div><div id="bout"></div>'+
   '<button id="bclr" class="bbtn wide">Clear all burns &amp; time</button>'+
   '<div class="draftbar" style="margin-top:10px">Diagrams are the app owner’s Trauma Star / MCFR charts. Region percentages follow each chart. '+(peds?'The printed peds table adds to 91% as written, so the app uses whole-limb values (arm 9, thigh 6.5, lower leg 4.5) that total 100% — confirm against your chart. ':'')+'The Parkland / Rule of 10 lines are reference only and are not in V42.</div>';
  view.innerHTML=h;
  const setZoom=on=>{const w=view.querySelector('.bwrap');w.classList.toggle('zoom',on);$('#btot').classList.toggle('fx',on);$('#bzoom').textContent=on?'🔍 Fit diagram':'🔍 Zoom diagram';$('#bmin').hidden=!on;if(!on)w.scrollLeft=0;};
  $('#bzoom').addEventListener('click',()=>setZoom(!view.querySelector('.bwrap').classList.contains('zoom')));
  $('#bmin').addEventListener('click',()=>{setZoom(false);view.querySelector('.zrow').scrollIntoView({block:'start'});});
  let MP=null;
  const updTot=()=>{const T=burnTotals(),tb=T[2]+T[3];let fl='';if(tb>0&&S.kg){resusBlock(tb,S.kg,peds);fl='<span class="bt1 bfl">'+(BURN._mc?'📞 <b>> 4 h — CALL MEDICAL CONTROL</b><br>':'')+'GIVE: <b>'+BURN._give+'</b>'+(BURN._maint?' + <b>D5LR '+BURN._maint+' mL/hr</b> maintenance':'')+'</span>';}$('#btot').innerHTML='<b>'+rf(tb)+'%</b> TBSA <small>2°+3° · running total</small><span class="bt1">1° '+rf(T[1])+'% · 2° '+rf(T[2])+'% · 3° '+rf(T[3])+'%</span>'+fl;};
  const paint=()=>{const cv=$('#bcv');if(cv&&MP)drawBurn(M,MP,cv);};
  const refresh=()=>{
    $('#bsel').innerHTML=burnSelList(M);$('#bout').innerHTML=burnResult();
    $('#pv').textContent=BURN.palm[BURN.deg]+'%';paint();updTot();
  };
  loadBurnMap(M,mp=>{MP=mp;if(!mp){const n=document.createElement('div');n.className='is';n.textContent='Tap-on-diagram is unavailable here — use the area buttons below.';view.querySelector('.bimg').after(n);buildBtns();}paint();});
  const toggle=id=>{
    const reg=M.regions.find(r=>r.id===id);if(!reg)return;
    if(reg.q===undefined){const cur=BURN.sel[id];if(cur&&cur.d===BURN.deg&&cur.e===BURN.ext)delete BURN.sel[id];else BURN.sel[id]={d:BURN.deg,e:BURN.ext};refresh();return;}
    // whole = all 4 quarters of the part, half = the upper/lower half containing the tapped quarter, quarter = just that quarter
    const grp=M.regions.filter(r=>r.base===reg.base);
    const tg=BURN.ext===1?grp.filter(r=>r.v===reg.v):BURN.ext===.5?grp.filter(r=>r.v===reg.v&&(r.q>>1)===(reg.q>>1)):[reg];
    const all=tg.every(r=>BURN.sel[r.id]&&BURN.sel[r.id].d===BURN.deg);
    tg.forEach(r=>{if(all)delete BURN.sel[r.id];else BURN.sel[r.id]={d:BURN.deg,e:1};});
    refresh();
  };
  const buildBtns=()=>{const bx=document.createElement('div');bx.className='abtns';bx.innerHTML=M.regions.map(r=>'<button data-id="'+r.id+'">'+esc(r.n)+' <small>'+rf(r.p)+'%</small></button>').join('');view.querySelector('.bimg').after(bx);bx.querySelectorAll('button').forEach(bt=>bt.addEventListener('click',()=>toggle(bt.dataset.id)));};
  $('#bcv').addEventListener('click',ev=>{
    if(!MP)return;const r=ev.currentTarget.getBoundingClientRect();
    const px=Math.round((ev.clientX-r.left)/r.width*MP.w),py=Math.round((ev.clientY-r.top)/r.height*MP.h);
    let k=0;for(let rad=0;rad<=14&&!k;rad+=2){for(let dy=-rad;dy<=rad&&!k;dy+=2)for(let dx=-rad;dx<=rad;dx+=2){const x=px+dx,y=py+dy;if(x<0||y<0||x>=MP.w||y>=MP.h)continue;const q=MP.ids[y*MP.w+x];if(q){k=q;break;}}}
    if(!k)return;const reg=M.regions.find(z=>z.k===k);if(reg)toggle(reg.id);});
  view.querySelectorAll('.deg').forEach(b=>b.addEventListener('click',()=>{BURN.deg=+b.dataset.d;view.querySelectorAll('.deg').forEach(x=>x.classList.toggle('on',x===b));$('#pv').textContent=BURN.palm[BURN.deg]+'%';view.querySelector('.palm small').textContent='at '+BURN.deg+'°';}));
  view.querySelectorAll('.ext button').forEach(b=>b.addEventListener('click',()=>{BURN.ext=+b.dataset.e;view.querySelectorAll('.ext button').forEach(x=>x.classList.toggle('on',x===b));}));
  $('#pp').addEventListener('click',()=>{BURN.palm[BURN.deg]=Math.min(100,BURN.palm[BURN.deg]+1);refresh();});
  $('#pm').addEventListener('click',()=>{BURN.palm[BURN.deg]=Math.max(0,BURN.palm[BURN.deg]-1);refresh();});
  $('#bnow').addEventListener('click',()=>{BURN.t=Date.now();store.set('burnT',BURN.t);$('#bt').value=toLocalInput(BURN.t);refresh();$('#bel2').textContent=elapsedTxt();});
  $('#bt').addEventListener('change',e=>{BURN.t=e.target.value?new Date(e.target.value).getTime():null;store.set('burnT',BURN.t);refresh();$('#bel2').textContent=elapsedTxt();});
  $('#bclr').addEventListener('click',()=>{BURN.sel={};BURN.palm={1:0,2:0,3:0};BURN.t=null;BURN.given=0;BURN.type='thermal';store.set('burnT',null);document.querySelectorAll('.bpop').forEach(e=>e.remove());renderBurn();});
  view.querySelectorAll('.btype button').forEach(b=>b.addEventListener('click',()=>{BURN.type=b.dataset.t;view.querySelectorAll('.btype button').forEach(x=>x.classList.toggle('on',x===b));refresh();burnPopup(BURN.type);}));
  $('#bgiven').addEventListener('input',e=>{BURN.given=Math.max(0,+e.target.value||0);$('#bout').innerHTML=burnResult();updTot();});
  refresh();
  window.scrollTo(0,0);
  clearInterval(window.__bint);window.__bint=setInterval(()=>{const a=$('#bel'),b=$('#bel2');if(!a&&!b){clearInterval(window.__bint);return;}if(a)a.textContent=elapsedTxt();if(b)b.textContent=elapsedTxt();if($('#bout')){$('#bout').innerHTML=burnResult();updTot();}},30000);
}
function burnSelList(M){
  const rows=M.regions.filter(r=>BURN.sel[r.id]);
  if(!rows.length)return '';
  return '<div class="ic"><div class="il">BURNED AREAS (tap an area again with the same depth to remove)</div>'+rows.map(r=>{const s=BURN.sel[r.id];return '<div class="brow"><span class="bd" style="background:'+DEGC[s.d]+(s.d===2?';color:#222':'')+'">'+s.d+'°</span><span>'+esc(r.n)+(s.e<1?' — '+(s.e*100)+'% of area':'')+'</span><b>'+rf(r.p*s.e)+'%</b></div>';}).join('')+'</div>';
}
