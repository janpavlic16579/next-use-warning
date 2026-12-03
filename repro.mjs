// Usage: node repro.mjs [runs] (needs `pnpm dev` on port 3000, or set ORIGIN, and Chrome installed)
import { chromium } from "playwright-core";

const origin = process.env.ORIGIN ?? "http://localhost:3000";
const runs = Number(process.argv[2] ?? 24);
const browser = await chromium.launch({ channel: "chrome" });
let stack = "";
for (const second of ["/slow", "/other"]) {
  let hits = 0;
  const delays = [];
  let ok = 0;
  for (let i = 0; i < runs; i++) {
    const context = await browser.newContext();
    const page = await context.newPage();
    let hit = false;
    page.on("console", async (message) => {
      if (!message.text().includes("did not call use()")) return;
      hit = true;
      for (const arg of message.args()) stack ||= await arg.evaluate((e) => e?.stack ?? "").catch(() => "");
    });
    await page.goto(origin);
    await page.waitForTimeout(700);
    // Slow network: the client chunk of /slow arrives after its RSC payload.
    await page.route("**/_next/static/**", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 200));
      await route.continue();
    });
    await page.evaluate(() => document.querySelector('a[href="/slow"]').click());
    await page.waitForTimeout(i * 25);
    await page.evaluate((href) => document.querySelector(`a[href="${href}"]`).click(), second);
    await page.waitForTimeout(1500);
    if (hit) {
      hits++;
      delays.push(i * 25);
    }
    if (await page.evaluate((path) => location.pathname === path && !!document.querySelector("#done"), second)) ok++;
    await context.close();
  }
  console.log(`/slow then ${second}: warning in ${hits}/${runs} runs, correct final page in ${ok}/${runs}`);
  if (delays.length) console.log(`  second click after (ms): ${delays.join(", ")}`);
}
if (stack) console.log(stack);
await browser.close();
