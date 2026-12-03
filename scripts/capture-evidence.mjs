// 取证脚本：一条命令复现四张验收截图。
// 依赖：npm install（含 playwright devDependency）+ npx playwright install chromium；无需外部开发服务。
// 用法：npm run build && npm run evidence
import { spawn } from 'node:child_process';
import { mkdirSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const outDir = resolve(root, 'docs', 'evidence');
const PORT = Number(process.env.PORT || 4173);
const baseUrl = process.env.EVIDENCE_BASE_URL || 'http://127.0.0.1:' + PORT + '/enterprise-changes';

const { chromium } = await import('playwright');

function findChromium() {
  if (process.env.CHROMIUM_PATH && existsSync(process.env.CHROMIUM_PATH)) return process.env.CHROMIUM_PATH;
  const rootDir = process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'ms-playwright') : '';
  if (!rootDir || !existsSync(rootDir)) return undefined;
  const dirs = readdirSync(rootDir).filter((n) => n.startsWith('chromium-')).sort().reverse();
  for (const dir of dirs) {
    for (const inner of [join('chrome-win64', 'chrome.exe'), join('chrome-win', 'chrome.exe'), join('chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'), join('chrome-linux', 'chrome')]) {
      const exe = join(rootDir, dir, inner);
      if (existsSync(exe)) return exe;
    }
  }
  return undefined;
}

let server = null;
if (!process.env.EVIDENCE_BASE_URL) {
  server = spawn(process.execPath, [join(root, 'scripts', 'serve-dist.mjs')], { stdio: 'inherit', env: { ...process.env, PORT: String(PORT) } });
  await new Promise((r) => setTimeout(r, 1200));
}

const shots = [
  { file: 'ac1-list.png', viewport: { width: 1440, height: 900 }, steps: async (p) => { await p.getByRole('button', { name: '星河智造' }).waitFor(); } },
  { file: 'ac1-drawer-diff.png', viewport: { width: 1440, height: 1320 }, steps: async (p) => { await p.getByRole('button', { name: '星河智造' }).click(); await p.getByText('变更字段：5').waitFor(); await p.getByText('未采纳字段原因').scrollIntoViewIfNeeded(); } },
  { file: 'ac1-reason-required.png', viewport: { width: 1440, height: 1320 }, steps: async (p) => { await p.getByRole('button', { name: '星河智造' }).click(); await p.getByText('变更字段：5').waitFor(); await p.getByText('资质标签', { exact: true }).click(); await p.getByText('取消勾选字段时必须填写原因').first().waitFor(); await p.getByText('未采纳字段原因').scrollIntoViewIfNeeded(); } },
  { file: 'ac1-conflict-409.png', viewport: { width: 1440, height: 1000 }, steps: async (p) => { await p.getByRole('button', { name: '云栖禾木' }).click(); await p.getByText('变更字段：3').waitFor(); await p.getByRole('button', { name: '确认通过' }).click(); await p.getByText('企业资料已被其他人修改，请刷新后重新确认').waitFor(); await p.getByRole('button', { name: '刷新' }).waitFor(); } }
];

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath: findChromium(), headless: true });
try {
  for (const shot of shots) {
    const context = await browser.newContext({ viewport: shot.viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await shot.steps(page);
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(outDir, shot.file) });
    console.log('captured ' + shot.file);
    await context.close();
  }
} finally {
  await browser.close();
  if (server) server.kill();
}