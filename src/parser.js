const fs = require('fs');

/**
 * Parses a .env file into a key-value map and extracts inline rule comments.
 * Supported rules in .env.example: # @required, # @type:number, # @type:url, # @type:boolean
 */
function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return null;

  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split(/\r?\n/);
  const result = {};

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;

    const key = line.slice(0, eqIndex).trim();
    let rest = line.slice(eqIndex + 1).trim();

    let rules = [];
    const commentIndex = rest.indexOf(' #');
    if (commentIndex !== -1) {
      const comment = rest.slice(commentIndex + 2).trim();
      rest = rest.slice(0, commentIndex).trim();
      rules = comment.split(/\s+/).filter((token) => token.startsWith('@'));
    }

    // Strip surrounding quotes if present
    if (
      (rest.startsWith('"') && rest.endsWith('"')) ||
      (rest.startsWith("'") && rest.endsWith("'"))
    ) {
      rest = rest.slice(1, -1);
    }

    result[key] = { value: rest, rules };
  }

  return result;
}

module.exports = { parseEnvFile };
