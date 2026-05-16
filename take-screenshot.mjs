import { chromium } from '/Users/zaidmagid/Library/Caches/ms-playwright-go/1.57.0/package/index.mjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const url   = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] || '';

const outDir = path.join(__dirname, 'temporary screenshots');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

function nextIndex() {
  const files = fs.existsSync(outDir) ? fs.readdirSync(outDir) : [];
  const nums = files
    .map(f => { const m = f.match(/^screenshot-(\d+)/); return m ? parseInt(m[1], 10) : 0; });
  return nums.length ? Math.max(...nums) + 1 : 1;
}

const n        = nextIndex();
const filename = label ? `screenshot-${n}-${label}.png` : `screenshot-${n}.png`;
const outPath  = path.join(outDir, filename);

const browser = await chromium.launch({ headless: true });
const page    = await browser.newPage();

await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);

// Scroll through the page to trigger IntersectionObserver animations
await page.evaluate(async () => {
  const totalHeight = document.body.scrollHeight;
  const step = 600;
  for (let y = 0; y < totalHeight; y += step) {
    window.scrollTo(0, y);
    await new Promise(r => setTimeout(r, 120));
  }
  window.scrollTo(0, 0);
  await new Promise(r => setTimeout(r, 400));
});

await page.waitForTimeout(800);
await page.screenshot({ path: outPath, fullPage: true });
await browser.close();

console.log(`Screenshot saved → ${outPath}`);
