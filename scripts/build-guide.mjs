import { readFileSync, writeFileSync } from "node:fs";
import { marked } from "marked";

const root = new URL("../", import.meta.url);
const markdown = readFileSync(new URL("custumer_guide.md", root), "utf8");
const baseCss = readFileSync(new URL("src/css/base.css", root), "utf8");
const guideCss = readFileSync(new URL("src/css/guide.css", root), "utf8");

const body = marked.parse(markdown.replace(/public\/guide\//g, "./"), { async: false });
const css = `${baseCss}\n${guideCss}\n
body { padding: 24px 16px 48px; }
.guide-toolbar { max-width: 860px; margin: 0 auto 12px; display: flex; justify-content: flex-end; gap: 8px; }
.guide-toolbar a, .guide-toolbar button {
    padding: 7px 14px; border: 1px solid var(--border); border-radius: 8px;
    background: var(--surface); color: var(--text); font-size: 13px; font-weight: 600;
    text-decoration: none; cursor: pointer;
}
.guide-toolbar a:hover, .guide-toolbar button:hover { background: var(--primary-hover); color: var(--button-text); }
.guide-page { max-width: 860px; margin: 0 auto; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 28px 32px 40px; box-shadow: var(--shadow); }
@media (max-width: 600px) { .guide-page { padding: 18px 20px 28px; } }
@media print {
    @page { size: A4; margin: 14mm 12mm; }
    body { padding: 0; background: #fff; }
    .guide-toolbar { display: none; }
    .guide-page { max-width: none; border: none; border-radius: 0; padding: 0; box-shadow: none; background: #fff; color: #111; }
    .guide-dialog-body img { max-width: 100%; break-inside: avoid; }
    .guide-dialog-body h1, .guide-dialog-body h2, .guide-dialog-body h3 { break-after: avoid; }
    .guide-dialog-body pre, .guide-dialog-body table, .guide-dialog-body blockquote { break-inside: avoid; }
    .guide-dialog-body a { color: #111; }
}
`;

const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>HID Wireless Converter 使用指南</title>
  <style>${css}</style>
</head>
<body>
  <div class="guide-toolbar">
    <a href="./custumer_guide.pdf" download="HID Wireless Converter 使用指南.pdf">下载 PDF</a>
    <button type="button" onclick="window.print()">打印 / 另存为 PDF</button>
  </div>
  <main class="guide-page guide-dialog-body">${body}</main>
</body>
</html>
`;

writeFileSync(new URL("public/guide/index.html", root), html);
console.log("Generated public/guide/index.html");
