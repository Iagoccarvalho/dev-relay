#!/usr/bin/env node
// Validator for dev-relay skills: frontmatter, structure, portability, vocabulary, and references.
// Usage: node scripts/validate-skills.mjs [skills-root-dir]
// Exits with code 1 on error. Warnings do not fail validation.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '..'));
const PROTOCOL = 'relay-0-protocol';
const STAGE_RE = /^relay-[1-5]-[a-z0-9-]+$/;
const LINE_LIMITS = { stage: 260, protocol: 500 };
const EXTRA_DOCS = ['README.md', 'CHANGELOG.md'];

const REQUIRED_IN_STAGE = ['$ARGUMENTS', PROTOCOL, '## Contract', '## Success Criteria', '## Procedure'];

// Stack- and framework-specific terms forbidden inside skills to keep dev-relay stack-agnostic.
const FORBIDDEN_TERMS = [
  'nestjs', 'prisma', 'typeorm', 'jest', 'vitest', 'pnpm', 'yarn', 'npm', 'npx',
  'react', 'angular', 'vue', 'svelte', 'nextjs', 'django', 'flask', 'fastapi',
  'spring', 'dotnet', 'rails', 'laravel', 'kafka', 'rabbitmq',
  'postgres', 'postgresql', 'mysql', 'mongodb', 'redis',
  'typescript', 'javascript', 'python', 'golang', 'rust',
];

const ARTIFACTS = new Set([
  '00-INDEX', '00-discovery-report', '00-audit-report', '01-spec',
  '02-plan', '03-decision-sheet', '04-approved-scope',
  '05-implementation-log', '06-validation-input', '07-validation-report', '08-executive-summary',
]);

// Uppercase tokens that are not states: artifact names, ID prefixes (P§15), and git refs.
const ALLOWED_TOKENS = new Set([
  'HEAD', 'INDEX', 'DECISIONS', 'DISCOVERY_REPORT', 'AUDIT_REPORT', 'SPEC',
  'PLAN', 'DECISION_SHEET', 'APPROVED_SCOPE', 'IMPLEMENTATION_LOG',
  'VALIDATION_INPUT', 'VALIDATION_REPORT', 'EXECUTIVE_SUMMARY',
  'AC', 'ACD', 'FND', 'NC', 'BR', 'KC', 'FC', 'WRK', 'NFR', 'PR', 'API', 'SQL',
  'URL', 'ID', 'PII', 'SHA', 'MCP', 'XSS', 'CSRF', 'CI', 'NOT_PROVIDED', 'STOP',
]);

const errors = [];
const warnings = [];
const err = (file, line, msg) => errors.push({ file, line, msg });
const warn = (file, line, msg) => warnings.push({ file, line, msg });

const read = (p) => readFileSync(p, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;
const countLines = (text) => text.replace(/\n$/, '').split('\n').length;

function regions(text, name) {
  const re = new RegExp(`<!-- ${name}:start -->[\\s\\S]*?<!-- ${name}:end -->`, 'g');
  return [...text.matchAll(re)].map((m) => [m.index, m.index + m[0].length]);
}
const inside = (ranges, idx) => ranges.some(([start, end]) => idx >= start && idx < end);

function parseFrontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!m) return null;
  const fields = {};
  for (const line of m[1].split('\n')) {
    const c = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (c) fields[c[1]] = c[2].trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  return fields;
}

const folders = readdirSync(ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(ROOT, d.name, 'SKILL.md')))
  .map((d) => d.name)
  .sort();
const skills = new Set(folders);

const protocolText = skills.has(PROTOCOL) ? read(join(ROOT, PROTOCOL, 'SKILL.md')) : '';
if (!protocolText) err(`${PROTOCOL}/SKILL.md`, 0, 'protocol skill missing');

const vocab = new Set();
for (const [start, end] of regions(protocolText, 'vocab')) {
  for (const m of protocolText.slice(start, end).matchAll(/`([^`\n]+)`/g)) vocab.add(m[1]);
}
if (protocolText && vocab.size === 0) {
  err(`${PROTOCOL}/SKILL.md`, 0, '<!-- vocab:start/end --> region missing or empty');
}
const protocolSections = new Set([...protocolText.matchAll(/^## (\d+)\./gm)].map((m) => m[1]));

function checkFrontmatter(rel, folder, text) {
  const fm = parseFrontmatter(text);
  if (!fm) return err(rel, 1, 'missing YAML frontmatter');
  const { name, description } = fm;
  if (name !== folder) err(rel, 1, `name "${name ?? ''}" does not match folder "${folder}"`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name ?? '') || name.length > 64) {
    err(rel, 1, 'name must be kebab-case, max 64 chars');
  }
  if (!description || /^[>|]/.test(description)) err(rel, 1, 'missing or multiline description');
  else if ([...description].length > 1024) err(rel, 1, `description has ${[...description].length} chars (max 1024)`);

  if (folder === PROTOCOL) {
    if (fm['user-invocable'] !== 'false') err(rel, 1, 'protocol must set user-invocable: false');
  } else if (fm['user-invocable'] === 'false') {
    err(rel, 1, 'stage skill with user-invocable: false cannot be invoked directly');
  }
}

function checkPortability(rel, text) {
  for (const term of FORBIDDEN_TERMS) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}_])${term}(?![\\p{L}\\p{N}_])`, 'giu');
    for (const m of text.matchAll(re)) {
      err(rel, lineOf(text, m.index), `stack-specific term forbidden: "${m[0]}"`);
    }
  }
  const absPath = /(?<![\p{L}\p{N}])[A-Za-z]:[\\/]|(?<![\w.~])\/(?:Users|home|root)\/[^\s`)]*/gu;
  for (const m of text.matchAll(absPath)) {
    err(rel, lineOf(text, m.index), `absolute path forbidden: "${m[0]}"`);
  }
}

function checkReferences(rel, text) {
  for (const m of text.matchAll(/(?<![\w-])relay-[0-5]-[a-z0-9]+(?:-[a-z0-9]+)*/g)) {
    if (!skills.has(m[0])) err(rel, lineOf(text, m.index), `unknown skill: "${m[0]}"`);
  }
  for (const m of text.matchAll(/(?<![\w-])(0\d-[A-Za-z0-9-]+)\.md/g)) {
    if (!ARTIFACTS.has(m[1])) err(rel, lineOf(text, m.index), `unknown artifact: "${m[0]}"`);
  }
  for (const m of text.matchAll(/P§(\d+)/g)) {
    if (!protocolSections.has(m[1])) err(rel, lineOf(text, m.index), `unknown protocol section: "${m[0]}"`);
  }
}

function checkVocabulary(rel, text, ignore) {
  const verify = (token, idx) => {
    if (!/^[A-Z][A-Z_]+$/.test(token) || ALLOWED_TOKENS.has(token) || vocab.has(token)) return;
    err(rel, lineOf(text, idx), `state outside protocol vocabulary (P§5): "${token}"`);
  };
  for (const m of text.matchAll(/`([^`\n]+)`/g)) {
    if (!inside(ignore, m.index)) verify(m[1], m.index);
  }
  for (const m of text.matchAll(/^[ \t]*(?:status|verdict):[ \t]*([^#\n]*)/gm)) {
    if (inside(ignore, m.index)) continue;
    for (const t of m[1].matchAll(/[A-Z][A-Z_]+/g)) verify(t[0], m.index);
  }
}

for (const folder of folders) {
  const rel = `${folder}/SKILL.md`;
  const text = read(join(ROOT, folder, 'SKILL.md'));
  const isProtocol = folder === PROTOCOL;

  checkFrontmatter(rel, folder, text);
  checkPortability(rel, text);
  checkReferences(rel, text);
  checkVocabulary(rel, text, regions(text, 'vocab'));

  if (!isProtocol && !STAGE_RE.test(folder)) warn(rel, 0, 'folder outside relay-<stage>-<name> pattern');
  if (!isProtocol) {
    for (const req of REQUIRED_IN_STAGE) {
      if (!text.includes(req)) err(rel, 0, `missing required section/token: "${req}"`);
    }
    if (/id_rsa|\.git-credentials/.test(text)) {
      warn(rel, 0, 'duplicates prohibited files list; cite P§12 instead');
    }
  }

  const lines = countLines(text);
  const limit = isProtocol ? LINE_LIMITS.protocol : LINE_LIMITS.stage;
  if (lines > limit) warn(rel, 0, `${lines} lines (recommended max: ${limit})`);
}

for (const doc of EXTRA_DOCS) {
  const p = join(ROOT, doc);
  if (!existsSync(p)) continue;
  const text = read(p);
  checkPortability(doc, text);
  checkReferences(doc, text);
}

const fmt = ({ file, line, msg }) => `${file}${line ? `:${line}` : ''}  ${msg}`;
for (const e of errors) console.log(`ERROR  ${fmt(e)}`);
for (const w of warnings) console.log(`WARN   ${fmt(w)}`);
console.log(`\n${folders.length} skills checked: ${errors.length} error(s), ${warnings.length} warning(s).`);
process.exitCode = errors.length ? 1 : 0;
