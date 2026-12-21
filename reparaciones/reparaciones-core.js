(function(root){
 'use strict';
 const disclaimer='Los valores informados son estimativos. El presupuesto definitivo está sujeto a inspección y diagnóstico del equipo en el laboratorio de iClub.';
 const pending='La reparación y su valor estimado requieren confirmación de nuestro equipo técnico';
 const safety='No cargues ni manipules el equipo. Dejá de utilizarlo y solicitá una evaluación técnica segura. No intentes abrirlo ni presionar la pantalla.';
 const services=Object.freeze([
  Object.freeze({code:'B13',model:'iPhone 13',label:'Sin condición de batería',description:'Reemplazo de batería sin el procedimiento adicional sobre el chip destinado a mostrar la condición de batería.',list:142000,transfer:128000,cash:121000}),
  Object.freeze({code:'BCORE13',model:'iPhone 13',label:'Con condición de batería',description:'Reemplazo de batería con trabajo adicional sobre el chip para conservar o mostrar la información de condición, cuando sea técnicamente viable.',list:186000,transfer:167000,cash:158000})
 ]);
 const questions=[['swelling','Batería hinchada o pantalla levantada'],['health','Capacidad máxima informada'],['duration','Duración de batería reducida'],['shutdown','Apagados inesperados'],['charge','Dificultades de carga'],['previous','Reparaciones anteriores'],['charger','Tipo de cargador utilizado']];
 const options={swelling:['Sí','No','No sé'],duration:['Sí','No','No sé'],shutdown:['Sí','No','No sé'],charge:['Sí','No','No sé'],previous:['Sí','No','No sé'],charger:['Original','Certificado','Genérico','No sé']};
 const empty=()=>({step:1,device:'',model:'',problem:'',answers:{swelling:'',healthMode:'',health:'',duration:'',shutdown:'',charge:'',previous:'',charger:''},preference:'',notes:''});
 function healthValid(a){return a.healthMode==='unknown'||(a.healthMode==='known'&&/^\d{1,3}$/.test(String(a.health))&&Number(a.health)>=0&&Number(a.health)<=100);}
 function complete(a){return healthValid(a)&&Object.entries(options).every(([k,v])=>v.includes(a[k]));}
 function classify(s){
  if(s.device!=='iPhone'||s.model!=='iPhone 13'||s.problem!=='Batería')return {kind:'invalid',label:'Equipo o problema fuera del alcance del cotizador',compare:false};
  if(s.answers.swelling==='Sí')return {kind:'safety',label:'Revisión técnica prioritaria por seguridad',compare:false};
  if(!complete(s.answers))return {kind:'incomplete',label:'Completá las respuestas antes de continuar',compare:false};
  if(s.answers.swelling==='No sé')return {kind:'review',label:'Revisión previa: no se pudo descartar una señal de seguridad',compare:false};
  const additional=s.answers.shutdown!=='No'||s.answers.charge!=='No'||s.answers.previous!=='No';
  return {kind:additional?'additional':'orientation',label:additional?'Problema de batería con diagnóstico adicional pendiente':'Consulta orientativa por batería',compare:true};
 }
 function canNext(s){if(s.step===1)return s.device==='iPhone';if(s.step===2)return s.model==='iPhone 13';if(s.step===3)return s.problem==='Batería';if(s.step===4)return s.answers.swelling==='Sí'||complete(s.answers);if(s.step===5)return !['invalid','incomplete'].includes(classify(s).kind);return false;}
 const money=n=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(n);
 function summary(s){
  const c=classify(s);if(['invalid','incomplete'].includes(c.kind))return 'Resumen no disponible: faltan datos válidos.';
  const lines=['Consulta orientativa — Servicio técnico independiente iClub','',`Dispositivo: ${s.device}`,`Modelo: ${s.model}`,`Problema: ${s.problem}`,''];
  for(const [key,label] of questions){let value=key==='health'?(s.answers.healthMode==='unknown'?'No sé / No aparece':healthValid(s.answers)?s.answers.health+' %':'No informado'):s.answers[key]||'No informado';lines.push(`${label}: ${value}${key==='charger'?' (declarado por el usuario)':''}`);}
  lines.push('',`Clasificación orientativa: ${c.label}`,`Estado de cotización: ${pending}.`,'Diagnóstico de laboratorio y viabilidad técnica: pendientes.');
  if(c.kind==='safety')lines.push('ALERTA DE SEGURIDAD',safety,'Modalidad: sin asignar. Sin precios; no es una cotización rutinaria.');
  else if(c.compare){
   const chosen=services.find(x=>x.code===s.preference);lines.push(`Preferencia del cliente: ${chosen?chosen.code+' — '+chosen.label+' (no es una indicación técnica)':'Sin preferencia; solicita recomendación del taller'}`,'Referencias comerciales orientativas:');
   for(const x of services)lines.push(`${x.code} — ${x.label}: lista ${money(x.list)} / transferencia ${money(x.transfer)} / efectivo ${money(x.cash)}.`);
   lines.push('Son alternativas, no se suman. No hay importe final ni cuotas calculadas.');
  }else lines.push('Modalidad: a confirmar; referencias de precio no mostradas por revisión previa.');
  lines.push('No se garantiza ausencia de mensajes de piezas, reconocimiento de batería ni resultados específicos.',`Observaciones: ${s.notes.trim()||'Sin observaciones adicionales.'}`,'',disclaimer);
  return lines.join('\n');
 }
 const api={empty,services,questions,options,healthValid,complete,classify,canNext,summary,money,disclaimer,pending,safety};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RepairPilot=api;
})(typeof window!=='undefined'?window:this);
