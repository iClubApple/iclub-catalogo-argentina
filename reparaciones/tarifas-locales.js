(function (root) {
  'use strict';

  const additionalApprovals = [
    { code: 'B13M', model: 'iphone-13-mini', family: 'Batería', variant: 'no-condition' },
    { code: 'BCORE13M', model: 'iphone-13-mini', family: 'Batería', variant: 'condition' },
    { code: 'B13P', model: 'iphone-13-pro', family: 'Batería', variant: 'no-condition' },
    { code: 'BCORE13P', model: 'iphone-13-pro', family: 'Batería', variant: 'condition' },
    { code: 'B13PM', model: 'iphone-13-pro-max', family: 'Batería', variant: 'no-condition' },
    { code: 'BCORE13PM', model: 'iphone-13-pro-max', family: 'Batería', variant: 'condition' },
    { code: 'M13MINI', model: 'iphone-13-mini', family: 'Pantalla', variant: 'without-ic' },
    { code: 'M13P', model: 'iphone-13-pro', family: 'Pantalla', variant: 'without-ic' },
    { code: 'M13PM', model: 'iphone-13-pro-max', family: 'Pantalla', variant: 'without-ic' },
    { code: 'M13MINIIC', model: 'iphone-13-mini', family: 'Pantalla', variant: 'with-ic' },
    { code: 'M13PIC', model: 'iphone-13-pro', family: 'Pantalla', variant: 'with-ic' },
    { code: 'M13PMIC', model: 'iphone-13-pro-max', family: 'Pantalla', variant: 'with-ic' }
  ];
  const models = [
    { id: 'iphone-13', label: 'iPhone 13', generation: '13' },
    { id: 'iphone-13-mini', label: 'iPhone 13 mini', generation: '13' },
    { id: 'iphone-13-pro', label: 'iPhone 13 Pro', generation: '13' },
    { id: 'iphone-13-pro-max', label: 'iPhone 13 Pro Max', generation: '13' },
    { id: 'iphone-11-pro', label: 'iPhone 11 Pro', generation: '11' }
  ];
  const families = { 'iphone-13': ['Batería', 'Pantalla', 'Tapa trasera', 'Vidrio de cámara trasera', 'Cámara frontal', 'Cámara trasera'], 'iphone-11-pro': ['Batería'] };
  const consultationModels = ["iPhone 11", "iPhone 11 Pro", "iPhone 11 Pro Max", "iPhone 12", "iPhone 12 Pro", "iPhone 12 Pro Max", "iPhone 12 mini", "iPhone 13", "iPhone 13 Pro", "iPhone 13 Pro Max", "iPhone 13 mini", "iPhone 14", "iPhone 14 Plus", "iPhone 14 Pro", "iPhone 14 Pro Max", "iPhone 15", "iPhone 15 Plus", "iPhone 15 Pro", "iPhone 15 Pro Max", "iPhone 16", "iPhone 16 Plus", "iPhone 16 Pro", "iPhone 16 Pro Max", "iPhone 16e", "iPhone 17", "iPhone 17 AIR", "iPhone 17 Pro", "iPhone 17 Pro Max", "iPhone 17e", "iPhone 6", "iPhone 6 Plus", "iPhone 6S", "iPhone 6S Plus", "iPhone 7", "iPhone 7 Plus", "iPhone 8", "iPhone 8 Plus", "iPhone SE 2020", "iPhone X", "iPhone XR", "iPhone XS", "iPhone XS Max"];
  const consultationFamilies = ['Conector de carga', 'Audio y micrófonos', 'Botones físicos', 'Sensores y controles'];
  for (const label of consultationModels) {
    if (models.some(model => model.label === label)) continue;
    models.push({ id: label.toLowerCase().replaceAll(' ', '-'), label, generation: label.split(' ')[1].replace(/^(16|17)e$/, '$1') });
  }
  const approvedPairs = {
    B13: ['iphone-13', 'Batería', 'no-condition'],
    BCORE13: ['iphone-13', 'Batería', 'condition'],
    M13: ['iphone-13', 'Pantalla', 'without-ic'],
    M13IC: ['iphone-13', 'Pantalla', 'with-ic'],
    T13: ['iphone-13', 'Tapa trasera', 'rear-glass'],
    VCI13: ['iphone-13', 'Vidrio de cámara trasera', 'outer-camera-glass'],
    ...Object.fromEntries(additionalApprovals.map(({code, model, family, variant}) => [code, [model, family, variant]]))
  };
  for (const { model, family } of additionalApprovals) {
    families[model] ??= [];
    if (!families[model].includes(family)) families[model].push(family);
  }
  for (const { id } of models) {
    families[id] = [...(families[id] || []), ...consultationFamilies];
  }
  const documentFields = ['schemaVersion', 'version', 'kind', 'currency', 'generatedAt', 'validatedAt', 'expiresAt', 'services'];
  const serviceFields = ['code', 'model', 'family', 'variant', 'label', 'description', 'authorization', 'list', 'transfer', 'cash', 'warning'];
  const matchesFields = (value, fields) => value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === fields.length && fields.every(key => Object.hasOwn(value, key));
  const timestamp = value => typeof value === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
  const safeText = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 600 && !/[<>]/.test(value);
  const cents = value => Number.isSafeInteger(value) && value > 0 && Math.round(value / 100 * 100) === value;
  const config = Object.freeze({ technicalWhatsapp: '5491125003054' });
  const validityMs = 48 * 60 * 60 * 1000;
  const advisorNotice = "Consultá el precio actualizado con nuestro asesor";
  let snapshot = null;

  function validate(value, now = Date.now(), allowExpired = false) {
    if (!matchesFields(value, documentFields) || value.schemaVersion !== 1 || value.kind !== 'commercial'
      || value.currency !== 'ARS' || !/^comercial-[a-z0-9-]+$/.test(value.version)
      || !timestamp(value.generatedAt) || !timestamp(value.validatedAt) || !timestamp(value.expiresAt)
      || Date.parse(value.validatedAt) > Date.parse(value.generatedAt)
      || Date.parse(value.generatedAt) > now
      || Date.parse(value.expiresAt) - Date.parse(value.validatedAt) !== validityMs
      || (!allowExpired && Date.parse(value.expiresAt) <= now)
      || !Array.isArray(value.services) || value.services.length > Object.keys(approvedPairs).length) return null;

    const codes = new Set();
    const services = [];
    for (const row of value.services) {
      if (!matchesFields(row, serviceFields) || !Object.hasOwn(approvedPairs, row.code)
        || codes.has(row.code)
        || !['approved', 'pending'].includes(row.authorization)
        || !safeText(row.label) || !safeText(row.description) || !safeText(row.warning)) return null;
      const [model, family, variant] = approvedPairs[row.code];
      if (row.model !== model || row.family !== family || row.variant !== variant) return null;
      codes.add(row.code);
      if (row.authorization !== 'approved' || ![row.list, row.transfer, row.cash].every(cents)) continue;
      services.push({
        id: row.code, code: row.code, models: [row.model], family, variant,
        label: row.label, description: row.description, warning: row.warning,
        approvedByDirection: true, referenceEligible: true,
        list: row.list / 100, transfer: row.transfer / 100, cash: row.cash / 100
      });
    }
    return { expiresAt: Date.parse(value.expiresAt), validatedAt:value.validatedAt, generatedAt:value.generatedAt, services };
  }

  async function load() {
    snapshot = null;
    try {
      const response = await fetch('./tarifas.json', { cache: 'no-store', redirect: 'error' });
      if (response.ok) snapshot = validate(await response.json(), Date.now(), true);
    } catch {
      // The questionnaire and the advisor remain available without a tariff file.
    }
  }

  const services = () => snapshot && Date.now() < snapshot.expiresAt ? snapshot.services : [];
  const modalities = () => snapshot ? snapshot.services.map(({ code, models, family, label }) => ({ code, model: models[0], family, label })) : [];
  const expiresAt = () => snapshot?.expiresAt;
  const commercialValidity = () => {
    if (!snapshot || Date.now() >= snapshot.expiresAt) return null;
    const { validatedAt, generatedAt, expiresAt } = snapshot;
    return { validatedAt, generatedAt, expiresAt };
  };
  const api = { commercialValidity, models, families, config, validate, load, services, modalities, expiresAt, validityMs, advisorNotice, version: '050-local' };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RepairData = api;
})(typeof window === 'undefined' ? this : window);
