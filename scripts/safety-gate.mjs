import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');
const PUBLIC_DIR = path.join(ROOT, 'public');
const BROADCASTS_PATH = path.join(SRC_DIR, 'data', 'broadcasts.json');
const MAX_IMAGE_BYTES = 307_200; // 300 KB

const failures = [];

function fail(check, detail) {
  failures.push(`[${check}] ${detail}`);
}

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

// 1. Secrets / Keys / Sensitive Files
try {
  const tracked = execSync('git ls-files', { cwd: ROOT, encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean);
  for (const file of tracked) {
    if (path.basename(file).startsWith('.env')) {
      fail('SECRETS_ENV', `Sensitive .env file is tracked by git: ${file}`);
    }
  }
  const staged = execSync('git diff --cached --name-only', { cwd: ROOT, encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean);
  for (const file of staged) {
    if (path.basename(file).startsWith('.env')) {
      fail('SECRETS_ENV', `Sensitive .env file is staged for commit: ${file}`);
    }
  }
} catch {
  // Ignore if not a git repo yet
}

for (const file of walkFiles(PUBLIC_DIR)) {
  if (path.basename(file).startsWith('.env')) {
    fail('SECRETS_ENV', `Sensitive .env file found in public/: ${path.relative(ROOT, file)}`);
  }
}

const SECRET_PATTERNS = [
  { name: 'service_role', regex: /service_role/i },
  { name: 'SUPABASE_SERVICE', regex: /SUPABASE_SERVICE/i },
  { name: 'hq.hornbillaistudio.in', regex: /hq\.hornbillaistudio\.in/i },
  { name: 'Google API Key', regex: /AIza[0-9A-Za-z_-]{35}/ },
  { name: 'GitHub Token', regex: /gh[pousr]_[0-9A-Za-z]{20,}/ },
  { name: 'Secret Key Prefix', regex: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: 'Supabase Secret Key', regex: /sb_secret_[A-Za-z0-9_-]{10,}/ },
];

const TEXT_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.json', '.html', '.css', '.txt', '.xml', '.md']);

for (const dir of [SRC_DIR, PUBLIC_DIR]) {
  for (const file of walkFiles(dir)) {
    const ext = path.extname(file).toLowerCase();
    if (!TEXT_EXTS.has(ext)) continue;
    const content = fs.readFileSync(file, 'utf8');
    for (const pat of SECRET_PATTERNS) {
      if (pat.regex.test(content)) {
        fail('SECRETS_PATTERN', `${pat.name} detected in ${path.relative(ROOT, file)}`);
      }
    }
  }
}

// 2. PII Redaction in src/data/broadcasts.json
if (!fs.existsSync(BROADCASTS_PATH)) {
  fail('PII_MISSING', 'src/data/broadcasts.json is missing.');
} else {
  const raw = fs.readFileSync(BROADCASTS_PATH, 'utf8');
  if (/\b[6-9]\d{9}\b/.test(raw) || /\b\d{10}\b/.test(raw)) {
    fail('PII_PHONE', 'Raw 10-digit phone number detected in src/data/broadcasts.json.');
  }
  if (/[a-zA-Z0-9._%+-]+@gmail\.com/i.test(raw)) {
    fail('PII_GMAIL', 'Personal Gmail address detected in src/data/broadcasts.json.');
  }
}

// 3. Image Cap (< 300 KB = 307,200 bytes)
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.avif', '.ico']);
for (const dir of [SRC_DIR, PUBLIC_DIR]) {
  for (const file of walkFiles(dir)) {
    const ext = path.extname(file).toLowerCase();
    if (!IMAGE_EXTS.has(ext)) continue;
    const size = fs.statSync(file).size;
    if (size >= MAX_IMAGE_BYTES) {
      fail(
        'IMAGE_CAP',
        `Image >= 300 KB (${size} bytes): ${path.relative(ROOT, file)}`
      );
    }
  }
}

// 4. SEO Non-Duplication (/villages, /calendar, /ilp)
const FORBIDDEN_SEO_ROUTES = [/\/villages\b/i, /\/calendar\b/i, /\/ilp\b/i];
for (const dir of [SRC_DIR, PUBLIC_DIR]) {
  for (const file of walkFiles(dir)) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    for (const rx of FORBIDDEN_SEO_ROUTES) {
      if (rx.test(rel)) {
        fail('SEO_DUPLICATION', `Forbidden SEO path in filename: ${rel}`);
      }
    }
    const ext = path.extname(file).toLowerCase();
    if (!TEXT_EXTS.has(ext)) continue;
    const content = fs.readFileSync(file, 'utf8');
    for (const rx of FORBIDDEN_SEO_ROUTES) {
      if (rx.test(content)) {
        fail('SEO_DUPLICATION', `Forbidden SEO route (${rx}) referenced in ${rel}`);
      }
    }
  }
}

// 5. Founder Approval Gate on src/data/broadcasts.json
if (fs.existsSync(BROADCASTS_PATH)) {
  try {
    const items = JSON.parse(fs.readFileSync(BROADCASTS_PATH, 'utf8'));
    if (!Array.isArray(items) || items.length === 0) {
      fail('FOUNDER_APPROVAL', 'src/data/broadcasts.json must be a non-empty JSON array.');
    } else {
      items.forEach((item, idx) => {
        if (item?.founderApproved !== true) {
          fail(
            'FOUNDER_APPROVAL',
            `Broadcast index ${idx} (${item?.id || 'unknown'}) missing founderApproved === true.`
          );
        }
        if (typeof item?.decisionId !== 'string' || item.decisionId.trim().length === 0) {
          fail(
            'FOUNDER_APPROVAL',
            `Broadcast index ${idx} (${item?.id || 'unknown'}) missing non-empty decisionId.`
          );
        }
      });
    }
  } catch (err) {
    fail('FOUNDER_APPROVAL', `Invalid JSON in src/data/broadcasts.json: ${err.message}`);
  }
}

// 6. Dependency Audit Gate (zero high/critical production vulnerabilities)
try {
  execSync('npm audit --omit=dev --audit-level=high', {
    cwd: ROOT,
    stdio: 'pipe',
    encoding: 'utf8',
  });
} catch (err) {
  const out = (err.stdout || '') + '\n' + (err.stderr || '');
  fail('DEPENDENCY_AUDIT', `npm audit --omit=dev --audit-level=high failed:\n${out.trim()}`);
}

if (failures.length > 0) {
  console.error('\n❌ DOMINION SKY FAIL-CLOSED SAFETY GATE FAILED:\n');
  for (const f of failures) {
    console.error(`  • ${f}`);
  }
  console.error('');
  process.exit(1);
}

console.log('✅ DOMINION SKY Safety Gate passed (all 6 checks green).');
