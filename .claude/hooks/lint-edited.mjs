/**
 * PostToolUse(Write|Edit) hook: eslint --fix the edited file so lint/format
 * issues are caught and fixed right after an edit. Only touches TS/JS source
 * under src/tests/e2e/scripts; every other path returns instantly (free).
 * Never blocks the turn — exits 0; surfaces any unfixable errors as a
 * systemMessage so they are visible without stopping work.
 */
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

let file;
try {
  file = JSON.parse(readFileSync(0, 'utf8'))?.tool_input?.file_path;
} catch {
  process.exit(0);
}

const isSource =
  typeof file === 'string' &&
  /\.(ts|tsx|mjs)$/.test(file) &&
  /[\\/](src|tests|e2e|scripts)[\\/]/.test(file);
if (!isSource) {
  process.exit(0);
}

const result = spawnSync('npx', ['eslint', '--fix', file], {
  encoding: 'utf8',
  shell: true,
});
const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim();
if (result.status && output) {
  const tail = output.split('\n').filter(Boolean).slice(-6).join(' | ');
  process.stdout.write(JSON.stringify({ systemMessage: `eslint: ${tail}` }));
}
process.exit(0);
