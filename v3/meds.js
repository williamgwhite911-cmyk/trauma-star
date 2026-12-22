// Medication entries placed in each protocol. Doses are copied from the MCFR 2025 Protocols V42.
// src:'F' = added from the Medication Formulary (not written in that protocol's own text).
// ts:true = Trauma Star-only medication.
// dose grammar: "<n>[-<n>] <unit>/kg[/min|/hr]" is weight-calculated; "|max X unit" / "|min X unit" caps the result. Anything else is shown as written.
const m=(n,r,d,note,o)=>Object.assign({n,r,d,note:note||''},o||{});
const F=(n,r,d,note,o)=>m(n,r,d,note,Object.assign({src:'F'},o||{}));
const T=(n,r,d,note,o)=>m(n,r,d,note,Object.assign({src:'F',ts:true},o||{}));
const NS=(d,note)=>m('Normal Saline','IV/IO',d,note||'Assess lung sounds & BP frequently');
const EPI1000='Epinephrine 1:1,000 (1 mg/mL)', EPI10='Epinephrine 1:10,000 (0.1 mg/mL)';
const CACL='Calcium Chloride 10%', BICARB='Sodium Bicarbonate 8.4%';
const WTBAND=(bands)=>({band:bands});

const MEDS={
// ---------- STANDING ORDERS ----------
gen:{a:[m('Lidocaine 2% (IO, conscious pt)','IO','40 mg','over 1 minute')],
     p:[m('Lidocaine 2% (IO, conscious pt)','IO','20 mg','over 1 minute (pediatric/newborn/neonate)')]},

// ---------- ALS MEDICAL ----------
allergic:{
 a:[m('Diphenhydramine (Benadryl)','IV/IO/IM','50 mg','Mild: urticaria only. Over 2 min IV/IO (dilute in 10 mL if possible)'),
    m(EPI1000,'IM','0.3 mg (0.3 mL)','Moderate/Severe. May repeat 2x prn q5 min. Contraindicated: hypotension from blood loss',{conc:1}),
    m('Albuterol','Neb','1 premixed dose (2.5 mg)','Moderate/Severe. May repeat prn'),
    m('Methylprednisolone (Solu-Medrol)','IV/IO/IM/PO','125 mg','Over 2 min IV/IO'),
    m('Epinephrine infusion','IV/IO','5-15 mcg/min','Severe: if not responsive to IM dose. LIMIT PENDING MEDICAL DIRECTOR. This page says 5-15; formulary p. 150 says 1-10'),
    NS('20 mL/kg','Severe. Titrate to effect. May repeat 1x prn')],
 p:[m('Diphenhydramine (Benadryl)','IV/IO/IM','1 mg/kg|max 50 mg','Mild. Over 2 min IV/IO. May repeat. Contraindicated: neonates'),
    m(EPI1000,'IM','0.01 mg/kg|max 0.3 mg','Moderate/Severe. May repeat 2x prn q5 min. Contraindicated: hypotension from blood loss',{conc:1}),
    m('Albuterol + Atrovent','Neb','3 mg albuterol + 0.5 mg Atrovent in 3 mL','As written in pediatric Allergic Reaction. May repeat prn'),
    m('Racemic Epinephrine','Neb','11.25 mg in 0.5 mL','As written'),
    m('Methylprednisolone (Solu-Medrol)','IV/IO/IM/PO','2 mg/kg|max 125 mg','Over 2 min IV/IO'),
    m('Epinephrine infusion','IV/IO','0.1-1 mcg/kg/min','Severe: if not responsive to IM dose'),
    NS('20 mL/kg','Severe. May repeat 2x prn for age-appropriate hypotension')]},

diabetic:{
 a:[m('Oral Glucose','PO','15 g','BGL <60. May repeat 1x. Not if unable to swallow'),
    m('Dextrose 10% (D10)','IV/IO','100 mL','BGL <60. Retest glucose. May repeat 1x prn'),
    m('Dextrose 10% (D10) — cardiac arrest','IV/IO','250 mL','BGL <60 in cardiac arrest. Rapid infusion'),
    m('Glucagon','IN/IM','1 mg','If unable to obtain vascular access'),
    NS('20 mL/kg','BGL >300 with DKA signs. May repeat 1x prn')],
 p:[m('Oral Glucose','PO','15 g','BGL <60 (<40 neonate). Awake & able to swallow. Not <2 years old'),
    m('Dextrose 10% (D10)','IV/IO','5 mL/kg','May repeat 1x prn'),
    m('Glucagon','IM/IN',WTBAND([[0,20,'0.5 mg'],[20,999,'1 mg']]),'<20 kg 0.5 mg · ≥20 kg 1 mg. If unable to give above treatment'),
    NS('20 mL/kg','BGL >300 with DKA signs (10 mL/kg neonate). May repeat 2x prn')]},

dystonic:{
 a:[m('Diphenhydramine (Benadryl)','IV/IO/IM','50 mg','Over 2 min IV/IO (dilute in 10 mL if possible)')],
 p:[m('Diphenhydramine (Benadryl)','IV/IO/IM','1 mg/kg|max 50 mg','Over 2 min IV/IO. Contraindicated: neonates')]},

fluid:{
 a:[NS('20 mL/kg','Titrate to effect. May repeat 2x prn. Caution CHF/renal failure')],
 p:[NS('20 mL/kg','Children, over 10 min. (Infant/neonate: 10 mL/kg over 10 min.) May repeat 2x prn for age-appropriate hypotension')]},

hyperk:{
 a:[m(CACL,'IV/IO','1 g','Over 2 min. Do NOT give in same line as bicarb without flushing',{conc:100}),
    m('Albuterol','Neb','2.5 mg','Continuous treatments (in-line neb if advanced airway)'),
    m(BICARB,'IV/IO','1 mEq/kg','Over 2 min. Do NOT give in same line as calcium without flushing',{conc:1,cu:'mEq'}),
    NS('20 mL/kg','If hypotensive. Titrate to effect. May repeat 1x prn')],
 p:[m(CACL,'IV/IO','20 mg/kg','Over 2 min. Do NOT give in same line as bicarb without flushing',{conc:100}),
    m('Albuterol','Neb',WTBAND([[0,25,'2.5 mg'],[25,50,'5 mg'],[50,999,'10 mg']]),'<25 kg 2.5 mg · 25–50 kg 5 mg · >50 kg 10 mg. Continuous treatments'),
    m(BICARB,'IV/IO','1-2 mEq/kg','Over 2 min. Do NOT give in same line as calcium without flushing',{conc:1,cu:'mEq'}),
    NS('20 mL/kg','If hypotensive. May repeat 1x prn')]},

nv:{
 a:[m('Ondansetron (Zofran)','IV/IO/IM/PO','4 mg','Over 2 min IV/IO. May repeat 1x prn'),
    m('Diphenhydramine (Benadryl)','IV/IM','50 mg','If pregnant: give BEFORE Zofran (Zofran if Benadryl ineffective). Dilute in 10 mL if possible'),
    NS('20 mL/kg','If needed. May repeat 1x prn')],
 p:[m('Ondansetron (Zofran)','IV/IM/PO','0.1 mg/kg|max 4 mg','Over 2 min IV'),
    NS('20 mL/kg','Children over 10 min (infant/neonate 10 mL/kg). May repeat 2x prn for age-appropriate hypotension')]},

resp:{
 a:[m('Albuterol','Neb','2.5 mg','Mild bronchospasm (COPD/asthma). May repeat prn'),
    m('Methylprednisolone (Solu-Medrol)','IV/IO/IM/PO','125 mg','Over 2 min IV/IO'),
    m(EPI1000,'IM','0.3 mg (0.3 mL)','Moderate–severe ASTHMA. May repeat 2x prn q5 min. Do NOT give to COPD patient',{conc:1}),
    m('Magnesium Sulfate','IV/IO','2 g','Over 10 min. Contraindicated: 2nd/3rd degree heart block. Rapid infusion → hypotension'),
    T('Terbutaline','SQ ONLY — NOT IV','0.25 mg SQ (subcutaneous)','Formulary (HEMS): severe asthma/bronchospasm. May repeat')],
 p:[m('Albuterol','Neb','2.5 mg','May repeat prn'),
    m('Methylprednisolone (Solu-Medrol)','IV/IO/IM/PO','2 mg/kg|max 125 mg','Over 2 min IV/IO'),
    m(EPI1000,'IM','0.01 mg/kg|max 0.3 mg','Severe asthma not responding. May repeat 2x prn q5 min',{conc:1}),
    m('Magnesium Sulfate','IV/IO','50 mg/kg','Over 20 min. Contraindicated: 2nd/3rd degree block. Formulary max 2 g'),
    m(EPI1000+' — CROUP','Neb','3 mg (3 mL)','Croup. Do NOT stress patient / no OPA/NPA / no intubation'),
    T('Terbutaline','SQ ONLY — NOT IV','Weight-based per protocol (SQ)','Formulary (HEMS): dose not specified in formulary')]},

seizure:{
 a:[m('Midazolam (Versed)','IV/IO/IN/IM','5 mg','Actively seizing. May repeat x1. Monitor respiratory depression'),
    m('Ketamine','IV/IO','1 mg/kg','If no response. Slow over 1–2 min. Contraindicated: pregnancy, penetrating eye injury, non-traumatic chest pain'),
    m('Ketamine','IN/IM','2 mg/kg','If unable to establish vascular access')],
 p:[m('Acetaminophen','PO','15 mg/kg','Febrile, not actively seizing, tolerates PO (if available). If given, patient MUST be transported'),
    m('Midazolam (Versed)','IV/IO/IN/IM','0.1 mg/kg','Actively seizing. May repeat as needed. Formulary max 5 mg'),
    m('Ketamine','IV/IO','1 mg/kg','If no response to benzodiazepine. May repeat once'),
    m('Ketamine','IN/IM','2 mg/kg','If no response to benzodiazepine. May repeat once')]},

sepsis:{
 a:[NS('30 mL/kg','Sepsis alert. Assess lung sounds & BP frequently'),
    m('Norepinephrine (Levophed) infusion','IV','5-30 mcg/min','If remains hypotensive (if available). Contraindicated: hypotension from blood loss'),
    m('Ceftriaxone (Rocephin)','IV/IO','2 g in 100 mL NS','Over 10 min via 10 gtt set (if available). Not in Formulary. Contraindicated: cephalosporin allergy'),
    F('Dopamine','IV','5-20 mcg/kg/min','Formulary: shock refractory to fluids when Epi/Norepi unavailable',{src:'F'}),
    T('Norepinephrine (Levophed)','IV','2-50 mcg/min','LIMIT PENDING MEDICAL DIRECTOR. Formulary p. 174. Shock pages stop at 30: above 30 mcg/min, call medical control')],
 p:[NS('20 mL/kg','Regardless of BP (infant/neonate 10 mL/kg over 10 min). May repeat x2 for age-appropriate hypotension'),
    m('Acetaminophen','PO','15 mg/kg','If febrile (if available)'),
    m('Epinephrine infusion','IV/IO','0.1-1 mcg/kg/min','If remains hypotensive. Titrate to effect'),
    T('Norepinephrine (Levophed)','IV','0.02-0.1 mcg/kg/min','Children only. Formulary p. 174')]},

stroke:{
 a:[m('Labetalol','IV/IO','10 mg','SBP >220 or DBP >120 + stroke signs. Slow. May repeat x1 after 10 min; target <185/105. NOT if HR <60 or AV block. Not in Formulary'),
    T('Nicardipine (Cardene) infusion — TRAUMA STAR ONLY','IV/IO','Start 5 mg/hr, titrate q5 min; max 15 mg/hr','Trauma Star only. START at 5 mg/hr per app owner (V42 stroke text lists 2.5–15 mg/hr; Formulary lists start 2.5–5 mg/hr). Contraindicated: aortic stenosis. Caution: beta blockers')],
 p:[]},

// ---------- CARDIAC ----------
afib:{
 a:[m('Diltiazem (Cardizem)','IV/IO','10 mg','STABLE: over 2 min. If no response in 15 min repeat 15 mg over 2 min. Then infusion 5 mg/hr. Not in Formulary'),
    m('Amiodarone','IV/IO','150 mg','STABLE: infusion over 10 min; may repeat 150 mg 10 min after. Then 0.5–1 mg/min'),
    m('Midazolam (Versed)','IN/IV/IO/IM','5 mg','Sedation for cardioversion (do not delay cardioversion)'),
    NS('20 mL/kg','Unstable, still hypotensive: over 10 min, check lung sounds every 500 mL'),
    m(CACL,'IV/IO','500 mg','If hypotension after Cardizem: with 500 mL NS over 2 min. May repeat x1',{conc:100}),
    T('Esmolol (HEMS)','IV','500 mcg/kg bolus, then 50-200 mcg/kg/min','Formulary Trauma Star: AF/flutter rate control'),
    T('Metoprolol (HEMS)','IV','5 mg q5 min × up to 3 doses','Formulary Trauma Star: stable rate control')],
 p:[m('Amiodarone','IV push','5 mg/kg','May repeat 5 mg/kg 10 min after if no change. Then 0.5–1 mg/min'),
    m('Cardioversion energy','Synchronized','0.5-1 J/kg','Unstable. May escalate'),
    m('Midazolam (Versed)','IV/IO','0.1 mg/kg','Sedation for cardioversion'),
    NS('20 mL/kg','Still hypotensive: over 10 min')]},

brady:{
 a:[m('Atropine','IV push','1 mg','Unstable. Repeat q3–5 min; max cumulative 3 mg. NOT in presence of MI'),
    m('Midazolam (Versed)','IN/IM/IV/IO','5 mg','Sedation for pacing. May repeat x1'),
    m('Ketamine','IV/IO','0.5-1 mg/kg','If Versed fails to sedate (IN/IM: 1–2 mg/kg)'),
    m('Ketamine','IN/IM','1-2 mg/kg','If Versed fails to sedate'),
    m('Fentanyl','IV/IO','1-3 mcg/kg','Pacing pain. May repeat once'),
    m('Norepinephrine infusion','IV','8-16 mcg/min','No response to atropine/pacing. Titrate to SBP 90'),
    T('Norepinephrine (Levophed)','IV','2-50 mcg/min','LIMIT PENDING MEDICAL DIRECTOR. Formulary p. 174. Shock pages stop at 30: above 30 mcg/min, call medical control')],
 p:[m(EPI10,'IV/IO','0.01 mg/kg (0.1 mL/kg)','After oxygenation/ventilation fails. Repeat q3–5 min prn',{conc:0.1}),
    m('Atropine','IV/IO','0.02 mg/kg|min 0.1 mg|max 0.5 mg','2°/3° AV block. May repeat x1'),
    m('Midazolam (Versed)','IV/IO/IN/IM','0.1 mg/kg|max 3 mg','Sedation for pacing. Max total 6 mg. Contraindicated in hypotension')]},

cardshock:{
 a:[m('Norepinephrine infusion','IV','5-30 mcg/min','LV failure: pulmonary edema + hypotension. Titrate to SBP 90 (if available). Not for hemorrhage'),
    F('Dopamine','IV','5-20 mcg/kg/min','Formulary: when Epi/Norepi unavailable'),
    T('Norepinephrine (Levophed)','IV','2-50 mcg/min','LIMIT PENDING MEDICAL DIRECTOR. Formulary p. 174. Shock pages stop at 30: above 30 mcg/min, call medical control')],
 p:[m('Epinephrine infusion','IV/IO','0.1-1 mcg/kg/min','Titrate to effect')]},

htn:{
 a:[m('Labetalol','IV/IO','10 mg','Slow. May repeat x1 after 10 min; target 190/110. Do NOT drop BP >20% in first hour. NOT if HR <60 or AV block. Not in Formulary'),
    T('Nicardipine (HEMS)','IV','Start 2.5-5 mg/hr, titrate q5 min; max 15 mg/hr','Formulary Trauma Star: hypertensive emergency')],
 p:[]},

chestpain:{
 a:[m('Aspirin','PO chewed','324 mg','Withhold if patient took 324 mg in last 24 h. Not if allergy, GI bleed, <16 y'),
    m('Plavix (clopidogrel)','PO','75 mg','If allergic to aspirin (if available). Not in Formulary'),
    m('Fentanyl','IV/IO','1-3 mcg/kg','May repeat q5 min prn. Max total 200 mcg'),
    m('Nitroglycerin','SL','0.4 mg','Repeat q3–5 min prn. SBP ≥100. 12-lead + IV first. No RV infarct/PDE5'),
    m('Ondansetron (Zofran)','IV/IO/IM','4 mg','If nausea/vomiting. May repeat once prn'),
    NS('1-2 L','If fentanyl hypotension. Check lung sounds & BP every 500 mL')],
 p:[]},

stemi:{
 a:[NS('20 mL/kg','RV failure (V4R+, clear lungs, hypotension): over 10 min. May repeat x2 prn'),
    m('Norepinephrine infusion','IV','5-30 mcg/min','Remains hypotensive after fluids (if available). Titrate to SBP 90')],
 p:[]},

chf:{
 a:[m('Aspirin','PO chewed','324 mg','Withhold if taken within 24 h. Not if allergy/GI bleed/<16 y'),
    m('Plavix (clopidogrel)','PO','75 mg','If allergic to aspirin (if available)'),
    m('Nitroglycerin (SBP >160)','SL','0.8 mg','Then repeat 0.4 mg q3 min prn'),
    m('Nitroglycerin (SBP 120–160)','SL','0.4 mg','Repeat until BP is 120')],
 p:[]},

svt:{
 a:[m('Adenosine','Rapid IVP','12 mg','With simultaneous 20 mL NS flush. May repeat once. NOT with heart transplant, Tegretol, Persantine'),
    m('Diltiazem (Cardizem)','IVP','10 mg','Over 2 min; if no response in 5 min give 15 mg over 2 min. Not in Formulary'),
    m('Amiodarone','IV/IO','150 mg','Infusion over 10 min; may repeat 150 mg after 10 min'),
    m('Normal Saline then '+CACL,'IV','500 mL NS, then 500 mg CaCl','If symptomatic hypotension after Cardizem; CaCl over 2 min, may repeat once'),
    m('Midazolam (Versed)','IV/IO/IN','5 mg','Unstable: consider sedation (avoid IM)'),
    T('Esmolol (HEMS)','IV','500 mcg/kg bolus, then 50-200 mcg/kg/min','Formulary Trauma Star'),
    T('Metoprolol (HEMS)','IV','5 mg q5 min × up to 3 doses','Formulary Trauma Star')],
 p:[m('Adenosine — 1st dose','Rapid IV/IO','0.1 mg/kg|max 6 mg','With simultaneous 10 mL flush'),
    m('Adenosine — 2nd dose','Rapid IV/IO','0.2 mg/kg|max 12 mg','If no change in 1 minute'),
    NS('20 mL/kg','If no response; may repeat x1'),
    m('Midazolam (Versed)','IV/IO/IN/IM','0.1 mg/kg|max 3 mg','AMS before cardioversion. May repeat x1; max total 6 mg'),
    m('Cardioversion — 1st shock','Synchronized','1 J/kg',''),
    m('Cardioversion — if not effective','Synchronized','2 J/kg','')]},

wct:{
 a:[m('Adenosine','IV','12 mg','Consider only if REGULAR and MONOMORPHIC'),
    m('Amiodarone','IV/IO','150 mg','Infusion over 10 min; may repeat 150 mg after 10 min. Give all 150 mg even if VT terminates'),
    m('Midazolam (Versed)','IV/IO/IN','5 mg','Sedation before cardioversion'),
    m('Fentanyl','IV','1-3 mcg/kg','Sedation/analgesia before cardioversion'),
    m('Ketamine','IV','0.5-1 mg/kg','Sedation before cardioversion')],
 p:[m('Amiodarone','IV/IO','5 mg/kg|max 150 mg','Over 20 min. May repeat until max 15 mg/kg total'),
    m('Midazolam (Versed)','IV/IO/IN/IM','0.1 mg/kg|max 3 mg','May repeat x1; max total 6 mg'),
    m('Cardioversion — 1st shock','Synchronized','1 J/kg',''),
    m('Cardioversion — if no response','Synchronized','2 J/kg','')]},

torsades:{
 a:[m('Magnesium Sulfate','IV/IO','2 g','Stable: over 5 min, may repeat x1. Pulseless: over 2 min, may repeat x1'),
    m('Midazolam (Versed)','IV/IO/IN','5 mg','Sedation before defibrillation (unstable)')],
 p:[m('Magnesium Sulfate','IV/IO','50 mg/kg|max 2 g','Over 10 min'),
    m('Midazolam (Versed)','IV/IO/IN','0.1 mg/kg|max 3 mg','May repeat x1; max total 6 mg'),
    m('Defibrillation — 1st','Defib','2 J/kg',''),
    m('Defibrillation — 2nd','Defib','4 J/kg','')]},

lvad:{
 a:[NS('500 mL','If signs of hypoperfusion; reassess'),
    m('Dextrose 10% (D10)','IV','100 mL','BGL <60 in unresponsive pt. May repeat 1x prn')],
 p:[]},

// ---------- CARDIAC ARREST ----------
arrest_so:{
 a:[m(CACL,'IV/IO','1 g','H\'s: hyperkalemia',{conc:100}),
    m(BICARB,'IV/IO','1 mEq/kg','H\'s: acidosis / TCA',{conc:1,cu:'mEq'}),
    m('Albuterol','Neb','2.5 mg','Hyperkalemia (once intubated: continuous)'),
    m('Naloxone (Narcan)','IV/IM/IN','0.4-2 mg','T\'s: opiates'),
    m('Glucagon','IV/IM','1 mg','T\'s: beta blockers (Formulary dose; Beta Blocker protocol uses 3 mg)',{src:'F'}),
    m('Dextrose 10% (D10)','IV/IO','250 mL','Hypoglycemia (BGL <60) in arrest')],
 p:[m(CACL,'IV/IO','20 mg/kg','H\'s: hyperkalemia / CCB',{conc:100}),
    m(BICARB,'IV/IO','1 mEq/kg','H\'s: acidosis / TCA (4.2% in small children/neonates)',{conc:1,cu:'mEq'}),
    m('Naloxone (Narcan)','IV/IM/IN','0.1 mg/kg|max 2 mg','T\'s: opiates'),
    m('Glucagon','IV/IM','0.1 mg/kg','T\'s: beta blockers (Beta Blocker protocol)'),
    m('Dextrose 10% (D10)','IV/IO','5 mL/kg','Hypoglycemia')]},

arrest_a:{
 a:[m(EPI10,'IV/IO','1 mg','Every 3–5 min (see algorithm on page 74)',{conc:0.1}),
    m('Amiodarone — 1st dose','IV/IO','300 mg','VF/pVT (algorithm drug-therapy box)'),
    m('Amiodarone — 2nd dose','IV/IO','150 mg',''),
    m('Lidocaine (alternative)','IV/IO','1-1.5 mg/kg','First dose (algorithm). Second dose 0.5–0.75 mg/kg'),
    m('Lidocaine — 2nd dose','IV/IO','0.5-0.75 mg/kg','')],
 p:[]},

arrest_p:{
 a:[],
 p:[m(EPI10,'IV/IO','0.01 mg/kg (0.1 mL/kg)|max 1 mg','Every 3–5 min. ETT if no access: 0.1 mg/kg of 1 mg/mL (0.1 mL/kg)',{conc:0.1}),
    m('Amiodarone','IV/IO','5 mg/kg','Bolus during arrest; may repeat up to 3 total doses'),
    m('Lidocaine (alternative)','IV/IO','1 mg/kg','Initial loading dose'),
    m('Defibrillation — 1st shock','Defib','2 J/kg',''),
    m('Defibrillation — 2nd shock','Defib','4 J/kg',''),
    m('Defibrillation — subsequent shocks','Defib','4 J/kg|max 10 J/kg','Subsequent shocks ≥4 J/kg, maximum 10 J/kg or adult dose (4 J/kg shown)')]},

arrest_sc:{
 a:[m(CACL,'IV/IO','1 g','Hyperkalemia: slow over 2 min',{conc:100}),
    m(BICARB,'IV/IO','1 mEq/kg','Hyperkalemia / Excited delirium: slow over 2 min',{conc:1,cu:'mEq'}),
    m('Albuterol','Neb','2.5 mg','Hyperkalemia, once intubated: continuous'),
    NS('20 mL/kg|max 2000 mL','Excited delirium. Max 2 L. Assess lung sounds every 500 mL')],
 p:[]},

post_a:{
 a:[NS('20 mL/kg','Hypotensive post-ROSC; may repeat 1x prn'),
    m('Norepinephrine infusion','IV/IO','5-30 mcg/min','Titrate to SBP 90 if no response to fluids'),
    m('Amiodarone infusion','IV','150 mg','Post VF/VT if no bolus given in arrest: over 10 min'),
    m('Magnesium Sulfate','IV/IO','2 g','Post Torsades if none given: over 5 min'),
    T('Norepinephrine (Levophed)','IV','2-50 mcg/min','LIMIT PENDING MEDICAL DIRECTOR. Formulary p. 174. Shock pages stop at 30: above 30 mcg/min, call medical control')],
 p:[]},

post_p:{
 a:[],
 p:[m(EPI10,'IV/IO','0.01 mg/kg (0.1 mL/kg)','HR <60 after 1 min CPR. Repeat q3–5 min prn',{conc:0.1}),
    NS('20 mL/kg','Children over 10 min (neonate/infant 10 mL/kg). May repeat 2x prn')]},

// ---------- TOXICOLOGY ----------
tox_so:{a:[],p:[]},
betab:{
 a:[m('Glucagon','IV/IO','3 mg','Confirmed BB overdose AND unstable (if available)'),
    NS('20 mL/kg','Isolated hypotension; may repeat 1x prn')],
 p:[m('Glucagon','IV/IO','0.1 mg/kg','Confirmed BB overdose AND unstable. May repeat 1x prn'),
    NS('20 mL/kg','Children over 10 min (neonate/infant 10 mL/kg). May repeat 2x prn')]},
ccb:{
 a:[m(CACL,'IV/IO','1 g','If unstable: over 2 min',{conc:100}),
    NS('20 mL/kg','Hypotensive: over 10 min. May repeat 1x prn')],
 p:[m(CACL,'IV/IO','20 mg/kg','If unstable: over 2 min',{conc:100}),
    NS('20 mL/kg','Hypotensive: children over 10 min (neonate/infant 10 mL/kg)')]},
cocaine:{
 a:[m('Midazolam (Versed)','IV/IO/IN/IM','5 mg','Stable SVT/WCT/CP/HTN/seizure. May repeat 1x in 5 min. Not in hypotension')],
 p:[m('Midazolam (Versed) IV/IO','IV/IO','0.1 mg/kg|max 3 mg','May repeat 1x prn'),
    m('Midazolam (Versed) IN/IM','IN/IM','0.2 mg/kg|max 6 mg','May repeat 1x prn')]},
narc:{
 a:[m('Naloxone (Narcan) IV/IO/IM','IV/IO/IM','0.4-2 mg','Titrate to ventilation. May repeat prn'),
    m('Naloxone (Narcan) IN','IN','2 mg','Prefilled syringe w/ MAD, max 1 mL per nare. May repeat prn')],
 p:[m('Naloxone (Narcan)','IV/IO/IM/IN','0.1 mg/kg|max 2 mg','Formulary max 2 mg. May repeat prn')]},
tca:{
 a:[m(BICARB,'IV/IO','1 mEq/kg','QRS >0.10 s. Over 2 min. May repeat 2x q5 min, max total 150 mEq',{conc:1,cu:'mEq'}),
    NS('20 mL/kg','If hypotensive; may repeat 1x prn')],
 p:[m(BICARB,'IV/IO','1 mEq/kg','QRS >0.08 s. Over 2 min (use 4.2% in small children/neonates per Formulary)',{conc:1,cu:'mEq'}),
    NS('20 mL/kg','If hypotensive; may repeat 1x prn')]},
digi:{
 a:[m('Atropine','IV push','0.5 mg','Symptomatic bradycardia; with 20 mL flush. May repeat once. Avoid pacing; AVOID calcium'),
    m(BICARB,'IV','1 mEq/kg','Wide complex bradycardia',{conc:1,cu:'mEq'}),
    m('Magnesium Sulfate','IV','2 g','Stable ventricular arrhythmia: over 2 min, then 2 g over 1 hour'),
    m('Cardioversion','Synchronized','25 J','Unstable: then 50 J x2; if no response 200/300/360 J')],
 p:[]},
op:{
 a:[m('Atropine — mild/moderate','IVP','1-2 mg',''),
    m('Atropine — severe','IVP','3-5 mg','Repeat q3–5 min until improvement (decreased SLUDGE)'),
    m('Duo-Neb','Neb','1 treatment','If bronchospasm')],
 p:[m('Atropine','IV','0.05 mg/kg|max 3 mg','Bradycardic or excessive pulmonary secretions')]},
chlorine:{
 a:[m('Duo-Neb','Neb','1 treatment','Bronchospasm'),
    m(BICARB+' neb','Neb','3 mL + 3 mL NS','Significant respiratory distress from inhaled chlorine')],
 p:[]},
hf:{
 a:[m('Albuterol','Neb','2.5 mg','Bronchospasm'),
    m(BICARB+' neb','Neb','3 mL + 3 mL NS','Inhalation injury'),
    m('Magnesium Sulfate','IV','4 g','Severe toxicity: over 20–30 min'),
    m(BICARB,'IVP','1 mEq/kg','',{conc:1,cu:'mEq'})],
 p:[]},

// ---------- CHEMICAL CONTROL ----------
restraint:{
 a:[m('Ketamine IM','IM','3-5 mg/kg','Violent/combative. May repeat 1x in 5 min. (Formulary ED dose: 4 mg/kg IM)'),
    m('Ketamine IV','IV','1-3 mg/kg','If IV available'),
    m('Ketamine IM/IN — special population','IM/IN','2-4 mg/kg','>65 y, head trauma, <50 kg, other sedatives. May repeat 3x q5 min'),
    m('Midazolam (Versed)','IV/IO/IN/IM','5 mg','If ketamine ineffective; may repeat 1x. Also if pt starts waking after ketamine'),
    m('Midazolam (Versed) — special pop.','IV/IO/IN/IM','0.1 mg/kg','If ketamine ineffective in special population'),
    m('Atropine','IV/IO','0.5 mg','Hypersalivation after ketamine. Repeat q3 min, max 3 mg'),
    m(BICARB,'IV/IO','1 mEq/kg','Temp >103°F: over 2 min',{conc:1,cu:'mEq'}),
    NS('20 mL/kg','Temp >103°F; may repeat 1x prn')],
 p:[m('Ketamine IM','IM','3-5 mg/kg','Violent/combative (ADULT and PEDIATRICS). May repeat 1x in 5 min'),
    m('Ketamine IV','IV','1-3 mg/kg','If IV available'),
    m('Midazolam (Versed)','IV/IO/IN/IM','0.1 mg/kg','If ketamine ineffective in special population; Formulary max 5 mg'),
    m('Atropine','IV/IO','0.5 mg','Hypersalivation after ketamine'),
    m(BICARB,'IV/IO','1 mEq/kg','Temp >103°F',{conc:1,cu:'mEq'}),
    NS('20 mL/kg','Temp >103°F')]},

pain:{
 a:[m('Fentanyl','IV/IO/IM/IN','1-3 mcg/kg','May repeat q5 min prn; max cumulative 200 mcg. Not ≥32 weeks pregnant / active labor'),
    m('Ketamine (in 100 mL NS)','IV/IO','0.1-0.5 mg/kg','Over 10 min; reassess at 5 min (or 25 mg). Max total 100 mg'),
    m('Hydromorphone (Dilaudid)','IV/IO','0.5-1 mg','May repeat x1 in 30 min; max total 2 mg. Not in Formulary')],
 p:[m('Fentanyl IV/IO','IV/IO','1 mcg/kg|max 50 mcg','Over 2 min. May repeat 1x in 5 min; max total 100 mcg. Not <6 months'),
    m('Fentanyl IN/IM','IN/IM','1.5 mcg/kg|max 50 mcg','Same limits as above'),
    m('Ketamine (≥3 y)','IV/IO/IN/IM','0.5-1 mg/kg','May repeat 1x in 5 min'),
    m('Hydromorphone (Dilaudid)','IV/IO','0.01-0.015 mg/kg','Over 2–3 min. Not <6 months or <10 kg. Not in Formulary')]},

airway_a:{
 a:[m('Ketamine (induction)','IV/IO','2 mg/kg','Slow over 1–2 min. May repeat x1'),
    m('Etomidate (alternate induction)','IV/IO','0.3 mg/kg','Not in Formulary'),
    m('Fentanyl (head injury/GCS ≤9)','IV/IO','100 mcg','Paralysis pre-treatment'),
    m('Rocuronium','IV/IO','1 mg/kg','May repeat x1'),
    m('Ketamine (post-intubation sedation)','IV/IO','2 mg/kg','Mandatory sedation; may repeat x1'),
    m('Midazolam (Versed)','IV/IO','5 mg','Post-intubation sedation; may repeat x1. Also 5 mg IVP as induction alternative'),
    m('Ketamine infusion','IV','0.1-4 mg/kg/hr','Post-intubation sedation'),
    T('Ketamine drip (HEMS)','IV','0.5-1 mg/kg/hr','LIMIT PENDING MEDICAL DIRECTOR. This range is from the older formulary. The airway protocol (p. 97) says 0.1-4'),
    T('Versed drip (HEMS)','IV','0.05-0.1 mg/kg/hr','LIMIT PENDING MEDICAL DIRECTOR. This range is from the older formulary. The newer one lists Versed as bolus doses only'),
    T('Fentanyl drip (HEMS)','IV','1-2 mcg/kg/hr','LIMIT PENDING MEDICAL DIRECTOR. This range is from the older formulary. The newer one lists fentanyl as bolus doses only'),
    T('Rocuronium drip (HEMS)','IV','5-12 mcg/kg/min','LIMIT PENDING MEDICAL DIRECTOR. The older formulary says 5-12. The newer one (p. 177) says 4-16. Never without sedation')],
 p:[]},
airway_p:{
 a:[],
 p:[m('Ketamine (induction)','IV/IO','1.5 mg/kg','Slow over 1–2 min. May repeat x1'),
    m('Fentanyl (pre-treatment)','IV/IO','1 mcg/kg','Head injury/GCS ≤9'),
    m('Atropine (pre-treat)','IV/IO','0.02 mg/kg','Pre-treat'),
    m('Rocuronium','IV/IO','1 mg/kg','May repeat x1'),
    m('Ketamine (post-intubation)','IV/IO','1.5 mg/kg','Mandatory sedation; may repeat x1'),
    m('Midazolam (Versed)','IV/IO','0.1 mg/kg','Post-intubation sedation / alternate. May repeat x1'),
    m('Ketamine infusion','IV','0.1-2 mg/kg/hr','Post-intubation sedation'),
    T('Ketamine drip (HEMS)','IV','0.5-1 mg/kg/hr','LIMIT PENDING MEDICAL DIRECTOR. This range is from the older formulary. The pediatric airway protocol (p. 98) says 0.1-2'),
    T('Versed drip (HEMS)','IV','0.05-0.1 mg/kg/hr','LIMIT PENDING MEDICAL DIRECTOR. This range is from the older formulary. The newer one lists Versed as bolus doses only'),
    T('Fentanyl drip (HEMS)','IV','1-2 mcg/kg/hr','LIMIT PENDING MEDICAL DIRECTOR. This range is from the older formulary. The newer one lists fentanyl as bolus doses only'),
    T('Rocuronium drip (HEMS)','IV','5-12 mcg/kg/min','LIMIT PENDING MEDICAL DIRECTOR. The older formulary says 5-12. The newer one (p. 177) says 4-16. Never without sedation')]},

// ---------- ENVIRONMENTAL ----------
heat:{
 a:[NS('20 mL/kg','May repeat 2x prn. Heat cramps/exhaustion/stroke')],
 p:[NS('20 mL/kg','May repeat 2x prn for age-appropriate hypotension')]},
drown:{
 a:[NS('20 mL/kg','Hypotensive, clear lungs. May repeat 1x prn'),
    m('Norepinephrine infusion','IV/IO','5-30 mcg/min','Hypotensive with pulmonary edema. Titrate to SBP 90')],
 p:[NS('20 mL/kg','May repeat 2x prn for age-appropriate hypotension'),
    m('Epinephrine infusion','IV/IO','0.1-1 mcg/kg/min','Hypotensive with pulmonary edema. Titrate to effect')]},
cyanide:{
 a:[m('Cyanokit (hydroxocobalamin)','IV/IO','5 g','ADULT = fixed 5 g (whole vial, 200 mL NS, 25 mg/mL) — not weight-based in V42. Over 10–15 min (~5 gtts/sec). May repeat x1. Dedicated line'),
    ],
 p:[m('Cyanokit (hydroxocobalamin)','IV/IO','70 mg/kg|max 5 g','Weight-based. mL = after reconstituting the 5 g vial with 200 mL NS (25 mg/mL — volume derived from adult prep). May repeat x1. Dedicated line. Max 5 g',{conc:25})]},

// ---------- TRAUMA ----------
burns:{
 a:[m('Normal Saline — burn fluid rate (≥14 years)','IV','500 mL/hr','>15% TBSA 2nd degree or >5% 3rd degree (Trauma Alert). Rate is by AGE, not weight'),
    m('Fentanyl (burn pain — no IM)','IV/IO/IN','1-3 mcg/kg','Pain Management protocol. May repeat q5 min; max cumulative 200 mcg. DO NOT use IM route in burns. Formulary lists burns as an indication'),
    m('Ketamine (in 100 mL NS) — if fentanyl ineffective','IV/IO','0.1-0.5 mg/kg','Pain Management protocol: over 10 min, max total 100 mg'),
    m('Cyanokit (hydroxocobalamin)','IV/IO','5 g','Consider cyanide exposure (enclosed-space fire, AMS + hypotension). Over 10–15 min, dedicated line. See Cyanide Exposure'),
    m('Oxygen — CO / smoke inhalation','NRB','15 LPM','Regardless of SpO2 (Carbon Monoxide Exposure). Consider advanced airway for hoarse voice, singed nasal hairs, carbonaceous sputum, stridor or facial burns')],
 p:[m('Normal Saline — burn fluid rate (≤5 years)','IV','125 mL/hr','>15% TBSA 2nd degree or >5% 3rd degree. Age-based, not weight-based'),
    m('Normal Saline — burn fluid rate (6–13 years)','IV','250 mL/hr','Age-based, not weight-based'),
    m('Normal Saline — burn fluid rate (≥14 years)','IV','500 mL/hr','Age-based, not weight-based'),
    m('Fentanyl (burn pain — no IM)','IV/IO','1 mcg/kg|max 50 mcg','Pain Management (pediatric): over 2 min; IN 1.5 mcg/kg; max total 100 mcg. Not <6 months. DO NOT use IM route in burns'),
    m('Ketamine (≥3 years)','IV/IO/IN','0.5-1 mg/kg','Pain Management (pediatric). May repeat 1x in 5 min'),
    m('Cyanokit (hydroxocobalamin)','IV/IO','70 mg/kg|max 5 g','Weight-based; mL from 5 g vial in 200 mL NS (25 mg/mL). Consider cyanide exposure. Dedicated line. Max 5 g',{conc:25}),
    m('Oxygen — CO / smoke inhalation','NRB','15 LPM','Regardless of SpO2 (Carbon Monoxide Exposure)')]},
head:{
 a:[NS('20 mL/kg','All head injuries: only enough to maintain SBP 110–120. May repeat 1x prn'),
    m('3% Hypertonic Saline — HERNIATION','IV','250 mL','ICP/herniation signs. May repeat x1. Not in hyper/hyponatremia'),
    m('Tranexamic Acid (TXA) — TBI with GCS < 13','IV/IO','2 g','Over 10 min, within 3 hours of injury (TXA protocol p.121; ≥12 years)')],
 p:[NS('20 mL/kg','All head injuries: only enough to maintain age-appropriate SBP. May repeat 2x prn'),
    m('3% Hypertonic Saline — HERNIATION','IV','3-5 mL/kg','Formulary pediatric dose (protocol lists the adult 250 mL bolus)',{src:'F'}),
    m('Tranexamic Acid (TXA) — TBI with GCS < 13','IV/IO','2 g','≥12 years only (TXA protocol p.121)')]},
openfx:{
 a:[m('Cefazolin (Ancef)','IV/IO','2 g in 50 mL NS','Over 10 min via 10 gtt set. Not cephalosporin allergy. Not in Formulary'),
    m('Ceftriaxone (Rocephin) — alternative','IV/IO','2 g in 50 mL NS','Over 10 min via 10 gtt set. Not in Formulary')],
 p:[m('Antibiotics','—','Only if patient is ≥15 years old','Use adult dosing; not for younger children')]},
hemshock:{
 a:[NS('20 mL/kg','Only enough to maintain peripheral pulses / SBP 80. May repeat 1x prn'),
    m('Tranexamic Acid (TXA)','IV/IO','2 g in 100 mL NS','Over 10 min. Patients >12 years. Within 3 hours of injury'),
    T('Whole Blood (O+ low titer)','IV','1 unit','Formulary Trauma Star: reassess, repeat per protocol. Consider calling Trauma Star')],
 p:[NS('20 mL/kg','Children (infant/neonate 10 mL/kg). May repeat 2x prn for age-appropriate hypotension'),
    m('Tranexamic Acid (TXA) — ≥12 y','IV/IO','2 g in 100 mL NS','Protocol: ≥12 years, over 10 min. (Formulary lists 15 mg/kg, max 1 g — see Formulary note)'),
    T('Whole Blood (pediatric) — rapid bolus','IV','10 mL/kg','RAPID BOLUS. 10 mL/kg added at the app owner’s direction — NOT stated in V42 or the Formulary (they say weight-based per HEMS policy / Handtevy). Verify against HEMS policy',{custom:1})]},
wb:{
 a:[T('Whole Blood (O+ low titer)','IV','1 unit','Reassess, repeat per protocol. If carried')],
 p:[T('Whole Blood (pediatric) — rapid bolus','IV','10 mL/kg','RAPID BOLUS. 10 mL/kg added at the app owner’s direction — NOT stated in V42 or the Formulary (weight-based per HEMS policy). Verify against HEMS policy',{custom:1})]},
txa:{
 a:[m('Tranexamic Acid (TXA)','IV/IO','2 g','Infusion over 10 min (≥12 years). Within 3 hours. May run concurrently with whole blood')],
 p:[m('Tranexamic Acid (TXA) — ≥12 y','IV/IO','2 g','Protocol: 12 years and above. (Formulary lists peds 15 mg/kg, max 1 g)'),
    F('Tranexamic Acid — Formulary pediatric','IV','15 mg/kg|max 1 g','Formulary page 141 — differs from protocol page 121')]},
neuro:{
 a:[NS('20 mL/kg','May repeat 2x prn'),
    m('Norepinephrine infusion','IV','5-30 mcg/min','If remains hypotensive. Not for blood-loss hypotension'),
    T('Norepinephrine (Levophed)','IV','2-50 mcg/min','LIMIT PENDING MEDICAL DIRECTOR. Formulary p. 174. Shock pages stop at 30: above 30 mcg/min, call medical control')],
 p:[NS('20 mL/kg','May repeat 2x prn for age-appropriate hypotension'),
    m('Epinephrine infusion','IV/IO','0.1-1 mcg/kg/min','If remains hypotensive. Titrate to effect')]},
pregtrauma:{
 a:[NS('20 mL/kg','If hypotensive: only enough to maintain pulses / SBP 100. May repeat 1x prn'),
    m('Tranexamic Acid (TXA)','IV/IO','2 g','If hypotensive: TXA per protocol; consider whole blood'),
    T('Whole Blood (O+ low titer)','IV','1 unit','Consider if available')],
 p:[]},

// ---------- OBSTETRICAL ----------
ob12:{a:[NS('20 mL/kg','If hypotensive. May repeat 1x prn')],p:[]},
ob3:{a:[NS('20 mL/kg','If SBP <100. May repeat as needed')],p:[]},
preterm:{a:[NS('20 mL/kg','DRAFT: only if hypotensive or dehydrated. Titrate; reassess lung sounds & BP'),
  T('Terbutaline (tocolysis) — DRAFT','SQ ONLY — NOT IV','0.25 mg SQ (subcutaneous)','DRAFT / NOT IN V42 for pre-term labor. Formulary (p.143) lists terbutaline for severe asthma only. Medical control order required; repeat interval per medical control. Hold if maternal HR >120, chest pain/arrhythmia, hypertension, bleeding, fever',{draft:true})],p:[]},
preecl:{
 a:[m('Magnesium Sulfate — severe pre-eclampsia','IV','2 g','Infusion over 10 min (not in active labor). Contraindicated: 2nd/3rd degree block'),
    m('Magnesium Sulfate — eclampsia','IV/IO','4 g in 50 mL NS','Over 10 min'),
    m('Magnesium Sulfate — no IV access','IM','4 g','Divided in two separate sites'),
    m('Labetalol','IV slow','10 mg','If SBP >160: slow IVP over 2 min. Not in Formulary'),
    m('Benzodiazepine (Midazolam)','IV/IO/IN/IM','5 mg','If actively seizing (protocol says "benzodiazepine")',{src:'F'})],
 p:[]},
pph:{
 a:[m('Oxytocin (Pitocin)','IM','10 units','If available. Avoid if twins and only one delivered. Not in Formulary'),
    m('Tranexamic Acid (TXA)','IV/IO','2 g','Per protocol'),
    NS('20 mL/kg','Treat per Hypovolemic Shock protocol')],
 p:[]},
inversion:{
 a:[m('Oxytocin (Pitocin)','IM','10 units','If available. Not in Formulary'),
    m('Tranexamic Acid (TXA)','IV/IO','2 g','Per protocol')],
 p:[]},
neonate:{
 a:[],
 p:[F(EPI10+' (neonatal resuscitation)','IV/UVC','0.01 mg/kg (0.1 mL/kg)','Formulary dose; page 134 algorithm lists "IV epinephrine" without a dose',{conc:0.1})]},
};

// Treatment-trigger banners (wording from the V42 protocol pages). big = large trigger line; sub = short detail; rule = rule-out list
const TRIGGERS={
 airway_a:{big:'FAILED AIRWAY → CRIC',sub:'Under 12 yrs: <b>NEEDLE</b> cric · 12 yrs and over: <b>SURGICAL</b> cric',rule:'Sequence: reattempt ETT ×1 → i-gel → BVM → cric. Age rule is app-owner direction, not in V42 (Medical Director to confirm).'},
 airway_p:{big:'FAILED AIRWAY → CRIC',sub:'Under 12 yrs: <b>NEEDLE</b> cric · 12 yrs and over: <b>SURGICAL</b> cric',rule:'Sequence: reattempt ETT ×1 → i-gel → BVM → cric. Age rule is app-owner direction, not in V42 (Medical Director to confirm).'},
 htn:{big:'TREAT if BP &gt; 220 / ≥ 120',sub:'SBP &gt; 220 and/or DBP ≥ 120 with hypertensive-crisis signs &amp; symptoms',rule:'Rule out other causes first: chest pain/ACS · pulmonary edema (CHF) · pregnancy &gt; 20 wks or ≤ 6 wks postpartum · stroke signs'},
 betab:{big:'TREAT if CONFIRMED OD + UNSTABLE',sub:'Adult unstable = hypotension (bradycardia is HR &lt; 60). Peds unstable = AMS + poor perfusion. V42 gives no HR cut-off by itself — a slow HR alone with a stable patient: monitor &amp; transport.',rule:'Then: Glucagon · NS 20 mL/kg for isolated hypotension · 12-lead · follow Bradycardia protocol (atropine → pacing → norepinephrine)'},
 head:{big:'HERNIATION SIGNS',sub:'• GCS drop of 2 or more points<br>• Sluggish or non-reactive pupil<br>• Paralysis or weakness on one side<br>• Cushing’s triad: widening pulse pressure · irregular respirations · bradycardia',rule:'Treat: 30° head up · EtCO2 30–35 · SpO2 &gt; 90% · 3% saline 250 mL (may repeat x1)'},
 stroke:{big:'TREAT if BP &gt; 220 / &gt; 120',sub:'SBP &gt; 220 or DBP &gt; 120 AND possible stroke signs. Target &lt; 185/105',rule:''},
 preecl:{big:'TREAT if SBP &gt; 160',sub:'Severe pre-eclampsia: SBP &gt; 160 or DBP &gt; 110 with AMS, visual changes, headache or edema',rule:''}
};
