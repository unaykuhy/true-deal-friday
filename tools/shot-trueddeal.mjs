import { mkdir, writeFile } from "node:fs/promises";

let playwright;
try {
  playwright = await import("playwright");
} catch {
  // The runner's preinstalled Playwright package is outside this clean entry repository.
  playwright = await import("/opt/hatch/skills/spaces/ts-runtime/dist/node_modules/playwright/index.mjs");
}

const chromium = playwright.chromium;
const baseUrl = process.env.TRUEDEAL_URL || "http://127.0.0.1:8080";
const browserPath = process.env.CHROMIUM_PATH || "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const shotDir = new URL("../screenshots/", import.meta.url);
const externalRequests = [];
const shots = [
  { file: "1-hero.jpg", path: "#/", viewport: { width: 1280, height: 800 } },
  { file: "2-deal.jpg", path: "#/deal/hd-milwaukee-fuel-blower-kit", viewport: { width: 1280, height: 800 } },
  { file: "3-phone.jpg", path: "#/", viewport: { width: 390, height: 844 } },
  { file: "4-filter.jpg", path: "#/", viewport: { width: 1280, height: 800 }, filter: "Tools" }
];

await mkdir(shotDir, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath: browserPath,
  args: ["--no-sandbox", "--disable-dev-shm-usage"]
});
const page = await browser.newPage({ deviceScaleFactor: 1 });
page.on("request", function (request) {
  const host = new URL(request.url()).hostname;
  if (host !== "127.0.0.1" && host !== "localhost") externalRequests.push(request.url());
});

for (const shot of shots) {
  await page.setViewportSize(shot.viewport);
  await page.goto(baseUrl + "/" + shot.path, { waitUntil: "networkidle" });
  await page.waitForFunction("window.__shotReady === true");
  if (shot.filter) {
    await page.locator("#category-filter").selectOption(shot.filter);
    await page.locator("#store-filter").selectOption("Home Depot");
    await page.waitForFunction("document.querySelectorAll('.deal-card').length > 0");
  }
  await page.waitForTimeout(250);
  const cardCount = await page.locator(".deal-card").count();
  await page.screenshot({
    path: new URL(shot.file, shotDir).pathname,
    type: "jpeg",
    quality: 78,
    fullPage: false
  });
  console.log(shot.file + ": " + shot.viewport.width + "x" + shot.viewport.height + ", " + cardCount + " visible deal cards");
}

await writeFile(new URL("../shots.json", import.meta.url), JSON.stringify(shots.map(function (shot) {
  return { file: shot.file, path: shot.path, viewport: shot.viewport };
}), null, 2) + "\n");
await browser.close();
if (externalRequests.length) {
  throw new Error("Unexpected external page requests: " + externalRequests.join(", "));
}
console.log("No external page requests observed.");
