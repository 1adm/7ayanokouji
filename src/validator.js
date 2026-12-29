function validateType(value, typeRule) {
  const type = typeRule.replace('@type:', '').toLowerCase();

  if (type === 'number') {
    return value !== '' && !Number.isNaN(Number(value));
  }
  if (type === 'boolean') {
    return ['true', 'false', '1', '0'].includes(value.toLowerCase());
  }
  if (type === 'url') {
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  }
  return true;
}

function validateEnv(exampleMap, envMap) {
  const missing = [];
  const empty = [];
  const typeErrors = [];

  for (const [key, meta] of Object.entries(exampleMap)) {
    const exists = Object.prototype.hasOwnProperty.call(envMap, key);
    const actualVal = exists ? envMap[key].value : '';
    const isRequired = meta.rules.includes('@required');

    if (!exists) {
      missing.push(key);
      continue;
    }

    if (actualVal === '' && isRequired) {
      empty.push(key);
      continue;
    }

    const typeRule = meta.rules.find((r) => r.startsWith('@type:'));
    if (typeRule && actualVal !== '' && !validateType(actualVal, typeRule)) {
      typeErrors.push({ key, expected: typeRule.replace('@type:', ''), actual: actualVal });
    }
  }

  return {
    valid: missing.length === 0 && empty.length === 0 && typeErrors.length === 0,
    missing,
    empty,
    typeErrors,
  };
}

module.exports = { validateEnv, validateType };
