#!/usr/bin/env node
// 零外連靜態檢查：掃描 dist/ 內所有檔案，確認沒有外部 CDN、字型、追蹤腳本或網路請求 API。
// 用法：node scripts/check-no-external.mjs [dist 目錄，預設 dist]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// XML 命名空間識別字串（非網路請求），允許出現。
const NAMESPACE_ALLOWLIST = [
  'http://www.w3.org/2000/svg',
  'http://www.w3.org/1999/xhtml',
  'http://www.w3.org/1998/Math/MathML',
  'http://www.w3.org/1999/xlink',
];

// 僅允許使用者主動點擊的純外部連結（必須位於 <a ... href="..."> 且不觸發任何自動請求）。
const OUTBOUND_LINK_ALLOWLIST = [
  'https://netopsweekly.substack.com/subscribe?utm_source=patch-runbook&utm_medium=tool',
  'https://vocus.cc/salon/netopsweekly',
  'https://net-redact.pages.dev',
];

function isAllowedAnchorHref(text, index, url) {
  const raw = url;
  url = url.replace(/&amp;/g, '&');
  if (!OUTBOUND_LINK_ALLOWLIST.includes(url)) return false;
  const before = text.slice(Math.max(0, index - 300), index);
  const after = text.slice(index + raw.length, index + raw.length + 1);
  if (after !== '"' && after !== "'") return false;
  if (!/<a\b[^>]*\bhref=["']$/i.test(before)) return false;
  const tagStart = before.lastIndexOf('<a');
  const tagEnd = text.indexOf('>', index + raw.length);
  const tag = text.slice(tagStart, tagEnd);
  return /\brel=["']noopener noreferrer["']/.test(tag);
}

const PATTERNS = [
  ['http(s) URL', /https?:\/\/[^\s"'`<>)\\]+/gi],
  ['protocol-relative URL', /(?:src|href|action|poster|srcset)\s*=\s*["']?\/\/[^\s"'>]+/gi],
  ['external script/link tag', /<(?:script|link|img|iframe|embed|object|source|audio|video)\b[^>]*\b(?:src|href|data)\s*=\s*["']?(?!data:|#)[^\s"'>]+/gi],
  ['css @import', /@import\b/gi],
  ['css url() (non-data)', /(?<![A-Za-z0-9_$.])url\(\s*["']?(?!data:|#)[^)]+\)/gi],
  ['fetch()', /\bfetch\s*\(/g],
  ['XMLHttpRequest', /\bXMLHttpRequest\b/g],
  ['WebSocket', /\bWebSocket\b/g],
  ['EventSource', /\bEventSource\b/g],
  ['sendBeacon', /\bsendBeacon\b/g],
  ['importScripts', /\bimportScripts\b/g],
  ['Worker', /\bnew\s+(?:Shared)?Worker\s*\(/g],
  ['dynamic import()', /\bimport\s*\(\s*["'`]/g],
  ['service worker', /\bserviceWorker\b/g],
];

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

/** @returns {{files: string[], violations: {file: string, rule: string, match: string}[], allowedNamespaces: number}} */
export function scanDir(dir) {
  const files = walk(dir);
  const violations = [];
  let allowedNamespaces = 0;
  let allowedOutboundLinks = 0;
  for (const file of files) {
    if (!/\.(html?|js|mjs|css|json|svg|txt)$/i.test(file)) {
      violations.push({ file, rule: 'unexpected file type in dist', match: file });
      continue;
    }
    const text = readFileSync(file, 'utf8');
    for (const [rule, re] of PATTERNS) {
      for (const m of text.matchAll(re)) {
        if (rule === 'http(s) URL' && NAMESPACE_ALLOWLIST.some((ns) => m[0].startsWith(ns))) {
          allowedNamespaces += 1;
          continue;
        }
        if (rule === 'http(s) URL' && isAllowedAnchorHref(text, m.index ?? 0, m[0])) {
          allowedOutboundLinks += 1;
          continue;
        }
        violations.push({ file, rule, match: m[0].slice(0, 120) });
      }
    }
    if (/\.html?$/i.test(file)) {
      const csp = text.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)"/i);
      if (!csp) violations.push({ file, rule: 'missing CSP meta', match: '' });
      else {
        for (const need of ["default-src 'none'", "connect-src 'none'", "form-action 'none'", "base-uri 'none'"]) {
          if (!csp[1].includes(need)) violations.push({ file, rule: 'CSP missing directive', match: need });
        }
        // 本專案規格指定 script-src/style-src 使用 'unsafe-inline'（單檔內嵌），其餘來源仍禁止。
        for (const bad of ["'unsafe-eval'", 'http:', 'https:', '*']) {
          if (csp[1].split(/[\s;]+/).includes(bad)) violations.push({ file, rule: 'CSP too permissive', match: bad });
        }
      }
    }
  }
  return { files, violations, allowedNamespaces, allowedOutboundLinks };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const dir = resolve(process.argv[2] ?? 'dist');
  let report;
  try {
    report = scanDir(dir);
  } catch (e) {
    console.error(`Cannot scan ${dir}: ${e.message}. Run "npm run build" first.`);
    process.exit(2);
  }
  console.log(`Scanned ${report.files.length} file(s) in ${dir}`);
  for (const f of report.files) console.log(`  - ${f} (${statSync(f).size} bytes)`);
  if (report.allowedNamespaces > 0) {
    console.log(`Allowed XML namespace identifiers (not requests): ${report.allowedNamespaces}`);
  }
  if (report.allowedOutboundLinks > 0) {
    console.log(`Allowed passive outbound CTA link(s) (<a href>, not auto-fetched): ${report.allowedOutboundLinks}`);
  }
  if (report.violations.length > 0) {
    console.error(`FAIL: ${report.violations.length} external reference(s) found`);
    for (const v of report.violations) console.error(`  [${v.rule}] ${v.file}: ${v.match}`);
    process.exit(1);
  }
  console.log('PASS: 0 external references');
}
