import { chromium } from "playwright";
import fs from "node:fs/promises";
const dir = process.argv[2] || "phase0-artifacts/baseline";
await fs.mkdir(dir, { recursive: true });
const report = { console: [], pageErrors: [], requests: [], screenshots: [], webgl: null };
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"] });
try {
 const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
 page.on("console", msg => { if (["error","warning"].includes(msg.type())) report.console.push({ type: msg.type(), text: msg.text() }); });
 page.on("pageerror", e => report.pageErrors.push(e.message));
 page.on("requestfailed", req => report.requests.push({ url: req.url(), failure: req.failure()?.errorText }));
 page.on("response", res => { if (res.status() >= 400) report.requests.push({ url: res.url(), status: res.status() }); });
 const snap = async (name) => { await page.screenshot({ path: dir + "/" + name + ".png" }); report.screenshots.push(name); };
 await page.goto("http://127.0.0.1:8765/?qa=1", { waitUntil: "domcontentloaded", timeout: 45000 });
 await page.waitForFunction(() => !!window.__terraQA, { timeout: 45000 });
 report.webgl = await page.evaluate(() => { const gl = document.createElement("canvas").getContext("webgl2"); const dbg = gl?.getExtension("WEBGL_debug_renderer_info"); return { webgl2: !!gl, renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : null }; });
 await snap("01-menu");
 await page.locator("#start").click();
 await page.locator("#episodePlay").click();
 await page.evaluate(() => window.__terraQA.introAt(15));
 await snap("02-prologo");
 await page.evaluate(() => window.__terraQA.introAt(25));
 await snap("02b-prologo-video");
 await page.evaluate(() => window.__terraQA.release());
 await page.keyboard.press("Enter");
 await page.waitForFunction(() => window.__terraQA.state().mode === "travel", { timeout: 10000 });
 await page.waitForTimeout(7000);
 await snap("03-barco");
 await page.keyboard.press("Escape");
 await page.waitForFunction(() => window.__terraQA.state().mode === "play", { timeout: 10000 });
 await page.waitForTimeout(1000);
 await snap("04-vila");
} catch (e) {
 report.captureError = e.stack || String(e);
 process.exitCode = 1;
} finally {
 await browser.close();
 await fs.writeFile(dir + "/browser-report.json", JSON.stringify(report, null, 2));
 console.log(JSON.stringify(report, null, 2));
}
