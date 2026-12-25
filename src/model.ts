// 純邏輯：狀態、範本組合、Markdown 輸出。不依賴 DOM，方便單元測試。
import en from './i18n/en.json';
import zhTW from './i18n/zh-TW.json';
import { COMMON, SECTION_IDS, VENDORS, VENDOR_IDS, type Lang, type SectionId, type VendorId } from './templates';

export type { Lang, SectionId, VendorId };
export { SECTION_IDS, VENDORS, VENDOR_IDS };

export interface Meta {
  changeId: string;
  title: string;
  start: string;
  end: string;
  downtime: string;
  cutoff: string;
}
export type MetaKey = keyof Meta;
export const META_KEYS: MetaKey[] = ['changeId', 'title', 'start', 'end', 'downtime', 'cutoff'];

export interface CustomItem { id: string; section: SectionId; text: string }

export interface State {
  lang: Lang;
  vendors: VendorId[];
  meta: Meta;
  checked: Record<string, boolean>;
  hidden: Record<string, boolean>;
  custom: CustomItem[];
  customSeq: number;
}

export interface RunItem {
  id: string;
  text: string;
  commands: string[];
  custom: boolean;
  vendor: VendorId | 'common' | null;
  checked: boolean;
}

export interface RunGroup { key: string; label: string | null; items: RunItem[] }
export interface RunSection { id: SectionId; index: number; title: string; groups: RunGroup[]; total: number; done: number }

const DICTS: Record<Lang, Record<string, string>> = { en, 'zh-TW': zhTW };

export function tr(lang: Lang, key: string, params: Record<string, string | number> = {}): string {
  const raw = DICTS[lang][key] ?? DICTS.en[key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (_, k: string) => String(params[k] ?? '{' + k + '}'));
}

export function pick(lang: Lang, t: { en: string; zh: string }): string {
  return lang === 'zh-TW' ? t.zh : t.en;
}

export function emptyMeta(): Meta {
  return { changeId: '', title: '', start: '', end: '', downtime: '', cutoff: '' };
}

export function createState(): State {
  return { lang: 'en', vendors: [], meta: emptyMeta(), checked: {}, hidden: {}, custom: [], customSeq: 0 };
}

export const EXAMPLE_META: Meta = {
  changeId: 'CHG-2026-0142',
  title: 'Core switch + perimeter firewall firmware upgrade',
  start: '2026-12-27 02:00 (UTC+8)',
  end: '2026-12-27 05:00 (UTC+8)',
  downtime: '15 min brief failover',
  cutoff: 'T+45 min / 02:45',
};
export const EXAMPLE_VENDORS: VendorId[] = ['cisco', 'fortigate'];

export function loadExample(state: State): void {
  state.meta = { ...EXAMPLE_META };
  state.vendors = [...EXAMPLE_VENDORS];
}

/** 重設資料但保留目前語言。 */
export function resetState(state: State): void {
  const lang = state.lang;
  Object.assign(state, createState(), { lang });
}

export function setLang(state: State, lang: Lang): void {
  state.lang = lang === 'zh-TW' ? 'zh-TW' : 'en';
}

export function toggleVendor(state: State, vendor: VendorId, on?: boolean): void {
  if (!VENDOR_IDS.includes(vendor)) return;
  const has = state.vendors.includes(vendor);
  const want = on ?? !has;
  if (want && !has) state.vendors.push(vendor);
  if (!want && has) state.vendors = state.vendors.filter((v) => v !== vendor);
  state.vendors = VENDOR_IDS.filter((v) => state.vendors.includes(v));
}

export function setChecked(state: State, id: string, value: boolean): void {
  if (value) state.checked[id] = true;
  else delete state.checked[id];
}

export function setHidden(state: State, id: string, value: boolean): void {
  if (value) state.hidden[id] = true;
  else delete state.hidden[id];
}

export function restoreHidden(state: State): void {
  state.hidden = {};
}

export function addCustom(state: State, section: SectionId, text: string): CustomItem | null {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean || !SECTION_IDS.includes(section)) return null;
  state.customSeq += 1;
  const item = { id: 'custom-' + state.customSeq, section, text: clean.slice(0, 500) };
  state.custom.push(item);
  return item;
}

export function deleteCustom(state: State, id: string): boolean {
  const before = state.custom.length;
  state.custom = state.custom.filter((c) => c.id !== id);
  delete state.checked[id];
  return state.custom.length < before;
}

export function buildRunbook(state: State): RunSection[] {
  const lang = state.lang;
  const vendors = VENDORS.filter((v) => state.vendors.includes(v.id));
  return SECTION_IDS.map((sid, i) => {
    const groups: RunGroup[] = [];
    if (vendors.length > 0) {
      const mk = (id: string, text: string, commands: string[] | undefined, vendor: VendorId | 'common'): RunItem => ({
        id, text, commands: commands ?? [], custom: false, vendor, checked: !!state.checked[id],
      });
      const common = COMMON[sid].filter((it) => !state.hidden['common.' + sid + '.' + it.id])
        .map((it) => mk('common.' + sid + '.' + it.id, pick(lang, it.text), it.commands, 'common'));
      if (common.length) groups.push({ key: 'common', label: tr(lang, 'group.common'), items: common });
      for (const v of vendors) {
        const items = v.sections[sid].filter((it) => !state.hidden[v.id + '.' + sid + '.' + it.id])
          .map((it) => mk(v.id + '.' + sid + '.' + it.id, pick(lang, it.text), it.commands, v.id));
        if (items.length) groups.push({ key: v.id, label: pick(lang, v.name), items });
      }
    }
    const custom = state.custom.filter((c) => c.section === sid).map((c): RunItem => ({
      id: c.id, text: c.text, commands: [], custom: true, vendor: null, checked: !!state.checked[c.id],
    }));
    if (custom.length) groups.push({ key: 'custom', label: null, items: custom });
    const all = groups.flatMap((g) => g.items);
    return {
      id: sid, index: i + 1, title: tr(lang, 'section.' + sid), groups,
      total: all.length, done: all.filter((it) => it.checked).length,
    };
  });
}

export function progress(sections: RunSection[]): { done: number; total: number; pct: number } {
  const total = sections.reduce((a, s) => a + s.total, 0);
  const done = sections.reduce((a, s) => a + s.done, 0);
  return { done, total, pct: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export function hiddenCount(state: State): number {
  // 只計算目前所選平台（與共通）中被隱藏的項目
  const prefixes = ['common.', ...state.vendors.map((v) => v + '.')];
  return Object.keys(state.hidden).filter((k) => state.hidden[k] && prefixes.some((p) => k.startsWith(p))).length;
}

function mdEscapeCell(s: string): string {
  return s.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

const FENCE = '```';

export function toMarkdown(state: State): string {
  const lang = state.lang;
  const t = (k: string, p?: Record<string, string | number>) => tr(lang, k, p);
  const m = state.meta;
  const val = (s: string) => (s.trim() ? s.trim() : t('notset'));
  const sections = buildRunbook(state);
  const p = progress(sections);
  const vendors = VENDORS.filter((v) => state.vendors.includes(v.id)).map((v) => pick(lang, v.name));
  const heading = m.title.trim() ? t('md.title') + ' — ' + m.title.trim() : t('md.title');
  const out: string[] = [];
  out.push('# ' + heading, '');
  out.push('| ' + t('md.field') + ' | ' + t('md.value') + ' |', '| --- | --- |');
  out.push('| ' + t('meta.changeId') + ' | ' + mdEscapeCell(val(m.changeId)) + ' |');
  out.push('| ' + t('meta.titleField') + ' | ' + mdEscapeCell(val(m.title)) + ' |');
  out.push('| ' + t('runbook.platforms') + ' | ' + mdEscapeCell(vendors.length ? vendors.join(', ') : t('notset')) + ' |');
  out.push('| ' + t('meta.start') + ' | ' + mdEscapeCell(val(m.start)) + ' |');
  out.push('| ' + t('meta.end') + ' | ' + mdEscapeCell(val(m.end)) + ' |');
  out.push('| ' + t('meta.downtime') + ' | ' + mdEscapeCell(val(m.downtime)) + ' |');
  out.push('| **' + t('meta.cutoff') + '** | **' + mdEscapeCell(m.cutoff.trim() || t('cutoff.unset')) + '** |');
  out.push('| ' + t('md.progress') + ' | ' + p.done + ' / ' + p.total + ' (' + p.pct + '%) |', '');
  out.push('> ⚠️ **' + t('cutoff.label') + ':** ' + (m.cutoff.trim() || t('cutoff.unset')), '');
  if (state.vendors.length === 0 && state.custom.length === 0) {
    out.push('_' + t('runbook.empty') + '_', '');
  }
  for (const s of sections) {
    if (s.total === 0 && state.vendors.length === 0) continue;
    out.push('## ' + s.index + '. ' + s.title + ' (' + s.done + '/' + s.total + ')', '');
    for (const g of s.groups) {
      if (g.label) out.push('### ' + g.label, '');
      for (const it of g.items) {
        out.push('- [' + (it.checked ? 'x' : ' ') + '] ' + it.text + (it.custom ? ' _(' + t('item.custom') + ')_' : ''));
        if (it.commands.length) {
          out.push('', '  ' + FENCE + 'text');
          for (const c of it.commands) out.push('  ' + c);
          out.push('  ' + FENCE, '');
        }
      }
      out.push('');
    }
  }
  out.push('---', '', '_' + t('md.generated') + '_', '');
  return out.join('\n').replace(/\n{3,}/g, '\n\n');
}

export function markdownFilename(state: State): string {
  const id = state.meta.changeId.trim().replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  return id ? 'patch-runbook-' + id + '.md' : 'patch-runbook.md';
}
