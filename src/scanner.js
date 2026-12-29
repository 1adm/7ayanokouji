const fs = require('fs');
const path = require('path');

/**
 * Checks whether .env is properly ignored in .gitignore to prevent accidental secret leaks.
 */
function checkGitignore(cwd) {
  const gitignorePath = path.resolve(cwd, '.gitignore');
  if (!fs.existsSync(gitignorePath)) {
    return { safe: false, reason: 'No .gitignore file found in project root.' };
  }

  const lines = fs
    .readFileSync(gitignorePath, 'utf-8')
    .split(/\r?\n/)
    .map((l) => l.trim());

  const ignoresEnv = lines.some((l) => l === '.env' || l === '.env*' || l === '*.env');
  if (!ignoresEnv) {
    return { safe: false, reason: '.env is not listed in .gitignore (risk of leaking secrets).' };
  }

  return { safe: true };
}

module.exports = { checkGitignore };
