# patch-runbook

**Offline generator for maintenance-window and rollback checklists: pre-flight backups, upgrade checkpoints, post-change verification, and rollback triggers with backout commands.**

[Live demo](https://patch-runbook.pages.dev) · [The Patch Pitfalls Report](https://netopsweekly.substack.com) · Companion tool: [net-redact](https://net-redact.pages.dev)

> 繁體中文：patch-runbook 是 100% 在瀏覽器本機執行的維護時段與回退檢查表產生器，可離線使用，輸入內容不會離開頁面。

## What it does

1. **Pick platforms.** Select one or more; combine them for a multi-platform window (for example Cisco + FortiGate + VMware).
2. **Fill in the window details.** Change ID / ticket, title / scope, start and end time, expected downtime / impact, and the rollback decision cut-off (Go/No-Go). Times are free text, so add a time zone if needed.
3. **Work through the runbook.** It is generated in four sections:
   - Pre-flight Backup & Snapshot
   - Upgrade & Execution Checkpoints
   - Post-change Verification
   - Rollback Triggers & Backout Steps

   Each section starts with common items for all platforms, followed by per-platform items. Many items include copy-ready commands with `<placeholders>`.
4. **Customize.** Tick items off to track progress, hide items you don't need (and restore them later), add custom items to any section, or delete custom items.
5. **Export.** Copy Markdown, download a `.md` file, or print / save as PDF.

An example window (Cisco + FortiGate) can be loaded with one click. The UI is in English with a 繁體中文 toggle.

## Supported platforms

- Cisco IOS / IOS-XE / NX-OS
- Fortinet FortiGate (FortiOS)
- Palo Alto Networks PAN-OS
- Windows Server / IIS
- VMware ESXi / vCenter (vSphere)

## Run locally

No install is needed to use the tool:

1. Download or clone this repository.
2. Open [`cf-pages-deploy/index.html`](cf-pages-deploy/index.html) in any modern browser, directly from disk (`file://`). This is the built single-file offline version, the same file served at the live demo.

> The `index.html` in the repository root is the Vite source entry and needs a build. Use `cf-pages-deploy/index.html` to run the tool as is.

To build from source (Node.js):

```bash
npm ci
npm test              # Vitest suite
npm run build         # type-check + single-file build into dist/
npm run check:external  # static check: no external resources in the build
npm run check:brand     # static check: no personal or organization identifiers
```

`npm run dev` starts the Vite dev server for development.

## Security and privacy model

- **100% client-side.** The runbook is generated in your browser. There is no backend, no login, no analytics and no telemetry.
- **Content-Security-Policy** in the built file includes `default-src 'none'` and `connect-src 'none'`, so the page cannot make network requests.
- **Works offline** from local disk. Use **Download offline version** to save a copy, then open it with Wi-Fi off to verify.
- Nothing you type leaves the page.

## Disclaimer

The checklists are generic and based on publicly available vendor documentation and general operational practice, for reference only. Always take verified backups and validate every command in a non-production / lab environment before using it in production. Replace `<placeholders>` with your own values and consult the latest official vendor documentation. This tool is provided as is, without warranty (see [LICENSE](LICENSE)).

## License

[MIT](LICENSE) © 2026 netopsweekly
