(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const C = node ? require('./reparaciones-ampliacion-081.js') : root.RepairPilot;
  const D = node ? require('./tarifas-locales-081.js') : root.RepairData;
  const repairs = {
    'Batería': 'Cambio de batería',
    'Pantalla': 'Cambio completo de pantalla',
    'Tapa trasera': 'Cambio de vidrio trasero'
  };
  const disclaimer = 'Los valores son orientativos. Cuando ingreses tu equipo, nuestro Servicio Técnico realizará una revisión de su estado general y confirmará el procedimiento adecuado. Si detectamos otras fallas, te informaremos las alternativas y el presupuesto antes de realizar cualquier trabajo adicional.';
  const paymentMethods = ['Efectivo','Tarjeta','Transferencia'];
  const paymentNotice = 'Los importes pueden variar según el procedimiento y el medio de pago. Consultá las condiciones vigentes con nuestro asesor.';
  const availability = 'Sujeto a disponibilidad de repuestos y a la vigencia indicada.';
  const conditions = {
    'Batería': 'Hay procedimientos distintos. El taller confirma la modalidad apropiada después de revisar el equipo.',
    'Pantalla': 'La modalidad con transferencia de IC incluye un procedimiento adicional sobre el circuito integrado. La modalidad sin transferencia de IC prescinde de ese trabajo. Los avisos del sistema dependen de la pieza y del equipo.',
    'Tapa trasera': 'El servicio corresponde al vidrio trasero. El taller debe revisar el chasis, los componentes internos, la carga inalámbrica o MagSafe cuando corresponda y los daños adicionales. Una reparación estructural requiere una evaluación y un presupuesto aparte.'
  };
  const remanufacture = 'Si el panel original funciona correctamente y el daño está limitado al vidrio, el taller puede evaluar una remanufactura para conservar la pantalla original. Requiere inspección, explicación de riesgos, presupuesto y consentimiento. Se cotiza después de la evaluación.';
  const variants = {
    'no-condition': 'Cambio de batería sin transferencia de chip',
    condition: 'Cambio de batería con transferencia de chip',
    'without-ic': 'Cambio de pantalla sin transferencia de IC',
    'with-ic': 'Cambio de pantalla con transferencia de IC',
    'rear-glass': 'Cambio de vidrio trasero'
  };
  const describe = service => variants[service.variant] || service.label;
  const dateFormat = new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'short', timeStyle: 'medium', timeZone: 'America/Argentina/Buenos_Aires'
  });
  const date = value => dateFormat.format(new Date(value));
  const validityLabel = validity => validity.updatedAt
    ? `Última actualización comercial: ${date(validity.updatedAt)} (hora argentina)`
    : `Validado ${date(validity.validatedAt)} · Vence ${date(validity.expiresAt)} (hora argentina)`;

  function quote(state) {
    if (state.device !== 'iPhone' || !Object.hasOwn(repairs, state.problem)) return { kind:'unavailable' };
    const refs = C.approvedReferences(state, state.problem);
    const validity = D.commercialValidity();
    if (!refs.length || !validity) return { kind:'unavailable' };
    const minimum = refs.reduce((best, item)=>item.cash < best.cash ? item : best);
    const maximum = refs.reduce((best, item)=>item.list > best.list ? item : best);
    const complete = refs.length >= 2 || state.problem === 'Tapa trasera';
    if (complete && minimum.cash > maximum.list) return {kind:'unavailable'};
    return {kind:complete?'range':'partial',minimum,maximum,validity};
  }

  function summary(state) {
    const result = quote(state);
    const lines=C.summaryHeader(state.model,repairs[state.problem]);
    if(result.kind==='unavailable'){
      lines.push('','Consultá el precio actualizado con nuestro asesor.');
    }else{
      const {minimum,maximum,validity}=result;
      lines.push('','💰 *Cotización orientativa*');
      if(result.kind==='range'){
        lines.push(`*Desde: ${C.money(minimum.cash)}*`,`${describe(minimum)} · Efectivo.`,'',
          `*Hasta: ${C.cardTotalLabel(maximum.list)}*`,`${describe(maximum)} · Tarjeta.`);
      }else{
        lines.push('Referencia de una única modalidad autorizada. No constituye un rango completo.',
          `${describe(minimum)} · Efectivo: ${C.money(minimum.cash)} · Tarjeta: ${C.cardTotalLabel(maximum.list)}.`);
      }
      lines.push('','💳 *Medios de pago*',paymentMethods.join(' · ')+'.',paymentNotice,
        validity.updatedAt ? validityLabel(validity)+'.'
          : `Validación: ${date(validity.validatedAt)}. Generación: ${date(validity.generatedAt)}. Vence: ${date(validity.expiresAt)} (hora argentina).`);
    }
    lines.push('','🛠️ *Revisión técnica*',conditions[state.problem]);
    if(state.problem==='Pantalla')lines.push(remanufacture);
    if(result.kind!=='unavailable')lines.push('Los valores son orientativos.',availability);
    lines.push(C.reviewConditions);
    return lines.join('\n');
  }

  const api = { repairs, disclaimer, availability, paymentMethods, paymentNotice, conditions, remanufacture, describe, date, validityLabel, quote, summary };
  if (node) module.exports = api; else root.QuickQuote = api;
})(typeof window !== 'undefined' ? window : this);
