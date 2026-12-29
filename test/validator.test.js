const test = require('node:test');
const assert = require('node:assert/strict');
const { validateEnv } = require('../src/validator');

test('passes when all required keys and types are valid', () => {
  const example = {
    PORT: { value: '3000', rules: ['@required', '@type:number'] },
    API_URL: { value: '', rules: ['@required', '@type:url'] },
  };
  const env = {
    PORT: { value: '8080', rules: [] },
    API_URL: { value: 'https://api.example.com', rules: [] },
  };

  const result = validateEnv(example, env);
  assert.equal(result.valid, true);
});

test('detects missing keys and invalid types', () => {
  const example = {
    PORT: { value: '3000', rules: ['@type:number'] },
    SECRET_KEY: { value: '', rules: ['@required'] },
  };
  const env = {
    PORT: { value: 'not-a-number', rules: [] },
  };

  const result = validateEnv(example, env);
  assert.equal(result.valid, false);
  assert.deepEqual(result.missing, ['SECRET_KEY']);
  assert.equal(result.typeErrors.length, 1);
  assert.equal(result.typeErrors[0].key, 'PORT');
});
