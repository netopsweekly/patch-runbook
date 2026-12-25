import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/** 嚴格 CSP（依產品規格固定字串）：connect-src 'none'，不允許任何外部來源。 */
const CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none';";

function strictCsp() {
  return {
    name: 'patch-runbook-csp',
    enforce: 'post' as const,
    transformIndexHtml: {
      order: 'post' as const,
      handler(html: string) {
        if (html.includes('\u0000')) throw new Error('產物含 U+0000');
        const meta = `<meta http-equiv="Content-Security-Policy" content="${CSP}">`;
        html = html.replace(/\s*<meta http-equiv="Content-Security-Policy"[^>]*>/i, '');
        return html.replace(/<meta charset="UTF-8" \/>/i, (m) => `${m}\n    ${meta}`);
      },
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [viteSingleFile(), strictCsp()],
  build: {
    target: 'es2022',
    cssCodeSplit: false,
    assetsInlineLimit: 100_000_000,
    modulePreload: false,
    chunkSizeWarningLimit: 4000,
  },
});
