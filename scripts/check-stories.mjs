// Renders every Storybook story in a real browser, in both themes, and runs axe on it.
// Fails if a story throws while rendering or has any WCAG 2.1 A or AA violation.
//
//   npm run build-storybook && node scripts/check-stories.mjs
//   node scripts/check-stories.mjs --story base-button--primary   (one story)
//
// Every violation fails the run. There is no list of known issues to skip.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const root = new URL("../storybook-static/", import.meta.url).pathname;
const axeSource = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const only = process.argv.includes("--story") ? process.argv[process.argv.indexOf("--story") + 1] : null;
const themes = ["dark", "light"];

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  try {
    const body = await readFile(join(root, path.endsWith("/") ? `${path}index.html` : path));
    res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, resolve));
const base = `http://127.0.0.1:${server.address().port}`;

const index = JSON.parse(await readFile(join(root, "index.json"), "utf8"));
const stories = Object.values(index.entries).filter((e) => e.type === "story" && (!only || e.id === only));

const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;

for (const story of stories) {
  for (const theme of themes) {
    const errors = [];
    const onError = (err) => errors.push(err.message);
    page.on("pageerror", onError);
    await page.goto(`${base}/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}`);
    await page.waitForFunction(() => document.querySelector("#storybook-root")?.childElementCount > 0, null, { timeout: 10_000 }).catch(() => errors.push("Story never rendered"));
    await page.evaluate(() => document.fonts.ready);
    await page.addScriptTag({ content: axeSource });
    const { violations } = await page.evaluate(() =>
      window.axe.run("#storybook-root", { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] }),
    );
    page.off("pageerror", onError);

    const label = `${story.title} / ${story.name} (${theme})`;
    if (errors.length === 0 && violations.length === 0) {
      console.log(`ok    ${label}`);
      continue;
    }
    failures++;
    console.log(`FAIL  ${label}`);
    for (const message of errors) console.log(`      render error: ${message}`);
    for (const v of violations) {
      console.log(`      ${v.id}: ${v.help}`);
      for (const node of v.nodes.slice(0, 3)) console.log(`        ${node.target.join(" ")}`);
    }
    if (process.env.GITHUB_ACTIONS) {
      console.log(`::error title=Story check::${label} failed. Run: node scripts/check-stories.mjs --story ${story.id}`);
    }
  }
}

await browser.close();
server.close();
console.log(`\n${stories.length} stories x ${themes.length} themes checked, ${failures} failed.`);
process.exit(failures ? 1 : 0);
