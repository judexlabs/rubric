import fs from 'node:fs';
import path from 'node:path';
import { renderLlmsTxt } from '../app/src/catalog/markdown.ts';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const LLMS_TXT_PATH = path.join(REPO_ROOT, 'llms.txt');

const content = renderLlmsTxt();
fs.writeFileSync(LLMS_TXT_PATH, content, 'utf8');

const lineCount = content.split('\n').length;
console.log(`Synced llms.txt (${lineCount} lines)`);
