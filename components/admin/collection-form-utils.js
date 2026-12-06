export function getValue(obj, key) {
  if (!obj || !key) return undefined;
  if (!key.includes('.')) return obj[key];
  return key.split('.').reduce((acc, part) => (acc == null ? undefined : acc[part]), obj);
}

export function setValue(obj, key, value) {
  if (!key.includes('.')) return {...obj, [key]: value};
  const parts = key.split('.');
  const next = {...obj};
  let cursor = next;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const part = parts[i];
    cursor[part] = {...(cursor[part] || {})};
    cursor = cursor[part];
  }
  cursor[parts[parts.length - 1]] = value;
  return next;
}

export function toFieldValue(item, field) {
  const raw = getValue(item, field.key);
  if (field.type === 'paragraphs') {
    if (Array.isArray(raw)) return raw.join('\n\n');
    return raw == null ? '' : String(raw);
  }
  if (field.type === 'list' || field.type === 'relations') {
    if (Array.isArray(raw)) return raw.join('\n');
    return raw == null ? '' : String(raw);
  }
  if (field.type === 'tags' || field.type === 'repeater' || field.type === 'gallery') {
    return Array.isArray(raw) ? raw : [];
  }
  if (field.type === 'json') {
    return JSON.stringify(raw ?? null, null, 2);
  }
  if (field.type === 'checkbox') return Boolean(raw);
  if (field.type === 'number') return raw ?? '';
  return raw == null ? '' : raw;
}

export function fromFieldValue(value, field) {
  if (field.type === 'paragraphs') {
    return String(value || '')
      .split(/\n\s*\n/)
      .map((part) => part.trim())
      .filter(Boolean);
  }
  if (field.type === 'list') {
    return String(value || '')
      .split('\n')
      .map((part) => part.trim())
      .filter(Boolean);
  }
  if (field.type === 'json') {
    return JSON.parse(String(value || 'null'));
  }
  if (field.type === 'checkbox') return Boolean(value);
  if (field.type === 'number') {
    if (value === '' || value == null) return null;
    const num = Number(value);
    return Number.isFinite(num) ? num : value;
  }
  if (field.type === 'relations' || field.type === 'tags' || field.type === 'repeater' || field.type === 'gallery') {
    return Array.isArray(value) ? value : [];
  }
  return value;
}

export function blankItem(fields, createDefaults = {}) {
  let base = {...createDefaults};
  for (const field of fields) {
    if (getValue(base, field.key) !== undefined) continue;
    if (field.type === 'checkbox') {
      base = setValue(base, field.key, false);
    } else if (field.type === 'number') {
      base = setValue(base, field.key, field.defaultValue ?? 0);
    } else if (field.type === 'select') {
      base = setValue(base, field.key, field.options?.[0]?.value ?? '');
    } else if (
      field.type === 'paragraphs' ||
      field.type === 'list' ||
      field.type === 'relations' ||
      field.type === 'gallery' ||
      field.type === 'tags' ||
      field.type === 'repeater'
    ) {
      base = setValue(base, field.key, []);
    } else if (field.type === 'json') {
      base = setValue(base, field.key, field.defaultValue ?? null);
    } else {
      base = setValue(base, field.key, '');
    }
  }
  return base;
}

export function prepareDraft(item, fields) {
  const next = {...item};
  for (const field of fields) {
    if (field.type === 'paragraphs' || field.type === 'list' || field.type === 'json') {
      next[`__text_${field.key}`] = toFieldValue(item, field);
    }
  }
  return next;
}

export function draftToPayload(draft, fields) {
  let payload = {...draft};
  for (const field of fields) {
    if (field.type === 'paragraphs' || field.type === 'list' || field.type === 'json') {
      const text = draft[`__text_${field.key}`] ?? toFieldValue(draft, field);
      payload = setValue(payload, field.key, fromFieldValue(text, field));
    }
    if (field.type === 'relations' || field.type === 'tags' || field.type === 'repeater' || field.type === 'gallery') {
      const raw = getValue(draft, field.key);
      payload = setValue(payload, field.key, fromFieldValue(raw, field));
    }
  }
  Object.keys(payload).forEach((key) => {
    if (key.startsWith('__text_')) delete payload[key];
  });
  return payload;
}

export function formatFileSize(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n < 1024) return `${Math.round(n)} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10 * 1024 ? 1 : 0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}

export function isArabicKey(key = '') {
  return key.endsWith('Ar') || key.endsWith('_ar');
}

export function findArabicPair(field, fieldMap) {
  const key = field.key;
  if (!key || isArabicKey(key)) return null;

  if (key.endsWith('En')) {
    const ar = fieldMap[`${key.slice(0, -2)}Ar`];
    if (ar && ar.type === field.type) return ar;
  }
  if (key.endsWith('_en')) {
    const ar = fieldMap[`${key.slice(0, -3)}_ar`];
    if (ar && ar.type === field.type) return ar;
  }
  const ar = fieldMap[`${key}Ar`];
  if (ar && ar.type === field.type) return ar;
  return null;
}

export function groupFieldsBySection(fields = []) {
  const sections = [];
  const indexById = new Map();
  for (const field of fields) {
    const id = field.section || 'Content';
    if (!indexById.has(id)) {
      indexById.set(id, sections.length);
      sections.push({id, label: field.sectionLabel || id, fields: []});
    }
    sections[indexById.get(id)].fields.push(field);
  }
  return sections;
}

export function partitionTranslationFields(fields) {
  const fieldMap = {};
  for (const field of fields) fieldMap[field.key] = field;

  const used = new Set();
  const enFields = [];
  const arFields = [];
  const generalFields = [];

  for (const field of fields) {
    if (used.has(field.key)) continue;
    const arPair = findArabicPair(field, fieldMap);
    if (arPair) {
      used.add(field.key);
      used.add(arPair.key);
      enFields.push(field);
      arFields.push({...arPair, dir: arPair.dir || 'rtl'});
      continue;
    }
    if (isArabicKey(field.key)) {
      used.add(field.key);
      generalFields.push(field);
      continue;
    }
    used.add(field.key);
    generalFields.push(field);
  }

  return {enFields, arFields, generalFields};
}
