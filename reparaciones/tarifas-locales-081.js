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
  let currentLoad;
  let controlSeen;
  const controlKey = 'iclub-reparaciones-tarifas-control';
  const controlMaxAge = 60000;
  const versionId = value => typeof value === 'string' && /^comercial-[a-z0-9-]+$/.test(value);
  const fingerprint = value => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);
  const priceFields = ['list', 'transfer', 'cash'];

  function validate(value, now = Date.now(), allowExpired = false) {
    if (!matchesFields(value, documentFields) || value.schemaVersion !== 1 || value.kind !== 'commercial'
      || value.currency !== 'ARS' || !/^comercial-[a-z0-9-]+$/.test(value.version)
      || !timestamp(value.generatedAt) || !timestamp(value.validatedAt) || !timestamp(value.expiresAt)
      || Date.parse(value.validatedAt) > Date.parse(value.generatedAt)
      || Date.parse(value.generatedAt) > now
      || Date.parse(value.expiresAt) - Date.parse(value.validatedAt) !== validityMs
      || (!allowExpired && Date.parse(value.expiresAt) <= now)) return null;
    const services = validateServices(value.services);
    return services ? { expiresAt: Date.parse(value.expiresAt), validatedAt:value.validatedAt, generatedAt:value.generatedAt, services } : null;
  }

  function validateServices(rows) {
    if (!Array.isArray(rows) || rows.length > Object.keys(approvedPairs).length) return null;
    const codes = new Set();
    const services = [];
    for (const row of rows) {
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
    return services;
  }

  function validateControl(value) {
    const fields = ['revision', 'version', 'schemaVersion', 'sha256', 'status', 'revokedVersions', 'suspendedServices', 'suspendedPrices'];
    if (!matchesFields(value, fields) || !Number.isSafeInteger(value.revision) || value.revision < 1
        || !versionId(value.version) || !fingerprint(value.sha256) || ![1, 2].includes(value.schemaVersion)
        || !['approved', 'suspended', 'revoked'].includes(value.status)
        || !Array.isArray(value.suspendedServices) || !Array.isArray(value.suspendedPrices)) return false;
    const revoked = value.revokedVersions;
    if (!Array.isArray(revoked) || revoked.some(id => !versionId(id)) || new Set(revoked).size !== revoked.length
        || (value.status === 'revoked') !== revoked.includes(value.version)) return false;
    const services = value.suspendedServices;
    if (services.some(code => !Object.hasOwn(approvedPairs, code)) || new Set(services).size !== services.length) return false;
    const prices = value.suspendedPrices;
    if (prices.some(price => !matchesFields(price, ['code', 'field']) || !Object.hasOwn(approvedPairs, price.code)
        || !priceFields.includes(price.field))) return false;
    return new Set(prices.map(({code, field}) => `${code}:${field}`)).size === prices.length;
  }

  function persistedControl() {
    try {
      return JSON.parse(root.localStorage?.getItem(controlKey) || 'null');
    } catch {
      return null;
    }
  }

  function controlMatches({ revision, revokedVersions, digest }, previous) {
    return !previous || (revision >= previous.revision
      && (revision !== previous.revision || digest === previous.digest)
      && (previous.revokedVersions || []).every(id => revokedVersions.includes(id)));
  }

  function rememberControl({ revision, revokedVersions }, digest) {
    const saved = persistedControl();
    const next = { revision, digest, revokedVersions };
    if (!controlMatches(next, saved) || !controlMatches(next, controlSeen)) return false;
    controlSeen = next;
    try {
      if (saved?.digest !== digest) root.localStorage?.setItem(controlKey, JSON.stringify(next));
    } catch {
      // The in-memory check still protects this tab.
    }
    return true;
  }

  function validateCommercial(value, now) {
    const fields = ['schemaVersion', 'version', 'kind', 'currency', 'generatedAt', 'validatedAt', 'approvedAt', 'updatedAt', 'services'];
    if (!matchesFields(value, fields) || value.schemaVersion !== 2 || value.kind !== 'commercial'
        || value.currency !== 'ARS' || !versionId(value.version)
        || !timestamp(value.validatedAt) || !timestamp(value.approvedAt) || !timestamp(value.updatedAt)
        || !timestamp(value.generatedAt) || value.validatedAt > value.approvedAt || value.approvedAt > value.updatedAt
        || value.updatedAt > value.generatedAt || Date.parse(value.generatedAt) > now) return null;
    const services = validateServices(value.services);
    if (services?.length !== Object.keys(approvedPairs).length) return null;
    const {validatedAt, generatedAt, approvedAt, updatedAt} = value;
    return { expiresAt: null, validatedAt, generatedAt, approvedAt, updatedAt, services };
  }

  async function readDocument(path, signal) {
    const response = await fetch(path, { cache: 'no-store', redirect: 'error', signal });
    if (!response.ok) return null;
    const bytes = await response.arrayBuffer();
    const hash = await root.crypto.subtle.digest('SHA-256', bytes);
    const digest = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
    return { value: JSON.parse(new TextDecoder().decode(bytes)), digest };
  }

  async function readSnapshot() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const control = await readDocument(`./tarifas-control.json?consulta=${root.crypto.randomUUID()}`, controller.signal);
      if (!control || !validateControl(control.value)) return null;
      const entry = control.value;
      if (!rememberControl(entry, control.digest) || entry.status !== 'approved') return null;
      const file = entry.schemaVersion === 1 ? './tarifas.json' : `./tarifas-${entry.version}.json`;
      const payload = await readDocument(file, controller.signal);
      if (!payload || payload.digest !== entry.sha256 || payload.value?.version !== entry.version) return null;
      const now = Date.now();
      const verified = entry.schemaVersion === 1 ? validate(payload.value, now, true) : validateCommercial(payload.value, now);
      if (!verified || !rememberControl(entry, control.digest)) return null;
      // A quote shows the three payment amounts together. A suspended amount makes that modality consultation-only.
      const excluded = new Set([...entry.suspendedServices, ...entry.suspendedPrices.map(price => price.code)]);
      return {...verified, checkedAt: now, control: controlSeen,
        services: verified.services.filter(service => !excluded.has(service.code))};
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  function load() {
    if (!currentLoad) {
      snapshot = null;
      currentLoad = readSnapshot().then(result => { snapshot = result; })
        .finally(() => { currentLoad = null; });
    }
    return currentLoad;
  }

  function active() {
    if (!snapshot) return false;
    const now = Date.now();
    return now >= snapshot.checkedAt && now - snapshot.checkedAt < controlMaxAge
      && (snapshot.expiresAt === null || now < snapshot.expiresAt)
      && controlMatches(snapshot.control, persistedControl());
  }
  const services = () => active() ? snapshot.services : [];
  const modalities = () => snapshot ? snapshot.services.map(({ code, models, family, label }) => ({ code, model: models[0], family, label })) : [];
  const expiresAt = () => snapshot?.expiresAt;
  const commercialValidity = () => {
    if (!active()) return null;
    const { validatedAt, generatedAt, approvedAt, updatedAt, expiresAt } = snapshot;
    return { validatedAt, generatedAt, approvedAt, updatedAt, expiresAt };
  };
  const api = { commercialValidity, models, families, config, validate, load, services, modalities, expiresAt, validityMs, advisorNotice, controlKey, version: '081-local' };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RepairData = api;
})(typeof window === 'undefined' ? globalThis : window);
