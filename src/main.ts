import './style.css';
import {
  META_KEYS, VENDORS, addCustom, buildRunbook, createState, deleteCustom, hiddenCount,
  loadExample, markdownFilename, pick, progress, resetState, restoreHidden, setChecked, setHidden,
  setLang, toMarkdown, toggleVendor, tr, type Lang, type MetaKey, type SectionId, type VendorId,
} from './model';

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;

// 離線版：在任何畫面變動前保存初始 HTML，下載的檔案永遠是乾淨的初始狀態。
const PRISTINE_HTML = '<!doctype html>\n' + document.documentElement.outerHTML;

const state = createState();

function t(key: string, params?: Record<string, string | number>): string {
  return tr(state.lang, key, params);
}

let statusTimer = 0;
function setStatus(key: string, isError = false): void {
  const el = $('status');
  el.textContent = t(key);
  el.classList.toggle('error', isError);
  window.clearTimeout(statusTimer);
  statusTimer = window.setTimeout(() => { el.textContent = ''; }, 6000);
}

function applyStatic(): void {
  document.documentElement.lang = state.lang;
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n ?? ''); });
  document.querySelectorAll<HTMLInputElement>('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh ?? ''); });
  $('lang-en').setAttribute('aria-pressed', String(state.lang === 'en'));
  $('lang-zh').setAttribute('aria-pressed', String(state.lang === 'zh-TW'));
  // 訂閱導流依介面語言切換：繁中 → 方格子中文沙龍；英文 → Substack。
  const isZh = state.lang === 'zh-TW';
  $('cta-subscribe').hidden = isZh;
  $('cta-subscribe-zh').hidden = !isZh;
  const hidden = $('btn-show-hidden');
  const n = hiddenCount(state);
  hidden.hidden = n === 0;
  hidden.textContent = t('btn.showHidden', { n });
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

// ---------- Vendors ----------
function renderVendors(): void {
  const box = $('vendor-list');
  box.textContent = '';
  for (const v of VENDORS) {
    const label = el('label', 'vendor');
    const cb = el('input');
    cb.type = 'checkbox';
    cb.id = 'vendor-' + v.id;
    cb.dataset.vendor = v.id;
    cb.checked = state.vendors.includes(v.id);
    label.append(cb, el('span', undefined, pick(state.lang, v.name)));
    label.classList.toggle('on', cb.checked);
    box.append(label);
  }
}

// ---------- Meta ----------
function syncMetaInputs(): void {
  document.querySelectorAll<HTMLInputElement>('[data-meta]').forEach((inp) => {
    inp.value = state.meta[inp.dataset.meta as MetaKey];
  });
}

// ---------- Runbook ----------
function metaTable(): HTMLElement {
  const wrap = el('div', 'rb-meta');
  const h = el('h2', 'rb-title');
  h.id = 'rb-heading';
  h.textContent = state.meta.title.trim() ? t('runbook.heading') + ' — ' + state.meta.title.trim() : t('runbook.heading');
  wrap.append(h);
  const dl = el('dl', 'meta-list');
  const rows: [string, string][] = [
    ['meta.changeId', state.meta.changeId],
    ['runbook.platforms', VENDORS.filter((v) => state.vendors.includes(v.id)).map((v) => pick(state.lang, v.name)).join(', ')],
    ['meta.start', state.meta.start],
    ['meta.end', state.meta.end],
    ['meta.downtime', state.meta.downtime],
  ];
  for (const [k, v] of rows) {
    const d = el('div', 'meta-row');
    d.append(el('dt', undefined, t(k)), el('dd', undefined, v.trim() || t('notset')));
    dl.append(d);
  }
  wrap.append(dl);
  const cut = el('div', 'cutoff-callout');
  cut.id = 'cutoff-callout';
  cut.append(el('span', 'cutoff-label', '⚠ ' + t('cutoff.label')), el('strong', 'cutoff-value', state.meta.cutoff.trim() || t('cutoff.unset')));
  wrap.append(cut);
  return wrap;
}

function renderRunbook(): void {
  const root = $('runbook');
  root.textContent = '';
  root.append(metaTable());
  const sections = buildRunbook(state);
  if (state.vendors.length === 0 && state.custom.length === 0) {
    root.append(el('p', 'empty', t('runbook.empty')));
  }
  for (const s of sections) {
    const sec = el('section', 'rb-section');
    sec.dataset.section = s.id;
    const head = el('div', 'sec-head');
    head.append(el('h3', undefined, s.index + '. ' + s.title));
    const cnt = el('span', 'sec-count', s.done + ' / ' + s.total);
    cnt.dataset.sectionCount = s.id;
    head.append(cnt);
    sec.append(head);
    for (const g of s.groups) {
      const grp = el('div', 'rb-group');
      grp.dataset.group = g.key;
      if (g.label) grp.append(el('h4', undefined, g.label));
      const ul = el('ul', 'items');
      for (const it of g.items) {
        const li = el('li', 'item' + (it.checked ? ' done' : '') + (it.custom ? ' custom' : ''));
        li.dataset.itemId = it.id;
        const label = el('label', 'item-label');
        const cb = el('input');
        cb.type = 'checkbox';
        cb.checked = it.checked;
        cb.dataset.check = it.id;
        const span = el('span', 'item-text', it.text);
        label.append(cb, span);
        if (it.custom) label.append(el('span', 'tag', t('item.custom')));
        li.append(label);
        const rm = el('button', 'mini no-print', it.custom ? t('item.delete') : t('item.hide'));
        rm.type = 'button';
        if (it.custom) rm.dataset.delete = it.id; else rm.dataset.hide = it.id;
        rm.setAttribute('aria-label', (it.custom ? t('item.delete') : t('item.hide')) + ': ' + it.text);
        li.append(rm);
        if (it.commands.length) {
          const box = el('div', 'cmds');
          const pre = el('pre');
          const code = el('code', undefined, it.commands.join('\n'));
          pre.append(code);
          const cp = el('button', 'mini copy-cmd no-print', t('item.copyCmd'));
          cp.type = 'button';
          cp.dataset.copyCmd = '1';
          box.append(pre, cp);
          li.append(box);
        }
        ul.append(li);
      }
      grp.append(ul);
      sec.append(grp);
    }
    const add = el('div', 'add-item no-print');
    const inp = el('input');
    inp.type = 'text';
    inp.placeholder = t('add.placeholder');
    inp.dataset.addInput = s.id;
    inp.setAttribute('aria-label', t('add.placeholder') + ' ' + s.title);
    const btn = el('button', 'secondary', t('add.button'));
    btn.type = 'button';
    btn.dataset.add = s.id;
    add.append(inp, btn);
    sec.append(add);
    root.append(sec);
  }
  updateProgress();
  $('md-preview').textContent = toMarkdown(state);
}

function updateProgress(): void {
  const sections = buildRunbook(state);
  const p = progress(sections);
  $('progress-text').textContent = p.done + ' / ' + p.total + ' (' + p.pct + '%)';
  $('progress-fill').style.width = p.pct + '%';
  $('progress-bar').setAttribute('aria-valuenow', String(p.pct));
  for (const s of sections) {
    const c = document.querySelector<HTMLElement>('[data-section-count="' + s.id + '"]');
    if (c) c.textContent = s.done + ' / ' + s.total;
  }
}

function renderAll(): void {
  applyStatic();
  renderVendors();
  syncMetaInputs();
  renderRunbook();
}

// ---------- Clipboard / download ----------
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* 改用備援方式 */ }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.append(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  return ok;
}

function download(name: string, text: string, mime: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function selectPreview(): void {
  const det = document.querySelector<HTMLDetailsElement>('.md-preview');
  if (det) det.open = true;
  const pre = $('md-preview');
  const range = document.createRange();
  range.selectNodeContents(pre);
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
}

// ---------- Events ----------
$('vendor-list').addEventListener('change', (e) => {
  const cb = e.target as HTMLInputElement;
  if (!cb.dataset.vendor) return;
  toggleVendor(state, cb.dataset.vendor as VendorId, cb.checked);
  cb.closest('label')?.classList.toggle('on', cb.checked);
  applyStatic();
  renderRunbook();
});

document.querySelectorAll<HTMLInputElement>('[data-meta]').forEach((inp) => {
  inp.addEventListener('input', () => {
    state.meta[inp.dataset.meta as MetaKey] = inp.value;
    renderRunbook();
  });
});

$('runbook').addEventListener('change', (e) => {
  const cb = e.target as HTMLInputElement;
  if (!cb.dataset.check) return;
  setChecked(state, cb.dataset.check, cb.checked);
  cb.closest('li')?.classList.toggle('done', cb.checked);
  updateProgress();
  $('md-preview').textContent = toMarkdown(state);
});

function submitAdd(section: SectionId): void {
  const inp = document.querySelector<HTMLInputElement>('[data-add-input="' + section + '"]');
  if (!inp) return;
  const added = addCustom(state, section, inp.value);
  if (!added) return;
  renderRunbook();
  document.querySelector<HTMLInputElement>('[data-add-input="' + section + '"]')?.focus();
}

$('runbook').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button');
  if (!b) return;
  if (b.dataset.delete) { deleteCustom(state, b.dataset.delete); renderRunbook(); return; }
  if (b.dataset.hide) { setHidden(state, b.dataset.hide, true); applyStatic(); renderRunbook(); return; }
  if (b.dataset.add) { submitAdd(b.dataset.add as SectionId); return; }
  if (b.dataset.copyCmd) {
    const code = b.parentElement?.querySelector('code')?.textContent ?? '';
    void copyText(code).then((ok) => { if (ok) { b.textContent = t('item.cmdCopied'); window.setTimeout(() => { b.textContent = t('item.copyCmd'); }, 1500); } });
  }
});

$('runbook').addEventListener('keydown', (e) => {
  const inp = e.target as HTMLInputElement;
  if (e.key === 'Enter' && inp.dataset?.addInput) {
    e.preventDefault();
    submitAdd(inp.dataset.addInput as SectionId);
  }
});

document.querySelectorAll<HTMLButtonElement>('.lang button').forEach((b) => {
  b.addEventListener('click', () => {
    setLang(state, (b.dataset.lang ?? 'en') as Lang);
    $('status').textContent = '';
    renderAll();
  });
});

$('btn-example').addEventListener('click', () => {
  loadExample(state);
  renderAll();
  setStatus('status.example');
});

$('btn-reset').addEventListener('click', () => {
  const dirty = state.vendors.length || state.custom.length || Object.keys(state.checked).length || META_KEYS.some((k) => state.meta[k]);
  if (dirty && !window.confirm(t('confirm.reset'))) return;
  resetState(state);
  renderAll();
  setStatus('status.reset');
});

$('btn-show-hidden').addEventListener('click', () => {
  restoreHidden(state);
  applyStatic();
  renderRunbook();
});

$('btn-copy-md').addEventListener('click', () => {
  void copyText(toMarkdown(state)).then((ok) => {
    if (ok) setStatus('status.copied');
    else { selectPreview(); setStatus('status.copyFailed', true); }
  });
});

$('btn-download-md').addEventListener('click', () => {
  download(markdownFilename(state), toMarkdown(state), 'text/markdown;charset=utf-8');
  setStatus('status.mdDownloaded');
});

$('btn-print').addEventListener('click', () => window.print());

$('btn-download-offline').addEventListener('click', () => {
  download('patch-runbook-offline.html', PRISTINE_HTML, 'text/html;charset=utf-8');
  setStatus('status.offlineDownloaded');
});

renderAll();
