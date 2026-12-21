(function(root){'use strict';
const C=typeof module!=='undefined'&&module.exports?require('./reparaciones-core.js'):root.RepairPilot;
const D=typeof module!=='undefined'&&module.exports?require('./tarifas-locales-081.js'):root.RepairData;
const E=typeof module!=='undefined'&&module.exports?require('./consultas-dispositivos.js'):root.DeviceConsultations;
const devices=['iPhone',...E.devices];
const yn=['Sí','No','No sé'];
const q=(key,label,group,values=yn)=>({key,label,group,values});
const security=q('swelling','¿Hay batería hinchada o pantalla levantada?','Seguridad');
const cameraOpen=q('cameraOpen','¿La cámara abre?','Estado de la cámara');
const cameraImage=q('cameraImage','¿La imagen aparece correctamente?','Estado de la cámara');
const cameraFall=q('fall','¿El problema comenzó después de una caída?','Antecedentes');
const cameraMoisture=q('cameraMoisture','¿Hubo contacto con líquido o señales de humedad?','Seguridad');
const cameraDamage=q('cameraDamage','¿Hay daños en otras partes del equipo?','Estado de la cámara');
const cameraPhoto=q('cameraPhoto','¿Podés sacar fotos correctamente?','Estado de la cámara');
const cameraVideo=q('cameraVideo','¿Podés grabar video correctamente?','Estado de la cámara');
const cameraCodes={'Cámara frontal':'CFI13','Cámara trasera':'CI13'};
const consultationMessage='Tu equipo requiere una evaluación de nuestro Servicio Técnico para identificar la reparación y confirmar el presupuesto';
const cameraDiagnosis='Requiere diagnóstico previo de laboratorio sin precio.';
const consultationMoisture=q('moisture','¿Hubo contacto con líquidos o un aviso de humedad?','Seguridad');
const consultationFall=q('consultationFall','¿Empezó después de una caída o un golpe?','Antecedentes');
const consultationPrevious=q('consultationPrevious','¿El equipo fue reparado anteriormente?','Antecedentes');
const consultationIntermittent=q('consultationIntermittent','¿La falla aparece solo a veces?','Síntomas');
const liquidProblem='Humedad o contacto con líquidos';
const restoreProblem='Restauración o recuperación';
const batterySymptoms='Problemas de duración o estado de la batería';
const forgottenAccess='Olvidé mi contraseña o código de desbloqueo';
const technicalFamilies=new Set(['Posible falla de placa','Consulta por microsoldadura']);
const customerLabels={
 'Conector de carga':'Pin de carga',
 'Audio y micrófonos':'Parlantes y micrófonos',
 'Botones físicos':'Botón de volumen o encendido (Power)',
 [restoreProblem]:'Restauración o actualización del sistema'
};
function problemLabel(s){return s.device==='iPhone'?(customerLabels[s.problem]||s.problem):s.problem;}
const unclearProblem='Fallas múltiples o no sé qué le pasa a mi iPhone';
const liquidNotice='No conectes el iPhone a un cargador ni intentes encenderlo para comprobar si funciona.';
const dataNotice='Algunos procedimientos pueden borrar datos. El laboratorio evaluará las opciones de recuperación. Evitá incluir contraseñas, códigos de desbloqueo o datos personales.';
const visibleDamage=q('diagnosticDamage','¿Hay daños visibles en el equipo?','Antecedentes');
const powerIssue=q('diagnosticPower','¿El equipo dejó de encender? Respondé según lo que ya observaste.','Síntomas');
const restartIssue=q('diagnosticRestarts','¿Se reinicia inesperadamente?','Síntomas');
const healthQuestion={key:'health',label:'¿Qué capacidad máxima informa el equipo?',group:'Estado del equipo',type:'health'};
const batteryDuration=q('duration','¿La batería dura poco?','Estado del equipo');
const batteryShutdown=q('shutdown','¿Se apaga inesperadamente?','Estado del equipo');
const diagnosticQuestions={
 [batterySymptoms]:[security,consultationMoisture,healthQuestion,batteryDuration,batteryShutdown,q('maintenance','¿Aparece un mensaje de mantenimiento de batería?','Estado del equipo'),q('batteryOther','¿Observás otra anomalía en la batería?','Estado del equipo')],
 [forgottenAccess]:[security,consultationMoisture,q('accessType','¿Con qué tipo de acceso necesitás ayuda?','Consulta',['Código de desbloqueo del equipo','Acceso a mi cuenta de Apple','Otro o no sé']),q('accessOwner','¿El equipo es tuyo o contás con autorización de su titular?','Consulta'),q('accessData','¿Te preocupa perder información del equipo?','Consulta')],
 'Posible falla de placa':[security,consultationMoisture,powerIssue,restartIssue,q('signal','¿Falla la señal móvil o la conexión?','Síntomas'),q('mainFunctions','¿Fallan funciones principales del equipo?','Síntomas'),visibleDamage,consultationFall,consultationPrevious],
 'Consulta por microsoldadura':[security,consultationMoisture,powerIssue,q('microSymptoms','¿Qué síntoma predomina?','Síntomas',['No enciende','Falla la carga o la conexión','Fallan varias funciones','Otro o no sé']),visibleDamage,consultationFall,consultationPrevious],
 [liquidProblem]:[security,q('liquidDanger','¿Notaste calentamiento anormal, olor, humo o daño visible en la batería?','Seguridad'),q('liquidContact','¿Estuvo en contacto con agua u otro líquido?','Antecedentes'),q('liquidWhen','¿Hace cuánto ocurrió?','Antecedentes',['Hoy','Ayer','Hace más de un día','No sé']),q('liquidOn','¿El equipo continúa encendido según lo que ya observaste?','Síntomas'),visibleDamage,q('liquidCharged','¿Se intentó cargar después del contacto?','Antecedentes')],
 [restoreProblem]:[security,consultationMoisture,q('systemIssue','¿Qué problema observaste?','Síntomas',['Queda en el logotipo','Error durante actualización','Se reinicia','Otro problema del sistema','No sé']),q('restoreGoal','¿Qué necesitás recuperar?','Síntomas',['Funcionamiento','Información','Funcionamiento e información','No sé']),q('dataRisk','¿Te preocupa perder información del equipo?','Antecedentes'),consultationPrevious],
 [unclearProblem]:[security,consultationMoisture,powerIssue,restartIssue,q('otherLoad','¿Falla la carga?','Síntomas'),q('otherDisplay','¿Falla la imagen o el táctil?','Síntomas'),q('otherFunction','¿Fallan otras funciones?','Síntomas'),visibleDamage,consultationFall,consultationPrevious]
};
const unknownModel='No sé qué modelo tengo';
const diagnosticFamilies=Object.keys(diagnosticQuestions).filter(problem=>!technicalFamilies.has(problem));
const questionnaires={
 ...diagnosticQuestions,
 'Batería':[security,healthQuestion,batteryDuration,batteryShutdown,q('charge','¿Tiene dificultades para cargar?','Estado del equipo'),q('previous','¿Fue reparado anteriormente?','Antecedentes'),q('charger','¿Qué cargador utiliza habitualmente?','Antecedentes',['Original','Certificado','Genérico','No sé'])],
 'Pantalla':[security,q('glass','¿Está roto el vidrio?','Estado de la pantalla'),q('image','¿Se ve correctamente la imagen?','Estado de la pantalla'),q('touch','¿Funciona el táctil?','Estado de la pantalla'),q('lines','¿Aparecen líneas o manchas?','Estado de la pantalla'),q('screenPrevious','¿Fue reemplazada anteriormente?','Antecedentes')],
 'Cámara frontal':[security,cameraMoisture,cameraOpen,cameraImage,cameraPhoto,cameraVideo,q('blackBlur','¿La imagen aparece negra o borrosa?','Estado de la cámara'),q('faceId','¿El equipo presenta también problemas con Face ID?','Estado de la cámara',['Sí','No','No sé','No tiene Face ID']),cameraDamage,cameraFall,q('cameraPrevious','¿La cámara o el equipo fueron reparados anteriormente?','Antecedentes')],
 'Cámara trasera':[security,cameraMoisture,cameraOpen,cameraImage,cameraPhoto,cameraVideo,q('cameraFocusIssue','¿Tiene problemas de enfoque?','Estado de la cámara'),q('cameraGlass','¿Está roto el vidrio exterior?','Estado de la cámara'),q('artifacts','¿Hay manchas, líneas o daños visibles?','Estado de la cámara'),cameraDamage,cameraFall],
 'Vidrio de cámara trasera':[security,q('outerGlass','¿Está roto el vidrio protector exterior?','Vidrio de cámara'),q('image','¿La cámara muestra imagen correctamente?','Vidrio de cámara'),q('focus','¿Enfoca correctamente?','Vidrio de cámara'),q('spots','¿Observás manchas o zonas borrosas?','Vidrio de cámara'),q('visibleDamage','¿Hay otros daños visibles?','Vidrio de cámara'),q('fall','¿El equipo sufrió una caída?','Antecedentes')],
 'Tapa trasera':[security,q('deformation','¿La estructura está deformada?','Seguridad'),q('backGlass','¿Está roto el vidrio trasero?','Estado de la tapa'),q('loose','¿Hay partes desprendidas?','Estado de la tapa'),q('fall','¿El equipo sufrió una caída?','Antecedentes'),q('chassisDamage','¿Hay daños en los bordes o el chasis?','Estado de la tapa'),q('otherDamage','¿El equipo presenta otros problemas?','Estado de la tapa')],
 'Conector de carga':[security,consultationMoisture,q('charges','¿El equipo carga?','Síntomas'),q('chargeStage','¿Cuándo falla la carga?','Síntomas',['Al conectar','Durante la carga','En ambos momentos','No sé']),q('intermittent','¿La carga es intermitente?','Síntomas'),q('triedCable','¿Ya probaste otro cable compatible?','Antecedentes'),q('triedAdapter','¿Ya probaste otro adaptador compatible?','Antecedentes'),q('warning','¿Aparece alguna advertencia?','Síntomas'),consultationFall,consultationPrevious],
 'Audio y micrófonos':[security,consultationMoisture,q('callAudio','¿Falla el sonido en llamadas sin altavoz?','Síntomas'),q('speaker','¿Falla el sonido con el altavoz activado?','Síntomas'),q('recording','¿Falla tu voz al grabar o al hablar en llamadas?','Síntomas'),q('playback','¿Falla el sonido de videos o música?','Síntomas'),consultationIntermittent,consultationFall],
 'Botones físicos':[security,consultationMoisture,q('control','¿Qué botón o control falla?','Síntomas',['Lateral o encendido','Volumen','Inicio','Silencio u otro control','Varios','No sé']),q('buttonDamage','¿Hay daño visible cerca del botón o control?','Síntomas'),consultationIntermittent,consultationFall],
 'Sensores y controles':[security,consultationMoisture,q('controlSymptom','¿Qué comportamiento observás?','Síntomas',['La pantalla no se apaga al acercarla al oído','Falla un control o una función de seguridad','Fallan varias funciones','Otro o no sé']),consultationIntermittent,consultationFall,consultationPrevious]
};
function cameraCode(s){return s.model==='iPhone 13'?cameraCodes[s.problem]:undefined;}
function canEvaluateCameraGlass(s){
 const a=s.answers;
 return cameraCode(s)==='CI13'&&complete(a,s)&&a.cameraGlass==='Sí'&&
   [a.cameraOpen,a.cameraImage,a.cameraPhoto,a.cameraVideo].every(value=>value==='Sí')&&
   [a.swelling,a.cameraMoisture,a.cameraFocusIssue,a.artifacts,a.cameraDamage].every(value=>value==='No');
}
function isConsultation(s){return Object.hasOwn(diagnosticQuestions,s.problem)||questions(s).includes(consultationMoisture);}
function modelOf(s){if(E.isConsultation(s))return E.models[s.device].includes(s.model)||s.model===unknownModel?{label:s.model}:undefined;
 if(s.model===unknownModel)return {label:unknownModel};return D.models.find(m=>m.label===s.model);}
function families(s){const m=modelOf(s);if(!m)return [];
 if(E.isConsultation(s))return E.families(s);
 if(s.model===unknownModel)return diagnosticFamilies;
 return [...Object.keys(questionnaires).filter(f=>D.families[m.id].includes(f)),...diagnosticFamilies];}
function questions(s){if(E.isConsultation(s))return E.questions(s);return questionnaires[s.problem]||[];}
function complete(a,s){return questions(s).every(x=>x.type==='health'?C.healthValid(a):x.values.includes(a[x.key]));}
function risk(s){if(E.isConsultation(s))return E.risk(s);return s.answers.swelling==='Sí'||(s.problem===liquidProblem&&s.answers.liquidDanger==='Sí')||(s.problem==='Tapa trasera'&&(s.answers.deformation==='Sí'||s.answers.loose==='Sí'))||(isConsultation(s)&&s.answers.moisture==='Sí');}
function classify(s){
 if(!devices.includes(s.device)||!modelOf(s)||!families(s).includes(s.problem))return {kind:'invalid',label:'Selección fuera del conjunto revisado',compare:false};
 if(risk(s))return {kind:'safety',label:'Revisión técnica prioritaria por seguridad',compare:false};
 if(!complete(s.answers,s))return {kind:'incomplete',label:'Completá las respuestas antes de continuar',compare:false};
 if(E.isConsultation(s))return {kind:'review',label:'Evaluación presencial en laboratorio',compare:false};
 if(s.answers.swelling!=='No'||(s.problem==='Tapa trasera'&&s.answers.deformation!=='No')||(questions(s).includes(consultationMoisture)&&s.answers.moisture!=='No'))return {kind:'review',label:'Revisión previa de seguridad',compare:false};
 if(s.problem==='Vidrio de cámara trasera'){
   const {outerGlass,image,focus,spots,visibleDamage}=s.answers;
   const isolated=outerGlass==='Sí'&&image==='Sí'&&focus==='Sí'&&spots==='No'&&visibleDamage==='No';
   return {kind:isolated?'orientation':'review',label:isolated?'Evaluación del vidrio exterior de cámara trasera':'Evaluación de cámara y vidrio exterior',compare:isolated};
 }
 if(s.problem==='Tapa trasera'){
   const {backGlass,loose,chassisDamage,otherDamage}=s.answers;
   const isolated=backGlass==='Sí'&&loose==='No'&&chassisDamage==='No'&&otherDamage==='No';
   return {kind:isolated?'orientation':'review',label:isolated?'Evaluación del vidrio trasero':'Evaluación de tapa trasera y posibles daños asociados',compare:isolated};
 }
 if(isConsultation(s))return {kind:'review',label:'Evaluación presencial en laboratorio',compare:false};
 if(cameraCode(s)){
   const a=s.answers;
   if(s.problem==='Cámara frontal'&&!['No','No tiene Face ID'].includes(a.faceId))return {kind:'review',label:'Revisión separada de cámara frontal y Face ID',compare:false};
   if(a.cameraMoisture!=='No'||a.cameraDamage!=='No')return {kind:'review',label:'Evaluación por humedad o daños asociados',compare:false};
   if(canEvaluateCameraGlass(s))return {kind:'review',label:'Posible daño limitado al vidrio exterior',compare:false};
   if(s.problem==='Cámara trasera'&&a.cameraGlass==='Sí')return {kind:'review',label:'Confirmar si el daño corresponde al vidrio exterior, a la cámara o a ambos',compare:false};
   return {kind:'review',label:'Evaluación de '+s.problem.toLowerCase()+' en laboratorio',compare:false};
 }
 if(s.problem==='Pantalla'&&s.answers.image==='Sí'&&s.answers.touch==='Sí'&&s.answers.lines==='No')return {kind:'review',label:'Revisión de vidrio o daño: no asignar un módulo por defecto',compare:false};
 const additional=s.problem==='Batería'&&(s.answers.shutdown!=='No'||s.answers.charge!=='No'||s.answers.previous!=='No')||s.problem==='Pantalla'&&s.answers.screenPrevious!=='No';
 return {kind:additional?'additional':'orientation',label:additional?'Consulta con diagnóstico adicional pendiente':'Orientación: '+s.problem,compare:true};
}
function validTariffs(service){return cardPayments(service.list).length>0&&[service.transfer,service.cash].every(value=>Number.isSafeInteger(value)&&value>0);}
function advisorNotice(s){
 if(s.model!=='iPhone 11 Pro'||s.problem!=='Batería'||!classify(s).compare)return '';
 const service=D.services().find(x=>x.code==='B11P');
 if(service?.approvedByDirection&&service.referenceEligible&&validTariffs(service))return '';
 return 'B11P · Sin condición de batería: consultá al asesor por la disponibilidad comercial.';
}
function approvedReferences(s,family){
 const model=modelOf(s);
 return D.services().filter(x=>x.models.includes(model?.id)&&x.family===family&&x.approvedByDirection===true&&x.referenceEligible&&validTariffs(x));
}
function references(s){return classify(s).compare?approvedReferences(s,s.problem):[];}
function estimateRange(s){
 if(s.device!=='iPhone'||!['Batería','Pantalla',batterySymptoms].includes(s.problem))return '';
 const isBatteryConsultation=s.problem===batterySymptoms;
 const classification=classify(s);
 const eligible=isBatteryConsultation
   ? classification.kind==='review'&&s.answers.swelling==='No'&&s.answers.moisture==='No'
   : classification.compare;
 if(!eligible)return '';
 const refs=approvedReferences(s,isBatteryConsultation?'Batería':s.problem);
 if(refs.length<2)return '';
 const from=Math.min(...refs.map(x=>x.cash));
 const to=Math.max(...refs.map(x=>x.list));
 if(from>=to)return '';
 return `Rango orientativo: desde ${C.money(from)} en efectivo (Promo 2) hasta ${C.money(to)} de lista. El presupuesto final se confirma en sucursal después de revisar el equipo.`;
}
const macIdentificationStep=2.5;
const normalizeMacCode=value=>(value||'').replace(/\s+/g,'').toUpperCase();
const validMacCode=value=>/^A[0-9]{4}$/.test(normalizeMacCode(value));
function canNext(s){if(s.step===macIdentificationStep)return s.device==='MacBook'&&(!normalizeMacCode(s.macModelCode)||validMacCode(s.macModelCode));if(s.step===1)return devices.includes(s.device);if(s.step===2)return !!modelOf(s);if(s.step===3)return families(s).includes(s.problem);if(s.step===4)return risk(s)||complete(s.answers,s);if(s.step===5)return !['invalid','incomplete'].includes(classify(s).kind);return false;}
function changeDevice(s,value){
 if(s.device===value)return;
 Object.assign(s,C.empty(),{step:s.step,device:value,macModelCode:''});
}
function changeModel(s,value){if(s.model===value)return;s.model=value;s.macModelCode='';const old=s.answers;s.answers={charger:old.charger||''};s.preference='';s.notes='';if(!families(s).includes(s.problem))s.problem='';}
function changeProblem(s,value){if(s.problem===value)return;const old=s.answers;s.problem=value;const allowed=questions(s).map(q=>q.key);s.answers=Object.fromEntries(Object.entries(old).filter(([k])=>allowed.includes(k)||(allowed.includes('health')&&k==='healthMode')));s.preference='';s.notes='';}
function cardPayments(listPrice){
 const match=typeof listPrice==='number'&&/^(\d+)(?:\.(\d{1,2}))?$/.exec(String(listPrice));
 if(!match)return [];
 const total=Number(match[1])*100+Number((match[2]||'').padEnd(2,'0'));
 if(!Number.isSafeInteger(total)||total<=0)return [];
 const count=total>=16000000?6:total>=8000000?3:total>=4000000?2:1;
 const base=Math.floor(total/count);
 const remainder=total%count;
 return Array.from({length:count},(_,index)=>base+(index<remainder?1:0));
}
function cardTotalLabel(listPrice){
 return new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',minimumFractionDigits:0,maximumFractionDigits:2}).format(listPrice);
}
function cardPaymentLabel(listPrice){
 const payments=cardPayments(listPrice);
 if(!payments.length)return '';
 if(payments.length===1)return '1 pago con tarjeta';
 const money=new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:2});
 const groups=new Map();
 for(const amount of payments)groups.set(amount,(groups.get(amount)||0)+1);
 const amounts=[...groups].map(([amount,count])=>count+' de '+money.format(amount/100));
 if(groups.size===1)return payments.length+' cuotas sin interés de '+money.format(payments[0]/100);
 return payments.length+' cuotas sin interés: '+amounts.join(' + ');
}
const financingNotice='Financiación sujeta a las tarjetas y condiciones vigentes.';
const summaryHeader=(equipment,problem)=>[
 '*ICLUB ARGENTINA*','*Consulta de reparación*','',
 `📱 *Equipo:* ${equipment}`,`🔧 *Reparación:* ${problem}`
];
const reviewConditions='El taller revisará el estado general del equipo. El procedimiento y el presupuesto definitivo se confirmarán después de inspeccionarlo. Antes de realizar cualquier trabajo adicional, te informaremos el presupuesto y solicitaremos tu autorización.';
function summary(s){
 const c=classify(s);
 if(['invalid','incomplete'].includes(c.kind))return 'Resumen no disponible: faltan datos válidos.';
 const outsideIphone=E.isConsultation(s);
 const equipment=s.model.startsWith(s.device)?s.model:`${s.device} · ${s.model}`;
 const lines=summaryHeader(equipment,problemLabel(s));
 if(s.device==='MacBook'&&validMacCode(s.macModelCode))lines.push('Código de modelo: '+normalizeMacCode(s.macModelCode));
 if(s.device==='iPad'){
   const family=Object.keys(E.ipadGroups).find(name=>E.ipadGroups[name].includes(s.model));
   if(family)lines.push('Familia: '+family);
 }
 if(c.kind==='safety'){
   const warning=s.answers.swelling==='Sí'?'Atención — posible daño de batería':'Atención — riesgo de seguridad';
   lines.push('',`⚠️ *${warning}*`,outsideIphone?E.safetyNotice:C.safety);
 }
 const answers=questions(s).map(q=>{
   const value=q.type==='health'
     ? (s.answers.healthMode==='unknown'?'No sé / No aparece':C.healthValid(s.answers)?s.answers.health+' %':'No informado')
     : s.answers[q.key]||'No informado';
   return `• ${q.label} ${value}`;
 });
 lines.push('','*Respuestas*',...answers);
 if(outsideIphone){
   const notice=E.notice(s);
   lines.push('','🛠️ *Revisión técnica*',...(notice?[notice]:[]),E.diagnosis,E.coordination,reviewConditions,'Solicito coordinar una evaluación presencial.');
   return lines.join('\n');
 }
 const range=estimateRange(s);
 const refs=references(s);
 const chosen=refs.find(x=>x.id===s.preference);
 if(range||refs.length){
   lines.push('','💰 *Cotización orientativa*');
   if(range)lines.push(range);
   for(const x of refs){
     lines.push(`${x.code} — ${x.label}: tarjeta (total de lista) ${cardTotalLabel(x.list)}; transferencia ${C.money(x.transfer)}; efectivo ${C.money(x.cash)}.`);
     lines.push(cardPaymentLabel(x.list));
   }
   if(refs.some(x=>cardPayments(x.list).length>1))lines.push(financingNotice);
 }
 lines.push('','🛠️ *Revisión técnica*',`Clasificación: ${c.label}`,`Estado: ${C.pending}.`);
 const notice=diagnosticNotice(s);
 if(notice)lines.push(notice);
 const camera=cameraCode(s);
 if(camera){
   lines.push('Código de consulta: '+camera,cameraDiagnosis);
   if(s.problem==='Cámara frontal'&&['Sí','No sé'].includes(s.answers.faceId))lines.push('Face ID requiere una evaluación independiente.');
 }
 else if(isConsultation(s))lines.push(consultationMessage+'.');
 else if(c.kind==='safety')lines.push('Sin modalidad ni precios asignados.');
 else{
   const advisor=advisorNotice(s);
   if(advisor)lines.push(advisor);
   if(!refs.length&&!range&&advisor!==D.advisorNotice)lines.push(D.advisorNotice);
   lines.push(`Preferencia: ${chosen?chosen.code+' — '+chosen.label+' (no es una indicación técnica)':'Sin preferencia; solicita recomendación del taller'}`);
   const warning=(chosen??(refs.length===1?refs[0]:null))?.warning;
   if(warning)lines.push(warning);
 }
 if(refs.length||range)lines.push('Los valores son orientativos.');
 lines.push('No se garantizan ausencia de mensajes de piezas, reconocimiento de batería ni conservación de funciones específicas.',reviewConditions,C.disclaimer);
 return lines.join('\n');
}
function diagnosticNotice(s){
 if(E.isConsultation(s))return E.notice(s);
 if(s.problem==='Pantalla'&&s.answers.swelling==='No'&&s.answers.glass==='Sí'&&s.answers.image==='Sí'&&s.answers.touch==='Sí'&&s.answers.lines==='No'){
   return 'El laboratorio puede evaluar una remanufactura del panel original. La inspección y el consentimiento informado son necesarios antes del trabajo. La recuperación del panel depende de su estado. Un eventual reemplazo del módulo requiere un nuevo presupuesto y autorización expresa.';
 }
 if(s.problem===liquidProblem||s.answers.moisture==='Sí')return liquidNotice;
 if(s.problem===forgottenAccess)return 'Esta consulta es para equipos propios o con autorización de su titular. Evitá incluir contraseñas, códigos de desbloqueo o datos personales. Algunos procedimientos pueden borrar información. La recuperación de datos y el acceso al equipo quedan sujetos a evaluación. Los bloqueos de activación requieren los mecanismos oficiales y la verificación correspondiente.';
 if(s.problem===batterySymptoms)return 'La capacidad máxima de batería orienta la revisión. El taller determina el procedimiento después del diagnóstico.';
 if(s.problem===restoreProblem)return dataNotice;
 return '';
}
const api={...C,macIdentificationStep,normalizeMacCode,validMacCode,problemLabel,devices,otherDevice:E,changeDevice,models:D.models,get services(){return D.services();},questionnaires,questions,modelOf,families,cameraCode,cameraDiagnosis,canEvaluateCameraGlass,isConsultation,unknownModel,diagnosticNotice,consultationMessage,complete,risk,classify,references,approvedReferences,estimateRange,advisorNotice,canNext,changeModel,changeProblem,cardPayments,cardPaymentLabel,cardTotalLabel,financingNotice,summaryHeader,reviewConditions,summary,dataVersion:D.version};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RepairPilot=api;
})(typeof window!=='undefined'?window:this);
