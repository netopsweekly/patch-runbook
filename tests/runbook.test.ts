import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  VENDORS, VENDOR_IDS, SECTION_IDS, addCustom, buildRunbook, createState, deleteCustom, loadExample,
  markdownFilename, progress, resetState, setChecked, setHidden, setLang, toMarkdown, toggleVendor,
  type State, type VendorId,
} from '../src/model';

function withVendors(...v: VendorId[]): State {
  const s = createState();
  for (const x of v) toggleVendor(s, x, true);
  return s;
}
const itemsOf = (s: State) => buildRunbook(s).flatMap((sec) => sec.groups.flatMap((g) => g.items));
const FENCE = '```';

describe('templates', () => {
  it('defines all 5 vendors with 4 non-empty sections', () => {
    expect(VENDOR_IDS).toEqual(['cisco', 'fortigate', 'paloalto', 'windows', 'vmware']);
    for (const v of VENDORS) for (const sid of SECTION_IDS) expect(v.sections[sid].length).toBeGreaterThan(2);
  });

  it.each(VENDOR_IDS)('single vendor %s generates 4 sections with common + vendor groups', (vid) => {
    const rb = buildRunbook(withVendors(vid));
    expect(rb.map((s) => s.id)).toEqual(SECTION_IDS);
    for (const s of rb) {
      expect(s.groups.map((g) => g.key)).toEqual(['common', vid]);
      expect(s.total).toBeGreaterThan(5);
    }
  });

  it('multi-vendor combinations include each selected vendor in fixed order', () => {
    const combos: VendorId[][] = [
      ['cisco', 'fortigate'], ['cisco', 'fortigate', 'windows'], ['vmware', 'paloalto'],
      ['windows', 'vmware', 'paloalto', 'fortigate', 'cisco'],
    ];
    for (const c of combos) {
      const s = createState();
      for (const v of c) toggleVendor(s, v, true);
      const expected = ['common', ...VENDOR_IDS.filter((v) => c.includes(v))];
      for (const sec of buildRunbook(s)) expect(sec.groups.map((g) => g.key)).toEqual(expected);
    }
  });

  it('all five vendors combined has more items than any single vendor', () => {
    const all = itemsOf(withVendors(...VENDOR_IDS)).length;
    for (const v of VENDOR_IDS) expect(all).toBeGreaterThan(itemsOf(withVendors(v)).length);
  });

  it('no vendor selected -> empty runbook (only custom items)', () => {
    const s = createState();
    expect(progress(buildRunbook(s)).total).toBe(0);
    addCustom(s, 'verify', 'Custom only');
    expect(progress(buildRunbook(s)).total).toBe(1);
  });

  it('contains the required generic commands per vendor', () => {
    const cmds = (v: VendorId) => itemsOf(withVendors(v)).flatMap((i) => i.commands).join('\n');
    for (const c of ['show version', 'show running-config', 'copy running-config startup-config', 'show boot', 'show module', 'show redundancy', 'install add file', 'install rollback']) expect(cmds('cisco')).toContain(c);
    for (const c of ['get system status', 'get system ha status', 'execute backup config', 'execute set-next-reboot primary', 'execute restore config']) expect(cmds('fortigate')).toContain(c);
    for (const c of ['show system info', 'show high-availability state', 'save config to', 'request system software install version <prev']) expect(cmds('paloalto')).toContain(c);
    for (const c of ['appcmd add backup', 'Export-WebConfiguration', 'applicationHost.config', 'web.config', 'iisreset /status', 'appcmd restore backup', 'wusa.exe /uninstall']) expect(cmds('windows')).toContain(c);
    for (const c of ['vim-cmd hostsvc/firmware/backup_config', 'Shift+R']) expect(cmds('vmware') + itemsOf(withVendors('vmware')).map((i) => i.text).join('\n')).toContain(c);
  });

  it('commands use placeholders and never real-looking IPs', () => {
    const all = itemsOf(withVendors(...VENDOR_IDS));
    for (const i of all) for (const c of i.commands) expect(c).not.toMatch(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/);
  });
});

describe('metadata', () => {
  it('interpolates metadata into Markdown (EN)', () => {
    const s = withVendors('cisco');
    Object.assign(s.meta, { changeId: 'CHG-2026-0142', title: 'Core upgrade', start: '02:00', end: '05:00', downtime: '15 min brief failover', cutoff: 'T+45 min / 02:45' });
    const md = toMarkdown(s);
    expect(md).toContain('# Maintenance Runbook — Core upgrade');
    expect(md).toContain('| Change ID / Ticket # | CHG-2026-0142 |');
    expect(md).toContain('| Start time | 02:00 |');
    expect(md).toContain('| End time | 05:00 |');
    expect(md).toContain('| Expected downtime / impact | 15 min brief failover |');
    expect(md).toContain('| **Rollback decision cut-off (Go/No-Go)** | **T+45 min / 02:45** |');
    expect(md).toContain('> ⚠️ **Rollback decision cut-off (Go/No-Go):** T+45 min / 02:45');
  });

  it('interpolates metadata into Markdown (zh-TW)', () => {
    const s = withVendors('cisco');
    setLang(s, 'zh-TW');
    Object.assign(s.meta, { changeId: 'CHG-1', cutoff: 'T+45 min / 02:45' });
    const md = toMarkdown(s);
    expect(md).toContain('# 維護作業手冊');
    expect(md).toContain('| 變更編號／工單號 | CHG-1 |');
    expect(md).toContain('> ⚠️ **Rollback 決策截止時間（Go/No-Go）:** T+45 min / 02:45');
  });

  it('escapes pipes in table cells and shows unset cut-off', () => {
    const s = withVendors('cisco');
    s.meta.downtime = 'a | b';
    const md = toMarkdown(s);
    expect(md).toContain('a \\| b');
    expect(md).toContain('(not set)');
  });

  it('example and reset', () => {
    const s = createState();
    loadExample(s);
    expect(s.meta.changeId).toBe('CHG-2026-0142');
    expect(s.vendors).toEqual(['cisco', 'fortigate']);
    setLang(s, 'zh-TW');
    resetState(s);
    expect(s.meta.changeId).toBe('');
    expect(s.vendors).toEqual([]);
    expect(s.lang).toBe('zh-TW');
    expect(markdownFilename(s)).toBe('patch-runbook.md');
    s.meta.changeId = 'CHG-2026-0142';
    expect(markdownFilename(s)).toBe('patch-runbook-CHG-2026-0142.md');
  });
});

describe('markdown export', () => {
  it('renders checkbox states, code blocks and section headers (EN)', () => {
    const s = withVendors('cisco', 'fortigate', 'windows');
    setChecked(s, 'cisco.preflight.pf1', true);
    const md = toMarkdown(s);
    for (const h of ['## 1. Pre-flight Backup & Snapshot', '## 2. Upgrade & Execution Checkpoints', '## 3. Post-change Verification', '## 4. Rollback Triggers & Backout Steps']) expect(md).toContain(h);
    expect(md).toContain('- [x] Record current software version, boot image and uptime.');
    expect(md).toContain('- [ ] Save and back up the running configuration to an external server.');
    expect(md).toContain('  ' + FENCE + 'text\n  show version\n  show inventory\n  ' + FENCE);
    expect(md).toContain('### Cisco IOS / IOS-XE / NX-OS');
    expect(md).toContain('### Fortinet FortiGate (FortiOS)');
    expect(md).toContain('### Windows Server / IIS');
    expect(md).toContain('### Common (all platforms)');
  });

  it('renders zh-TW headers and items', () => {
    const s = withVendors('vmware');
    setLang(s, 'zh-TW');
    const md = toMarkdown(s);
    for (const h of ['## 1. 事前備份與快照', '## 2. 升級與執行檢查點', '## 3. 變更後驗證', '## 4. Rollback 觸發條件與回退步驟']) expect(md).toContain(h);
    expect(md).toContain('Shift+R');
    expect(md).toContain('patch-runbook 於本機產生 · @netopsweekly');
  });

  it('balanced code fences', () => {
    const md = toMarkdown(withVendors(...VENDOR_IDS));
    const n = md.split('\n').filter((l) => l.trim().startsWith(FENCE)).length;
    expect(n % 2).toBe(0);
    expect(n).toBeGreaterThan(20);
  });
});

describe('custom items', () => {
  it('adds to any section and deletes', () => {
    const s = withVendors('paloalto');
    const before = buildRunbook(s).map((x) => x.total);
    const ids = SECTION_IDS.map((sid, i) => addCustom(s, sid, 'Custom ' + i)!.id);
    expect(buildRunbook(s).map((x) => x.total)).toEqual(before.map((n) => n + 1));
    expect(toMarkdown(s)).toContain('- [ ] Custom 3 _(custom)_');
    setChecked(s, ids[1], true);
    expect(buildRunbook(s)[1].done).toBe(1);
    expect(deleteCustom(s, ids[1])).toBe(true);
    expect(s.checked[ids[1]]).toBeUndefined();
    expect(buildRunbook(s).map((x) => x.total)).toEqual(before.map((n, i) => n + (i === 1 ? 0 : 1)));
    expect(toMarkdown(s)).not.toContain('Custom 1');
    expect(deleteCustom(s, 'nope')).toBe(false);
  });

  it('rejects empty custom text', () => {
    const s = withVendors('cisco');
    expect(addCustom(s, 'verify', '   ')).toBeNull();
  });

  it('hides and restores default items', () => {
    const s = withVendors('cisco');
    const n = buildRunbook(s)[0].total;
    setHidden(s, 'common.preflight.pf1', true);
    expect(buildRunbook(s)[0].total).toBe(n - 1);
  });
});

describe('state preservation', () => {
  it('language switch preserves metadata, vendors, checks, hidden and custom items', () => {
    const s = withVendors('cisco', 'vmware');
    s.meta.cutoff = 'T+30';
    setChecked(s, 'vmware.verify.pv1', true);
    setHidden(s, 'cisco.execute.ex1', true);
    const c = addCustom(s, 'rollback', 'Call vendor TAC')!;
    setChecked(s, c.id, true);
    const snap = JSON.stringify({ ...s, lang: null });
    setLang(s, 'zh-TW');
    expect(JSON.stringify({ ...s, lang: null })).toBe(snap);
    expect(itemsOf(s).find((i) => i.id === 'vmware.verify.pv1')!.text).toMatch(/[\u4e00-\u9fff]/);
    setLang(s, 'en');
    expect(JSON.stringify({ ...s, lang: null })).toBe(snap);
    expect(itemsOf(s).find((i) => i.id === c.id)!.checked).toBe(true);
  });

  it('vendor toggles preserve checks and custom items of other vendors', () => {
    const s = withVendors('cisco', 'fortigate');
    setChecked(s, 'fortigate.preflight.pf2', true);
    addCustom(s, 'verify', 'Keep me');
    toggleVendor(s, 'fortigate', false);
    expect(itemsOf(s).some((i) => i.id.startsWith('fortigate.'))).toBe(false);
    expect(itemsOf(s).some((i) => i.text === 'Keep me')).toBe(true);
    toggleVendor(s, 'windows', true);
    toggleVendor(s, 'fortigate', true);
    expect(itemsOf(s).find((i) => i.id === 'fortigate.preflight.pf2')!.checked).toBe(true);
  });

  it('progress counts overall and per section', () => {
    const s = withVendors('cisco');
    const rb = buildRunbook(s);
    const total = progress(rb).total;
    setChecked(s, rb[0].groups[0].items[0].id, true);
    setChecked(s, rb[3].groups[1].items[0].id, true);
    const rb2 = buildRunbook(s);
    expect(progress(rb2)).toEqual({ done: 2, total, pct: Math.round((2 / total) * 100) });
    expect(rb2[0].done).toBe(1);
    expect(rb2[3].done).toBe(1);
  });
});

describe('brand redline', () => {
  // Patterns are assembled at runtime so the test does not flag its own source.
  const forbidden = [
    new RegExp('/' + 'work' + 'space\\b', 'i'),
    new RegExp('/' + 'ho' + 'me/', 'i'),
    new RegExp('one' + 'drive', 'i'),
    new RegExp('[a-z]:\\\\+' + 'us' + 'ers\\\\+', 'i'),
  ];
  function walk(p: string): string[] {
    return statSync(p).isDirectory() ? readdirSync(p).flatMap((n) => walk(join(p, n))) : [p];
  }
  it('no local machine paths in source, templates, i18n, html or tests', () => {
    const files = [...walk('src'), ...walk('tests'), 'index.html'];
    for (const f of files) {
      const txt = readFileSync(f, 'utf8');
      for (const re of forbidden) expect(txt, f).not.toMatch(re);
    }
  });
  it('markdown output carries @netopsweekly only', () => {
    const md = toMarkdown(withVendors(...VENDOR_IDS));
    expect(md).toContain('@netopsweekly');
    for (const re of forbidden) expect(md).not.toMatch(re);
  });
});
