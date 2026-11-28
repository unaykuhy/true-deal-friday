import { mkdir, readFile, writeFile } from "node:fs/promises";

let playwright;
try {
  playwright = await import("playwright");
} catch {
  // The runner's preinstalled Playwright package is outside this clean entry repository.
  playwright = await import("/opt/hatch/skills/spaces/ts-runtime/dist/node_modules/playwright/index.mjs");
}

const chromium = playwright.chromium;
const baseUrl = process.env.TRUEDEAL_URL || "http://127.0.0.1:8080";
const offline = process.env.TRUEDEAL_OFFLINE === "1";
const browserPath = process.env.CHROMIUM_PATH || "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const shotDir = new URL("../screenshots/", import.meta.url);
const externalRequests = [];
const shots = [
  { file: "1-hero.jpg", path: "#/", viewport: { width: 1280, height: 800 } },
  { file: "2-deal.jpg", path: "#/deal/macys-cuisinart-knife-set", viewport: { width: 1280, height: 800 } },
  { file: "3-board.jpg", path: "#/", viewport: { width: 1280, height: 800 }, scrollTo: "#board-filters" },
  { file: "4-insights.jpg", path: "#/", viewport: { width: 1280, height: 800 }, scrollTo: ".honesty-strip" }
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
  if (offline) {
    const [index, style, data, views, main] = await Promise.all([
      readFile(new URL("../app/index.html", import.meta.url), "utf8"),
      readFile(new URL("../app/style.css", import.meta.url), "utf8"),
      readFile(new URL("../app/data.js", import.meta.url), "utf8"),
      readFile(new URL("../app/views.js", import.meta.url), "utf8"),
      readFile(new URL("../app/main.js", import.meta.url), "utf8")
    ]);
    const inlineData = data.replace("export const deals", "const deals");
    const inlineViews = views.replaceAll("export function", "function");
    const inlineMain = main.replace('import { deals as sourceDeals } from "./data.js";\n', "").replace('import { dealPage, homePage } from "./views.js";\n', "");
    const html = index.replace('<link rel="stylesheet" href="./style.css">', "<style>" + style + "</style>").replace('<script type="module" src="./main.js"></script>', "<script type=\"module\">" + inlineData + "\n" + inlineViews + "\n" + inlineMain + "</script>");
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(function (path) { location.hash = path.slice(1); }, shot.path);
  } else {
    await page.goto(baseUrl + "/" + shot.path, { waitUntil: "networkidle" });
  }
  await page.waitForFunction("window.__shotReady === true");
  if (shot.filter) {
    await page.locator("#category-filter").selectOption(shot.filter);
    await page.locator("#store-filter").selectOption(shot.store || "");
    await page.waitForFunction("document.querySelectorAll('.deal-card').length > 0");
  }
  if (shot.scrollTo) {
    await page.evaluate(function (selector) { document.querySelector(selector).scrollIntoView({ block: "start", behavior: "instant" }); }, shot.scrollTo);
    await page.waitForTimeout(600);
    const scrolled = await page.evaluate(function (selector) { return { y: window.scrollY, top: document.querySelector(selector).getBoundingClientRect().top }; }, shot.scrollTo);
    console.log(shot.file + " scroll: y=" + scrolled.y + " stripTop=" + scrolled.top);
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
