import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const BASE_URL = process.env.CAPTURE_URL || "http://127.0.0.1:4173";

const GAME_PATTERNS = [
  /Gift Catcher/i,
  /Sleigh Flight/i,
  /Santa Run/i,
  /Sky.*Shot/i,
  /Reaction Test/i,
  /Guess What/i,
  /Spin the Wheel/i,
  /Memory Match/i,
  /Snowman/i,
];

async function recordScenario(browser, baseOutDir, viewport, name, fn) {
  const dir = path.join(baseOutDir, name);
  fs.mkdirSync(dir, { recursive: true });
  const context = await browser.newContext({
    viewport,
    recordVideo: { dir, size: viewport },
  });
  const page = await context.newPage();
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await fn(page, dir);
  const video = page.video();
  await context.close();
  if (video) {
    const src = await video.path();
    const dst = path.join(dir, `${name}.webm`);
    if (fs.existsSync(src)) fs.renameSync(src, dst);
    console.log(`Saved ${dst}`);
  }
}

async function run() {
  const browser = await chromium.launch({ headless: true });

  const profiles = [
    { label: "landscape", viewport: { width: 1920, height: 1080 } },
    { label: "portrait", viewport: { width: 1080, height: 1920 } },
  ];

  for (const { label, viewport } of profiles) {
    const outDir = path.resolve("ad-captures", label);

    // 1. Homepage & navigation
    await recordScenario(browser, outDir, viewport, "01-home", async (page, dir) => {
      await page.waitForTimeout(4500);
      await page.screenshot({ path: path.join(dir, "home.png") });
      await page.mouse.wheel(0, 450);
      await page.waitForTimeout(2500);
      await page.mouse.wheel(0, -450);
      await page.waitForTimeout(2000);
    });

    // 2. Games Hub + all 9 games
    await recordScenario(browser, outDir, viewport, "02-games", async (page, dir) => {
      await page.goto(`${BASE_URL}/#/games`, { waitUntil: "networkidle" });
      await page.waitForTimeout(3000);
      await page.screenshot({ path: path.join(dir, "games-hub.png") });

      for (let i = 0; i < GAME_PATTERNS.length; i++) {
        const pattern = GAME_PATTERNS[i];
        const btn = page.getByText(pattern).first();
        if (await btn.isVisible().catch(() => false)) {
          await btn.click();
          await page.waitForTimeout(2000);
          await page.mouse.click(viewport.width / 2, viewport.height / 2);
          await page.keyboard.press("Space");
          await page.waitForTimeout(1800);
          await page.keyboard.press("ArrowRight");
          await page.waitForTimeout(1800);
          await page.screenshot({ path: path.join(dir, `game-${i + 1}.png`) });
          await page.goto(`${BASE_URL}/#/games`, { waitUntil: "networkidle" });
          await page.waitForTimeout(1000);
        }
      }
    });

    // 3. Card Creator
    await recordScenario(browser, outDir, viewport, "03-card-creator", async (page, dir) => {
      const cardBtn = page.getByText(/Card/i).first();
      if (await cardBtn.isVisible().catch(() => false)) {
        await cardBtn.click();
      }
      await page.waitForTimeout(5000);
      await page.screenshot({ path: path.join(dir, "card-creator.png") });
    });

    // 4. Hand Particles Christmas Studio
    await recordScenario(browser, outDir, viewport, "04-studio", async (page, dir) => {
      const studioBtn = page.getByText(/Studio/i).first();
      if (await studioBtn.isVisible().catch(() => false)) {
        await studioBtn.click();
      }
      await page.waitForTimeout(7000);
      await page.screenshot({ path: path.join(dir, "studio.png") });
    });
  }

  await browser.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
