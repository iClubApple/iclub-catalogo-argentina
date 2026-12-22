(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const C = node ? require('./reparaciones-ampliacion-081.js') : root.RepairPilot;
  const D = node ? require('./tarifas-locales-081.js') : root.RepairData;
  const repairs = {
    'Batería': 'Cambio de batería',
    'Pantalla': 'Cambio de pantalla',
    'Tapa trasera': 'Cambio de vidrio trasero'
  };
  const disclaimer = 'El precio es estimativo y puede variar según el estado del equipo, el procedimiento necesario y la forma de pago. El presupuesto definitivo se confirma luego de la revisión técnica en nuestro laboratorio.';
  const pesos = new Intl.NumberFormat('es-AR',{maximumFractionDigits:2});
  const rango = ({minimum,maximum}) =>
    `Desde ARS ${pesos.format(minimum.cash)} hasta ARS ${pesos.format(maximum.list)}.`;

  function quote(state) {
    if (state.device !== 'iPhone' || !Object.hasOwn(repairs, state.problem)) return { kind:'unavailable' };
    const model = C.modelOf(state);
    const refs = D.quickServices().filter(service => service.models.includes(model?.id) && service.family === state.problem);
    const validity = D.commercialValidity();
    if (!refs.length || !validity) return { kind:'unavailable' };
    const withoutIc = refs.filter(item => item.variant === 'without-ic');
    const withIc = refs.filter(item => item.variant === 'with-ic');
    const screen = state.problem === 'Pantalla';
    const cashRefs = screen ? (withoutIc.length ? withoutIc : withIc) : refs;
    const listRefs = screen ? (withIc.length ? withIc : withoutIc) : refs;
    if (!cashRefs.length || !listRefs.length) return {kind:'unavailable'};
    const minimum = cashRefs.reduce((best, item)=>item.cash < best.cash ? item : best);
    const maximum = listRefs.reduce((best, item)=>item.list > best.list ? item : best);
    if (minimum.cash > maximum.list) return {kind:'unavailable'};
    return {kind:'range',minimum,maximum};
  }

  function summary(state) {
    const result = quote(state);
    const lines = C.summaryHeader(state.model,repairs[state.problem]);
    if (result.kind === 'unavailable') {
      lines.push('','Consultá el precio actualizado con nuestro asesor.');
    } else {
      lines.push('',rango(result),'',disclaimer);
    }
    return lines.join('\n');
  }

  const api = { repairs, disclaimer, rango, quote, summary };
  if (node) module.exports = api; else root.QuickQuote = api;
})(typeof window !== 'undefined' ? window : this);
