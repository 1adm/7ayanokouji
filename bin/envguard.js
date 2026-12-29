#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { parseEnvFile } = require('../src/parser');
const { validateEnv } = require('../src/validator');
const { checkGitignore } = require('../src/scanner');

const args = process.argv.slice(2);
const shouldSync = args.includes('--sync');
const strictMode = args.includes('--strict');
const skipGitCheck = args.includes('--no-git-check');

const cwd = process.cwd();
const envPath = path.resolve(cwd, '.env');
const examplePath = path.resolve(cwd, '.env.example');

const exampleMap = parseEnvFile(examplePath);
if (!exampleMap) {
  console.error('[envguard] Error: .env.example not found in current directory.');
  process.exit(1);
}

const envMap = parseEnvFile(envPath) || {};
const report = validateEnv(exampleMap, envMap);

if (!skipGitCheck) {
  const gitStatus = checkGitignore(cwd);
  if (!gitStatus.safe) {
    console.warn(`[envguard] Security Warning: ${gitStatus.reason}`);
    if (strictMode) process.exit(1);
  }
}

if (report.valid) {
  console.log('[envguard] All environment variables are valid and in sync.');
  process.exit(0);
}

if (report.missing.length > 0) {
  console.log('\nMissing keys in .env:');
  report.missing.forEach((k) => console.log(`  - ${k}`));
}

if (report.empty.length > 0) {
  console.log('\nEmpty required keys in .env:');
  report.empty.forEach((k) => console.log(`  - ${k}`));
}

if (report.typeErrors.length > 0) {
  console.log('\nType validation errors:');
  report.typeErrors.forEach((err) =>
    console.log(`  - ${err.key}: expected ${err.expected}, got "${err.actual}"`)
  );
}

if (shouldSync && report.missing.length > 0) {
  const toAppend = report.missing.map((k) => `${k}=${exampleMap[k].value}`).join('\n');
  fs.appendFileSync(envPath, `\n${toAppend}\n`);
  console.log(`\n[envguard] Synced ${report.missing.length} missing key(s) into .env.`);
}

if (strictMode || !shouldSync || report.empty.length > 0 || report.typeErrors.length > 0) {
  process.exit(1);
}
