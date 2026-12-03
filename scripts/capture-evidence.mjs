// 取证脚本：用 Playwright 对本地开发服务截图，产出 docs/evidence 下的四张验收截图。
// 运行前需要：1) 项目开发服务已启动；2) 设置 EVIDENCE_BASE_URL；3) 本机可用的 playwright 模块。
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '..', 'docs', 'evidence');

function loadPlaywright() {
  const candidates = [process.env.PLAYWRIGHT_MODULE, 'playwright', 'playwright-core'].filter(Boolean);
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch {
      // 继续尝试下一个候选模块
    }
  }
  throw new Error('未找到 playwright 模块，请设置 PLAYWRIGHT_MODULE 指向本机 playwright-core 的入口文件');
}

function findChromium() {
  if (process.env.CHROMIUM_PATH && existsSync(process.env.CHROMIUM_PATH)) return process.env.CHROMIUM_PATH;
  const root = process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'ms-playwright') : '';
  if (!root || !existsSync(root)) return undefined;
  const dirs = readdirSync(root).filter((name) => name.startsWith('chromium-')).sort().reverse();
  const inner = [join('chrome-win64', 'chrome.exe'), join('chrome-win', 'chrome.exe')];
  for (const dir of dirs) {
    for (const candidate of inner) {
      const exe = join(root, dir, candidate);
      if (existsSync(exe)) return exe;
    }
  }
  return undefined;
}

const baseUrl = process.env.EVIDENCE_BASE_URL;
if (!baseUrl) throw new Error('请设置 EVIDENCE_BASE_URL 为开发服务的根地址');

const { chromium } = loadPlaywright();
const executablePath = findChromium();

const shots = [
  {
    file: 'ac1-list.png',
    viewport: { width: 1440, height: 900 },
    steps: async (page) => {
      await page.getByRole('button', { name: '星河智造' }).waitFor();
    }
  },
  {
    file: 'ac1-drawer-diff.png',
    viewport: { width: 1440, height: 1320 },
    steps: async (page) => {
      await page.getByRole('button', { name: '星河智造' }).click();
      await page.getByText('变更字段：5').waitFor();
      await page.getByText('未采纳字段原因').scrollIntoViewIfNeeded();
    }
  },
  {
    file: 'ac1-reason-required.png',
    viewport: { width: 1440, height: 1320 },
    steps: async (page) => {
      await page.getByRole('button', { name: '星河智造' }).click();
      await page.getByText('变更字段：5').waitFor();
      await page.getByText('资质标签', { exact: true }).click();
      await page.getByText('取消勾选字段时必须填写原因').first().waitFor();
      await page.getByText('未采纳字段原因').scrollIntoViewIfNeeded();
    }
  },
  {
    file: 'ac1-conflict-409.png',
    viewport: { width: 1440, height: 1000 },
    steps: async (page) => {
      await page.getByRole('button', { name: '云栖禾木' }).click();
      await page.getByText('变更字段：3').waitFor();
      await page.getByRole('button', { name: '确认通过' }).click();
      await page.getByText('企业资料已被其他人修改，请刷新后重新确认').waitFor();
      await page.getByRole('button', { name: '刷新' }).waitFor();
    }
  }
];

mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ executablePath, headless: true });
try {
  for (const shot of shots) {
    const context = await browser.newContext({ viewport: shot.viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await shot.steps(page);
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(outDir, shot.file) });
    console.log(`captured ${shot.file}`);
    await context.close();
  }
} finally {
  await browser.close();
}
