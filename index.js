#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const shouldSync = args.includes('--sync');

const envPath = path.resolve(process.cwd(), '.env');
const examplePath = path.resolve(process.cwd(), '.env.example');

function parseEnv(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath, 'utf-8');
  const vars = {};

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    vars[key] = val;
  }
  return vars;
}

const exampleVars = parseEnv(examplePath);
if (!exampleVars) {
  console.error('Error: .env.example not found in current directory.');
  process.exit(1);
}

const envVars = parseEnv(envPath) || {};
const missingKeys = [];
const emptyKeys = [];

for (const key of Object.keys(exampleVars)) {
  if (!(key in envVars)) {
    missingKeys.push(key);
  } else if (envVars[key] === '') {
    emptyKeys.push(key);
  }
}

if (missingKeys.length === 0 && emptyKeys.length === 0) {
  console.log('All environment variables are valid and in sync.');
  process.exit(0);
}

if (missingKeys.length > 0) {
  console.log('Missing keys in .env:');
  missingKeys.forEach((k) => console.log(`  - ${k}`));
}

if (emptyKeys.length > 0) {
  console.log('Empty values in .env:');
  emptyKeys.forEach((k) => console.log(`  - ${k}`));
}

if (shouldSync && missingKeys.length > 0) {
  const toAppend = missingKeys.map((k) => `${k}=${exampleVars[k]}`).join('\n');
  fs.appendFileSync(envPath, `\n${toAppend}\n`);
  console.log(`\nSynced ${missingKeys.length} missing key(s) into .env.`);
} else if (missingKeys.length > 0) {
  console.log('\nRun with --sync to automatically add missing keys.');
  process.exit(1);
}
