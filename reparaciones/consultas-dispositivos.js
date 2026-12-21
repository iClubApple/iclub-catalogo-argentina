(function (root) {
  'use strict';

  const yn = ['Sí', 'No', 'No sé'];
  const q = (key, label, group = 'Síntomas', values = yn) => ({ key, label, group, values });
  const safety = q('deviceRisk', '¿Hay hinchazón, deformación, calor anormal, olor o humo?', 'Seguridad');
  const liquid = q('deviceLiquid', '¿Hubo contacto con líquidos o señales de humedad?', 'Seguridad');
  const impact = q('deviceImpact', '¿La falla empezó después de un golpe o caída?', 'Antecedentes');
  const previous = q('devicePrevious', '¿El equipo fue reparado antes?', 'Antecedentes');
  const screen = [
    q('deviceImage', '¿Se ve la imagen correctamente?'),
    q('deviceGlass', '¿Hay vidrio roto, líneas o manchas?')
  ];
  const battery = [
    q('deviceDuration', '¿La batería dura menos de lo habitual?'),
    q('deviceShutdown', '¿Se apaga inesperadamente?')
  ];
  const charging = [
    q('deviceCharge', '¿La carga se interrumpe o falla?'),
    q('deviceCharger', '¿Ya observaste lo mismo con otro cargador compatible?', 'Antecedentes')
  ];
  const startup = [
    q('deviceStartup', 'Según lo que ya observaste, ¿aparece alguna señal al encender?'),
    q('deviceStartupEvent', '¿El problema empezó tras una actualización o un apagado inesperado?', 'Antecedentes')
  ];
  const software = [
    q('deviceSoftware', '¿Qué observaste?', 'Síntomas', ['Queda en el logotipo', 'Error al actualizar', 'Reinicios', 'Otro o no sé']),
    q('deviceData', '¿Te preocupa perder información durante la revisión?', 'Antecedentes')
  ];
  const liquidEvent = [
    q('deviceLiquidWhen', '¿Cuándo ocurrió el posible contacto?', 'Antecedentes', ['Hoy', 'Ayer', 'Hace más de un día', 'No sé']),
    q('deviceLiquidCharge', '¿Ya se intentó cargar después del contacto?', 'Antecedentes')
  ];
  const other = [
    q('deviceSymptom', '¿Qué función está afectada?', 'Síntomas', ['Pantalla o imagen', 'Carga o encendido', 'Controles o sonido', 'Varias funciones', 'Otro o no sé']),
    q('deviceIntermittent', '¿La falla aparece solo a veces?')
  ];

  const profiles = {
    iPad: {
      problems: {
        'Pantalla o vidrio': [...screen, q('tabletTouch', '¿El táctil responde en toda la pantalla?')],
        'Batería': battery, 'Problemas de carga': charging, 'Equipo que no enciende': startup,
        'Problemas de software': software, 'Daños por líquidos': liquidEvent, 'Otras fallas': other
      },
      notices: { 'Pantalla o vidrio': 'El taller determinará si se puede intervenir el vidrio por separado o si es necesario revisar el módulo completo.' }
    },
    MacBook: {
      problems: {
        'Pantalla': screen, 'Batería': battery,
        'Teclado': [q('macKeys', '¿Fallan algunas teclas, todas o se repiten?', 'Síntomas', ['Algunas', 'Todas', 'Se repiten', 'No sé'])],
        'Trackpad': [q('macPointer', '¿Falla el movimiento, el clic o ambos?', 'Síntomas', ['Movimiento', 'Clic', 'Ambos', 'No sé'])],
        'Puertos': [q('macPorts', '¿La falla afecta un puerto o varios?', 'Síntomas', ['Uno', 'Varios', 'No sé']), q('macPeripheral', '¿El equipo ya dejó de reconocer algún accesorio conectado?')],
        'Carga': charging, 'Equipo que no enciende': startup,
        'Problemas del sistema operativo': software, 'Humedad': liquidEvent, 'Otras fallas': other
      }
    },
    'Apple Watch': {
      problems: {
        'Pantalla': [...screen, q('watchTouch', '¿La pantalla responde al tacto?')],
        'Batería': battery, 'Problemas de carga': charging, 'Encendido': startup,
        'Botones': [q('watchControl', '¿Cuál de los controles falla?', 'Síntomas', ['Botón lateral', 'Corona', 'Ambos', 'No sé'])],
        'Daños por líquidos': liquidEvent, 'Otros problemas': other
      },
      notice: 'La evaluación del taller no garantiza estanqueidad ni resistencia al agua después de una reparación.'
    }
  };

  const generations = (name, sizes) => sizes.map((size, index)=>`${name} (${index+1}.ª generación) · ${size}″`);
  const ipadGroups = {
    iPad: [...generations('iPad',['9,7','9,7','9,7','9,7','9,7','9,7','10,2','10,2','10,2','10,9']), 'iPad (A16) · 11″'],
    'iPad mini': [...generations('iPad mini',['7,9','7,9','7,9','7,9','7,9','8,3']), 'iPad mini (A17 Pro) · 8,3″', 'iPad mini (A20 Pro) · 8,5″'],
    'iPad Air': [
      ...generations('iPad Air',['9,7','9,7','10,5','10,9','10,9']),
      ...['M2','M3','M4'].flatMap(chip=>[11,13].map(size=>`iPad Air ${size}″ (${chip})`))
    ],
    'iPad Pro': [
      'iPad Pro 9,7″', 'iPad Pro 10,5″',
      ...Array.from({length:6},(_,i)=>`iPad Pro 12,9″ (${i+1}.ª generación)`),
      ...Array.from({length:4},(_,i)=>`iPad Pro 11″ (${i+1}.ª generación)`),
      ...['M4','M5'].flatMap(chip=>[11,13].map(size=>`iPad Pro ${size}″ (${chip})`))
    ]
  };
  const watchSizes = {
    'Apple Watch (1.ª generación)':[38,42],
    'Apple Watch Series 1':[38,42], 'Apple Watch Series 2':[38,42], 'Apple Watch Series 3':[38,42],
    'Apple Watch Series 4':[40,44], 'Apple Watch Series 5':[40,44], 'Apple Watch Series 6':[40,44],
    'Apple Watch Series 7':[41,45], 'Apple Watch Series 8':[41,45], 'Apple Watch Series 9':[41,45],
    'Apple Watch Series 10':[42,46], 'Apple Watch Series 11':[42,46], 'Apple Watch Series 12':[42,46],
    'Apple Watch SE (1.ª generación)':[40,44], 'Apple Watch SE 2':[40,44], 'Apple Watch SE 3':[40,44],
    'Apple Watch Ultra':[49], 'Apple Watch Ultra 2':[49], 'Apple Watch Ultra 3':[49], 'Apple Watch Ultra 4':[49]
  };
  const models = {
    iPad: Object.values(ipadGroups).flat(),
    MacBook: ['MacBook', 'MacBook Air', 'MacBook Pro', 'MacBook Neo'],
    'Apple Watch': Object.entries(watchSizes).flatMap(([series,sizes])=>sizes.map(size=>`${series} · ${size} mm`))
  };

  const isConsultation = s => Object.hasOwn(profiles, s.device);
  const families = s => Object.keys(profiles[s.device]?.problems || {});
  function questions(s) {
    if (!families(s).includes(s.problem)) return [];
    return [safety, liquid, ...profiles[s.device].problems[s.problem], impact, previous];
  }

  const isLiquid = s => s.problem === 'Daños por líquidos' || s.problem === 'Humedad' || s.answers.deviceLiquid === 'Sí';
  const risk = s => s.answers.deviceRisk === 'Sí' || s.answers.deviceLiquid === 'Sí';
  const safetyNotice = 'No cargues ni manipules el equipo. Dejá de utilizarlo y solicitá una evaluación técnica segura.';
  const diagnosis = 'Para presupuestar la reparación de tu equipo, necesitamos realizar una inspección y diagnóstico en nuestro laboratorio. El valor y el procedimiento se confirmarán después de evaluar el dispositivo.';
  const coordination = 'El taller informará las condiciones del diagnóstico y solicitará autorización si necesita abrir o desmontar el equipo. El asesor coordinará la recepción.';
  function notice(s) {
    const profile = profiles[s.device];
    const tips = [];
    if (isLiquid(s)) tips.push('No conectes el equipo a un cargador ni intentes encenderlo para comprobar si funciona.');
    if (profile?.notice) tips.push(profile.notice);
    if (profile?.notices?.[s.problem]) tips.push(profile.notices[s.problem]);
    if (s.problem === 'Problemas de software' || s.problem === 'Problemas del sistema operativo') {
      tips.push('Algunas intervenciones pueden borrar datos. La recuperación queda sujeta a evaluación.');
    }
    return tips.join(' ');
  }

  const api = { devices:Object.keys(profiles), models, ipadGroups, isConsultation, families, questions, risk, safetyNotice, diagnosis, coordination, notice };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DeviceConsultations = api;
})(typeof window !== 'undefined' ? window : this);
