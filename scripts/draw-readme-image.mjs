#!/usr/bin/env node
/**
 * Draws the picture in README.md from a real audit.
 *
 * It makes the booking example of the README in a temporary folder, audits it with the
 * built server and writes what a client gets back to assets/audit.svg and
 * assets/audit-light.svg. Run `npm run build` first, then:
 *
 *   node scripts/draw-readme-image.mjs
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const COLUMNS = 92;
const CELL = 8.4;
const LINE = 21;
const PAD = 24;

// The text roles of the AraneaDev colours, on the page background of each appearance.
const LOOKS = {
  'audit.svg': {
    page: '#08090b', line: '#333b43', text: '#edf3f6', quiet: '#8b96a6', accent: '#3bff9e', wrong: '#ff6b80',
  },
  'audit-light.svg': {
    page: '#fbfcfd', line: '#c5cfd5', text: '#08090b', quiet: '#5a6572', accent: '#00744a', wrong: '#ab2b3f',
  },
};

async function audit() {
  const project = mkdtempSync(join(tmpdir(), 'tickets-'));
  try {
    mkdirSync(join(project, 'src'));
    writeFileSync(join(project, 'package.json'), '{ "name": "tickets", "private": true, "type": "module" }\n');
    writeFileSync(join(project, 'src/tickets.ts'), 'export function canBook(seats: number) {\n  return seats > 0\n}');
    writeFileSync(
      join(project, 'src/tickets.test.ts'),
      `import { expect, test } from 'vitest'
import { canBook } from './tickets'

test('books only when there is a seat', () => {
  expect(canBook(1)).toBe(true)
  expect(canBook(-1)).toBe(false)
})
`,
    );
    const { devDependencies } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    const tools = ['@stryker-mutator/core', '@stryker-mutator/vitest-runner', 'typescript', 'vitest'];
    execFileSync('npm', ['install', '--save-dev', ...tools.map((name) => `${name}@${devDependencies[name]}`)], {
      cwd: project,
      stdio: 'ignore',
    });
    execFileSync('git', ['init', '-q', project]);

    const client = new Client({ name: 'readme-image', version: '1.0.0' });
    await client.connect(
      new StdioClientTransport({ command: process.execPath, args: [join(root, 'build/index.js')], cwd: project, stderr: 'ignore' }),
    );
    try {
      const { content, isError } = await client.callTool({
        name: 'audit_code_resilience',
        arguments: { filePath: 'src/tickets.ts', outputFormat: 'text' },
      });
      const text = content.map((part) => part.text ?? '').join('\n');
      if (isError || !text.includes('Survivors')) throw new Error(`The audit found no survivor:\n${text}`);
      return text;
    } finally {
      await client.close();
    }
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
}

/** Breaks a line at a space, and indents the rest as far as the line itself. */
function wrap(line) {
  const indent = ' '.repeat(/^\s*(?:\w+: )?/.exec(line)[0].length);
  const lines = [];
  let rest = line;
  while (rest.length > COLUMNS) {
    const at = rest.lastIndexOf(' ', COLUMNS);
    lines.push(rest.slice(0, at));
    rest = indent + rest.slice(at + 1);
  }
  return [...lines, rest];
}

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function roleOf(line) {
  if (line.startsWith('›') || line.startsWith('Mutation score')) return 'accent';
  if (/^\s+\d+: \[/.test(line)) return 'wrong';
  return /^\s{4}/.test(line) ? 'quiet' : 'text';
}

function draw(lines, look) {
  const width = COLUMNS * CELL + 2 * PAD;
  const height = lines.length * LINE + 2 * PAD;
  const rows = lines.map(({ text, role }, index) => {
    const start = text.length - text.trimStart().length;
    const words = text.trim();
    if (words === '') return '';
    // The length is given, so another fixed-width font keeps the same columns.
    return `  <text xml:space="preserve" x="${(PAD + start * CELL).toFixed(1)}" y="${PAD + index * LINE + 15}" textLength="${(words.length * CELL).toFixed(1)}" fill="${look[role]}">${escape(words)}</text>\n`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width.toFixed(1)} ${height}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, 'DejaVu Sans Mono', monospace" font-size="14">
  <title>An audit of src/tickets.ts by Chaos-MCP</title>
  <rect x=".5" y=".5" width="${(width - 1).toFixed(1)}" height="${height - 1}" rx="8" fill="${look.page}" stroke="${look.line}"/>
${rows.join('')}</svg>
`;
}

const report = (await audit())
  .split('\n')
  // The free memory of the machine that drew the picture says nothing about the audit.
  .filter((line) => !line.startsWith('Resources:'));
const lines = ['› audit_code_resilience {"filePath":"src/tickets.ts","outputFormat":"text"}', '', ...report]
  .flatMap((line) => wrap(line.trimEnd()).map((text) => ({ text, role: roleOf(line) })));
for (const [file, look] of Object.entries(LOOKS)) writeFileSync(join(root, 'assets', file), draw(lines, look));
console.log(`Drew ${Object.keys(LOOKS).join(' and ')} from ${report.length} lines.`);
