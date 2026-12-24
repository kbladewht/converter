import { readFileSync, writeFileSync } from "node:fs";
import { marked } from "marked";

const root = new URL("../", import.meta.url);
const markdown = readFileSync(new URL("custumer_guide.md", root), "utf8");
const baseCss = readFileSync(new URL("src/css/base.css", root), "utf8");
const guideCss = readFileSync(new URL("src/css/guide.css", root), "utf8");

const body = marked.parse(markdown.replace(/public\/guide\//g, "./"), { async: false });
const css = `${baseCss}\n${guideCss}\n
body { padding: 24px 16px 48px; }
.guide-page { max-width: 860px; margin: 0 auto; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 28px 32px 40px; box-shadow: var(--shadow); }
@media (max-width: 600px) { .guide-page { padding: 18px 20px 28px; } }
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
  <main class="guide-page guide-dialog-body">${body}</main>
</body>
</html>
`;

writeFileSync(new URL("public/guide/index.html", root), html);
console.log("Generated public/guide/index.html");
