import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = new URL("../", import.meta.url);
const htmlPath = fileURLToPath(new URL("public/guide/index.html", root));
const pdfPath = fileURLToPath(new URL("public/guide/custumer_guide.pdf", root));

const candidates = [
    process.env.CHROME_PATH,
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
].filter(Boolean);

const browser = candidates.find((path) => existsSync(path));
if (!browser) {
    console.error("未找到 Edge/Chrome，可设置 CHROME_PATH 后重试");
    process.exit(1);
}

const result = spawnSync(
    browser,
    [
        "--headless=new",
        "--disable-gpu",
        "--no-first-run",
        "--no-pdf-header-footer",
        "--virtual-time-budget=5000",
        `--print-to-pdf=${pdfPath}`,
        pathToFileURL(htmlPath).href,
    ],
    { stdio: "ignore" },
);

if (result.status !== 0 || !existsSync(pdfPath)) {
    console.error("PDF 导出失败");
    process.exit(1);
}

console.log(`Generated ${pdfPath}`);
