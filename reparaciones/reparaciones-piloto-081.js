(()=>{'use strict';
const C=window.RepairPilot;
const Q=window.QuickQuote;
let state=C.empty();
let mode='';
const $=id=>document.getElementById(id);const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const choices=(name,values,current,label=value=>value)=>`<div class="choices">${values.map(v=>`<label class="choice"><input type="radio" name="${name}" value="${esc(v)}" ${current===v?'checked':''} >${esc(label(v))}</label>`).join('')}</div>`;
const select=(id,label,vals,value,help='')=>`<div class="field"><label for="${id}">${label}</label><select id="${id}" name="${id}" required><option value="">Elegí una respuesta</option>${vals.map(v=>`<option ${value===v?'selected':''}>${esc(v)}</option>`).join('')}</select>${help?`<small>${help}</small>`:''}</div>`;
const disclaimer=()=>`<p class="disclaimer">${C.disclaimer}</p>`;
// Orden comercial del selector. Los modelos y sus compatibilidades quedan en RepairPilot.
const iphoneFamilies = ['6', '7', '8', 'SE', 'X', 'XR / XS', '11', '12', '13', '14', '15', '16', '17'];
const iphoneVariants = [
 '', 'Plus', 'S', 'S Plus', 'mini', 'AIR', 'Pro', 'Pro Max', 'e'
];
function groupedIphoneOptions(){
 const familyNames={ '6S':'6', XR:'XR / XS', XS:'XR / XS' };
 const groups=new Map(iphoneFamilies.map(family=>[family,[]]));
 for(const model of C.models){
   const family=familyNames[model.generation]||model.generation;
   if(!groups.has(family))groups.set(family,[]);
   groups.get(family).push(model);
 }
 const variantRank=model=>{
   const variant=model.label.slice(('iPhone '+(model.generation==='6S'?'6':model.generation)).length).trim();
   const rank=iphoneVariants.indexOf(variant);
   return rank<0?iphoneVariants.length:rank;
 };
 return [...groups].filter(([,models])=>models.length).map(([family,models])=>{
   if(family!=='SE'&&family!=='XR / XS')models.sort((a,b)=>variantRank(a)-variantRank(b));
   if(family==='SE')models.sort((a,b)=>a.label.localeCompare(b.label,'es',{numeric:true}));
   if(family==='XR / XS')models.sort((a,b)=>Number(a.generation==='XS')-Number(b.generation==='XS')||variantRank(a)-variantRank(b));
   const options=models.map(({label})=>`<option ${state.model===label?'selected':''}>${esc(label)}</option>`).join('');
   return `<optgroup label="Familia ${esc(family)}">${options}</optgroup>`;
 }).join('');
}
function modelSelector(){
 if(state.device==='iPad'){
   const option=value=>`<option ${state.model===value?'selected':''}>${esc(value)}</option>`;
   const groups=Object.entries(C.otherDevice.ipadGroups).map(([family,models])=>`<optgroup label="${esc(family)}">${models.map(option).join('')}</optgroup>`).join('');
   return `<h2 tabindex="-1">Seleccioná el modelo</h2><label for="modelSelect">Modelo de iPad</label><select id="modelSelect" name="model"><option value="">Elegí un modelo</option>${groups}${option(C.unknownModel)}</select>`;
 }
 if(C.otherDevice.isConsultation(state)){
   const help=state.device==='MacBook'?'Elegí la familia si la conocés. El asesor puede identificar el modelo exacto.':'Elegí el modelo si lo conocés.';
   return '<h2 tabindex="-1">Seleccioná el modelo</h2>'+select('modelSelect','Modelo de '+state.device,[...C.otherDevice.models[state.device],C.unknownModel],state.model,help);
 }
 return '<h2 tabindex="-1">Seleccioná el modelo</h2><p class="hint">Elegí el modelo para ver las consultas disponibles. El taller confirma la compatibilidad de cada reparación.</p><label for="modelSelect">Modelo de iPhone</label><select id="modelSelect" name="model"><option value="">Elegí un modelo</option>'+groupedIphoneOptions()+`<option ${state.model===C.unknownModel?'selected':''}>${C.unknownModel}</option></select>`;}
function macIdentification(){
 const value=state.macModelCode||'';
 const invalid=Boolean(C.normalizeMacCode(value)&&!C.validMacCode(value));
 return `<h2 tabindex="-1">¿Sabés cuál es el modelo exacto de tu MacBook?</h2>
 <div class="field"><label for="macModelCode">Escribí el número de modelo (por ejemplo, A1425)</label>
 <input id="macModelCode" type="text" maxlength="16" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${esc(value)}" aria-invalid="${invalid}" aria-describedby="macModelHelp macModelError">
 <small id="macModelHelp">Opcional. Ingresá solo la A y cuatro números.</small>
 <small id="macModelError" role="status" ${invalid?'':'hidden'}>Usá el formato A1425 o dejá el campo vacío para continuar.</small></div>
 <details class="mac-model-guide"><summary>¿Dónde encuentro el modelo de mi MacBook?</summary>
 <figure><div class="mac-underside" role="img" aria-label="Base de una MacBook con el código A1425 resaltado cerca de la bisagra">
 <span class="mac-hinge" aria-hidden="true"></span><span class="mac-code-mark" aria-hidden="true">Modelo A1425</span></div>
 <figcaption>Vista inferior. Buscá el grabado con una A seguida de cuatro números, generalmente cerca de la bisagra. La ubicación puede variar.</figcaption></figure>
 <p>Si podés encenderla, el menú Apple → Acerca de esta Mac muestra el nombre del modelo y te ayuda a elegir la familia. Si no encontrás el código Axxxx, podés dejarlo en blanco.</p>
 <p>No hace falta compartir el número de serie ni contraseñas.</p></details>`;
}
function questionTemplate(q){const a=state.answers;if(q.type==='health')return `<div class="field"><label for="healthMode">${q.label}</label><div class="health"><select id="healthMode"><option value="">Elegí una respuesta</option><option value="known" ${a.healthMode==='known'?'selected':''}>Conozco el porcentaje</option><option value="unknown" ${a.healthMode==='unknown'?'selected':''}>No sé / No aparece</option></select><input id="health" type="number" min="0" max="100" step="1" aria-label="Capacidad máxima en porcentaje" placeholder="Ej.: 79" value="${esc(a.health||'')}" ${a.healthMode==='known'?'':'hidden'}></div><small>Capacidad máxima, no carga actual. No elige una modalidad.</small></div>`;
return `<fieldset class="question"><legend>${q.label}</legend><div class="answer-buttons">${q.values.map(v=>`<label><input type="radio" name="answer-${q.key}" value="${esc(v)}" ${a[q.key]===v?'checked':''}><span>${esc(v)}</span></label>`).join('')}</div></fieldset>`;}
function form(){const qs=C.questions(state);const notice=C.diagnosticNotice(state);return `<h2 tabindex="-1">${esc(C.problemLabel(state))}: contanos qué sucede</h2><p class="hint">Orientación, no diagnóstico definitivo. Respondé cada pregunta; podés indicar «No sé».</p>`+(notice?`<p class="notice">${esc(notice)}</p>`:'')+[...new Set(qs.map(q=>q.group))].map((group,i)=>`<section class="question-group"><div class="group-title"><span>${String(i+1).padStart(2,'0')}</span><h3>${group}</h3></div>${group==='Seguridad'?'<p class="hint">Ante hinchazón, pantalla levantada o daño relevante, no cargues ni manipules el equipo; solicitá revisión segura.</p>':''}<div class="group-fields">${qs.filter(q=>q.group===group).map(questionTemplate).join('')}</div></section>`).join('')+(state.problem==='Conector de carga'?'<p class="hint">Solo informá si ya probaste otro accesorio. No hagas pruebas de carga si hay humedad, daño o señales de riesgo.</p>':'');}
function result(){let c=C.classify(state);const noticeText=C.diagnosticNotice(state);let out=`<h2 tabindex="-1">${c.label}</h2><span class="status">DIAGNÓSTICO DE LABORATORIO PENDIENTE</span>`+(noticeText?`<p class="notice">${esc(noticeText)}</p>`: '');
 if(C.otherDevice.isConsultation(state)){
   const device=C.otherDevice;
   if(c.kind==='safety')out+=`<div class="alert" role="alert"><strong>Priorizá la seguridad del equipo.</strong><p>${esc(device.safetyNotice)}</p></div>`;
   return out+`<p>${esc(device.diagnosis)}</p><p>${esc(device.coordination)}</p>`;
 }
 if(c.kind==='safety')return out+`<div class="alert" role="alert"><strong>Detuvimos la cotización rutinaria.</strong><p>${C.safety}</p><p>${C.isConsultation(state)?esc(C.consultationMessage)+'. ':''}Priorizá el contacto con servicio técnico. No se asignó una reparación ni un precio.</p></div>`+disclaimer();
 const range=C.estimateRange(state);
 if(range)out+=`<p class="notice">${esc(range)}</p>`;
 const camera=C.cameraCode(state);
 if(camera){
   out+=`<p><strong>${camera}</strong> · ${C.cameraDiagnosis}</p>`;
   if(C.canEvaluateCameraGlass(state))out+='<p>Podés revisar el recorrido específico del vidrio exterior (VCI13).</p><button type="button" id="evaluateCameraGlass">Evaluar vidrio exterior</button>';
   if(state.problem==='Cámara frontal'&&['Sí','No sé'].includes(state.answers.faceId))out+='<p>Face ID requiere una evaluación independiente.</p>';
   return out+disclaimer();
 }
 if(C.isConsultation(state))return out+`<div class="notice">${esc(C.consultationMessage)}.</div>`+disclaimer();
 out+=`<p>${C.pending}.</p>`;
 if(c.kind==='additional')out+='<div class="notice">Las respuestas o intervenciones previas requieren diagnóstico adicional. La reparación sugerida no garantiza resolver todos los síntomas.</div>';
 const notice=C.advisorNotice(state);if(notice)out+=`<div class="notice">${esc(notice)}</div>`;
 const refs=C.references(state);
 if(c.kind==='review'&&state.problem==='Vidrio de cámara trasera')return out+'<div class="notice">El vidrio exterior y el módulo de cámara son piezas distintas. Si hay fallas de imagen o enfoque, el taller debe evaluar el origen. Consultá al asesor para coordinar la revisión.</div>'+disclaimer();
 if(c.kind==='review'&&state.problem==='Tapa trasera')return out+'<div class="notice">El laboratorio debe confirmar si el daño afecta solo el vidrio, la tapa completa, el chasis u otros componentes. Consultá al asesor para coordinar la revisión.</div>'+disclaimer();
 if(!c.compare)return out+'<div class="notice">Consultá al taller para confirmar el diagnóstico y la modalidad.</div>'+disclaimer();
 if(!refs.length){
   const options=window.RepairData.modalities().filter(x=>x.model===C.modelOf(state)?.id&&x.family===state.problem);
   return out+options.map(x=>`<p>${esc(x.label)}</p>`).join('')+`<div class="notice">${window.RepairData.advisorNotice}</div>`+disclaimer();
 }
 out+=`<h3>Compará las modalidades</h3><p class="hint">Estimaciones con tarifas verificadas en pesos argentinos. La diferencia es el procedimiento técnico. Elegí una para consultar al taller o continuá sin preferencia.</p><div class="comparisons">${refs.map(x=>`<article class="service"><span class="code">${x.code}</span><h3>${esc(x.label)}</h3><p>${esc(x.description)}</p><p class="hint">${esc(x.warning)}</p><div class="tariffs"><div class="price"><span>Tarjeta · total de lista</span><strong>${C.cardTotalLabel(x.list)}</strong></div><p class="hint">${esc(C.cardPaymentLabel(x.list))}${C.cardPayments(x.list).length>1?`<br><small>${C.financingNotice}</small>`:""}</p><div class="price"><span>Transferencia</span><strong>${C.money(x.transfer)}</strong></div><div class="price"><span>Efectivo pesos</span><strong>${C.money(x.cash)}</strong></div></div><label class="preference"><input type="radio" name="preference" value="${x.id}" ${state.preference===x.id?'checked':''}>Me interesa consultar ${x.code}</label></article>`).join('')}</div><label class="preference"><input type="radio" name="preference" value="none" ${state.preference==='none'?'checked':''}>Prefiero que el taller me recomiende la modalidad</label><p class="hint">No necesitás elegir una modalidad para continuar. Tu preferencia no confirma viabilidad, disponibilidad ni precio final.</p><div class="notice">No se garantiza ausencia de mensajes de piezas, reconocimiento de batería ni conservación de funciones específicas. La viabilidad de cada procedimiento debe confirmarse técnicamente.</div><p class="hint">Las cuotas corresponden al total de lista de cada modalidad. Transferencia y efectivo tienen tarifas separadas.</p>`;
 return out+disclaimer();}
function summaryText(){
 return mode==='quick'?Q.summary(state):C.summary(state);
}
function summaryControls(){return `<details open><summary>Vista previa del mensaje</summary><label class="hint" for="message">Resumen preparado</label><textarea id="message" class="summary" readonly>${esc(summaryText())}</textarea></details><div class="summary-actions"><button id="copy" type="button">Copiar resumen</button><button id="selectText" class="secondary" type="button">Seleccionar texto</button> <a id="whatsappSummary" href="${technicalWhatsapp}" target="_blank" rel="noopener noreferrer">Abrir WhatsApp Servicio Técnico</a></div><p class="hint">Copiar solo guarda este texto en tu portapapeles. No se abre WhatsApp.</p>`;}
function modeSelector(){
 return '<h2 tabindex="-1">¿Cómo querés empezar?</h2><div class="choices modes">'+
  '<button id="modeQuick" class="secondary" type="button"><strong>Cotización rápida</strong><span>Conocé cuánto puede costar reparar tu iPhone, sin completar un diagnóstico previo.</span></button>'+
  '<button id="modeTechnical" class="secondary" type="button"><strong>Consulta técnica</strong><span>Contanos qué le pasa a tu equipo y recibí orientación de nuestro Servicio Técnico.</span></button></div>';
}
function quickResult(){
 const estimate=Q.quote(state);
 let out=`<h2 tabindex="-1">${esc(Q.repairs[state.problem])} · ${esc(state.model)}</h2>`;
 if(estimate.kind==='unavailable'){
   out+='<p class="notice">No hay una tarifa autorizada vigente para esta selección. Consultá el precio actualizado con nuestro asesor.</p>';
 }else{
   const {minimum,maximum,validity}=estimate;
   if(estimate.kind==='range'){
     out+=`<div class="comparisons"><article class="service"><h3>Desde ${esc(C.money(minimum.cash))}</h3><p>${esc(Q.describe(minimum))}</p></article>
     <article class="service"><h3>Hasta ${esc(C.cardTotalLabel(maximum.list))}</h3><p>${esc(Q.describe(maximum))}</p></article></div>`;
   }else{
     out+=`<p class="notice">Referencia de una única modalidad autorizada. No constituye un rango completo.</p>
     <p>${esc(Q.describe(minimum))} · Referencias de ${esc(C.money(minimum.cash))} y ${esc(C.cardTotalLabel(maximum.list))}.</p>`;
   }
   out+=`<h3>Medios de pago disponibles</h3><p>${Q.paymentMethods.join(' · ')}</p><p class="hint">${esc(Q.paymentNotice)}</p>
   <p class="hint">${esc(Q.validityLabel(validity))}</p>`;
 }
 if(estimate.kind!=='unavailable')out+=`<div class="notice"><p>${esc(Q.disclaimer)}</p><p>${esc(Q.availability)}</p></div>`;
 out+=`<p>${esc(Q.conditions[state.problem])}</p>`;
 if(state.problem==='Pantalla')out+=`<p class="notice">${esc(Q.remanufacture)}</p>`;
 return out+`<button id="switchTechnical" type="button" class="secondary">Continuar con una consulta técnica</button>`+summaryControls();
}
function renderQuick(){
 const content={
   1:()=>'<h2 tabindex="-1">Cotización rápida · Elegí el dispositivo</h2>'+choices('device',['iPhone'],state.device),
   2:modelSelector,
   3:()=>'<h2 tabindex="-1">¿Qué reparación querés consultar?</h2>'+choices('quickRepair',Object.keys(Q.repairs),state.problem,problem=>Q.repairs[problem]),
   4:quickResult
 };
 $('screen').innerHTML=content[state.step]();
}
function render(focus=true){
 $('feedback').textContent='';
 $('progress').hidden=!mode;
 if(!mode){
   $('progressText').textContent='';
   $('screen').innerHTML=modeSelector();
   $('back').hidden=true;
   $('next').hidden=true;
   if(focus)$('screen').querySelector('h2')?.focus();
   return;
 }
 if(mode==='quick'){
   $('progress').max=4;
   $('progress').value=state.step;
   $('progressText').textContent=`Paso ${state.step} de 4`;
   renderQuick();
   $('back').hidden=false;
   $('next').hidden=state.step===4;
   $('next').textContent='Continuar';
   updateButton();
   if(focus)$('screen').querySelector('h2')?.focus();
   return;
 }
 const isMac=state.device==='MacBook';
 const step=state.step===C.macIdentificationStep?3:state.step+(isMac&&state.step>=3?1:0);
 $('progress').max=isMac?7:6;
 $('progress').value=step;
 $('progressText').textContent=`Paso ${step} de ${$('progress').max}`;
 const content={1:()=>'<h2 tabindex="-1">¿Qué equipo necesitás revisar?</h2>'+choices('device',C.devices,state.device),2:modelSelector,[C.macIdentificationStep]:macIdentification,3:()=>'<h2 tabindex="-1">¿Cuál es el problema principal?</h2><p class="hint">La orientación no reemplaza una inspección del equipo.</p>'+choices('problem',C.families(state),state.problem,problem=>C.problemLabel({...state,problem})),4:form,5:result,6:()=>`<h2 tabindex="-1">Revisá tu consulta</h2><p class="hint">Copiá el resumen o abrilo en WhatsApp. Las observaciones quedan en este formulario y no se incluyen en el mensaje.</p>${C.otherDevice.isConsultation(state)?'':`<div class="field"><label for="notes">Observaciones (opcional)</label><textarea id="notes" maxlength="500" placeholder="No ingreses datos personales, contraseñas ni códigos.">${esc(state.notes)}</textarea></div>`}${summaryControls()}`};
 $('screen').innerHTML=content[state.step]();$('back').hidden=false;$('next').hidden=state.step===6;$('next').textContent=state.step===5?'Preparar resumen':'Continuar';updateButton();if(focus)$('screen').querySelector('h2')?.focus();
}
const technicalWhatsapp='https://wa.me/'+window.RepairData.config.technicalWhatsapp;
function canNext(){
 if(mode!=='quick')return C.canNext(state);
 if(state.step===1)return state.device==='iPhone';
 if(state.step===2)return Boolean(C.modelOf(state));
 return state.step===3&&Object.hasOwn(Q.repairs,state.problem);
}
function updateButton(){$('next').disabled=!canNext();}
$('screen').addEventListener('change',e=>{const t=e.target;
 if(t.name==='device'){C.changeDevice(state,t.value);}
 else if(t.name==='model'||t.name==='modelSelect'){C.changeModel(state,t.value);}
 else if(t.name==='quickRepair'){state.problem=t.value;state.preference='';}
 else if(t.name==='problem'){C.changeProblem(state,t.value);}
 else if(t.name==='preference')state.preference=t.value;
 else if(t.name.startsWith('answer-')){state.answers[t.name.slice(7)]=t.value;state.preference='';if(C.risk(state)){state.step=5;render();return;}}
 else if(t.id==='healthMode'){state.answers.healthMode=t.value;state.preference='';$('health').hidden=t.value!=='known';if(t.value!=='known'){state.answers.health='';$('health').value='';}}
 updateButton();});
$('screen').addEventListener('input',e=>{if(e.target.id==='macModelCode'){
 state.macModelCode=e.target.value;
 const invalid=Boolean(C.normalizeMacCode(state.macModelCode)&&!C.validMacCode(state.macModelCode));
 e.target.setAttribute('aria-invalid',String(invalid));
 $('macModelError').hidden=!invalid;
 updateButton();
}if(e.target.id==='health'){state.answers.health=e.target.value;state.preference='';e.target.setAttribute('aria-invalid',String(state.answers.healthMode==='known'&&!C.healthValid(state.answers)));updateButton();}if(e.target.id==='notes'){state.notes=e.target.value.slice(0,500);}});
$('screen').addEventListener('click',async e=>{
 const modeButton=e.target.closest?.('#modeQuick, #modeTechnical')?.id || e.target.id;
 if(modeButton==='modeQuick'||modeButton==='modeTechnical'){
   mode=modeButton==='modeQuick'?'quick':'technical';
   state=C.empty();
   render();
   return;
 }
 if(e.target.id==='switchTechnical'){
   const model=state.model;
   mode='technical';
   state={...C.empty(),device:'iPhone',model,step:3};
   render();
   return;
 }
 if(e.target.id==='evaluateCameraGlass'&&C.canEvaluateCameraGlass(state)){C.changeProblem(state,'Vidrio de cámara trasera');state.step=4;render();return;}if(e.target.id==='whatsappSummary'){
 const summary=summaryText();
 $('message').value=summary;
 e.target.href=technicalWhatsapp+'?text='+encodeURIComponent(summary);
 setTimeout(()=>e.target.href=technicalWhatsapp,0);
 return;
}if(e.target.id==='copy'){const summary=summaryText();$('message').value=summary;try{await navigator.clipboard.writeText(summary);$('feedback').textContent='Resumen copiado. No se envió ningún mensaje.';}catch{$('message').focus();$('message').select();$('feedback').textContent='El navegador no permitió copiar. El texto quedó seleccionado para copiar manualmente.';}}if(e.target.id==='selectText'){$('message').value=summaryText();$('message').focus();$('message').select();$('feedback').textContent='Texto seleccionado. Podés copiarlo manualmente.';}});
$('next').addEventListener('click',()=>{
 if(!canNext())return;
 if(state.step===2&&state.device==='MacBook')state.step=C.macIdentificationStep;
 else if(state.step===C.macIdentificationStep){
   state.macModelCode=C.normalizeMacCode(state.macModelCode);
   state.step=3;
 }else state.step++;
 render();
});
$('back').addEventListener('click',()=>{
 if(state.step===1){mode='';state=C.empty();render();return;}
 if(state.step===3&&state.device==='MacBook')state.step=C.macIdentificationStep;
 else if(state.step===C.macIdentificationStep)state.step=2;
 else state.step--;
 render();
});$('restart').addEventListener('click',()=>{mode='';state=C.empty();render();});render(false);
$('technicalWhatsapp').href = technicalWhatsapp;
const refreshTariffs = () => {
  if (mode==='quick'?state.step===4:state.step===5||state.step===6) render(false);
};
const tariffRefreshInterval=45000;
let expiryTimer;
let refreshTimer;
async function reloadTariffs({invalidateView=true}={}){
  const pending=window.RepairData.load();
  if(invalidateView)refreshTariffs();
  await pending;
  refreshTariffs();
  clearTimeout(expiryTimer);
  const expiresAt=window.RepairData.expiresAt();
  if(expiresAt>Date.now())expiryTimer=setTimeout(refreshTariffs,expiresAt-Date.now());
  clearTimeout(refreshTimer);
  if(!document.hidden)refreshTimer=setTimeout(()=>reloadTariffs({invalidateView:false}),tariffRefreshInterval);
}
reloadTariffs();
window.addEventListener('pageshow', event => {
  if(event.persisted)reloadTariffs();
});
window.addEventListener('storage', event => {
  if(event.key===window.RepairData.controlKey&&!document.hidden)reloadTariffs();
});
document.addEventListener('visibilitychange', () => {
  if(document.hidden)clearTimeout(refreshTimer);
  else reloadTariffs();
});
})();
