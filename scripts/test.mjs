import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const directory = new URL('../tests/', import.meta.url);
const tests = readdirSync(directory).filter(file => file.endsWith('.test.js'))
  .map(file => fileURLToPath(new URL(file, directory)));
const result = spawnSync(process.execPath, ['--test', ...process.argv.slice(2), ...tests], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
