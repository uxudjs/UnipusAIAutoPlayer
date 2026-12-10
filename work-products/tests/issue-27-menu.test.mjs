import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.FEEDBACK_TEST_PLAYWRIGHT ??
  join(dirname(dirname(process.execPath)), "node_modules", "playwright"));
const source = await readFile(new URL("../../unipus_ai_auto_player.user.js", import.meta.url), "utf8");
const version = source.match(/@version\s+([\d.]+)/)[1];
const shellOrigin = "https://ucontent.unipus.cn";
const courseOrigin = "https://ipub.unipus.cn";
const fixture = (body) => `<!doctype html><meta charset="utf-8"><body>${body}
  <script src="/fixture-userscript.js"></script></body>`;
const item = (label, children = "") => `<li role="menuitem"><a role="button"><span>${label}</span></a>${children}</li>`;
const list = (items) => `<ul role="menu">${items}</ul>`;
const tree = (unit, section, activities) => {
  const leaves = list(activities.map((name) => item(name)).join(""));
  return list(item(unit, list(item(section, leaves))));
};
const newTree = `<nav class="course-sidebar i-tree-menu_tree-menu__anon123">
  ${tree("Fixture Unit", "Fixture Section", ["Reading", "Listening"])}
</nav>`;
const unrelated = `<nav class="other-i-tree-menu_tree-menu__anon123">${list(item("Account menu"))}</nav>`;
const legacyPC = `<nav class="pc-slider-content-menu">
  <div><div class="pc-slider-menu-unit"><span class="unit-label-item">Legacy Unit</span></div>
  <div class="pc-slider-menu-node"><span>Legacy Activity</span></div></div>
</nav>`;
const legacyNested = `<nav class="menuRightTabContent">
  ${tree("Legacy Nested Unit", "Legacy Section", ["Nested Activity"])}
</nav>`;
const legacyU3 = `<nav class="menuRightTabContent"><ul class="menu--u3menu-3Xu4h">
  <li class="unit"><span class="menu--nolinkText-1gzNf">Legacy U3 Unit</span></li>
  <li class="group courseware"><span class="name"><a>U3 Activity</a></span></li>
</ul></nav>`;
const documents = new Map([
  [shellOrigin + "/legacy-pc", fixture(newTree + legacyPC)],
  [shellOrigin + "/legacy-nested", fixture(legacyNested)],
  [shellOrigin + "/legacy-u3", fixture(legacyU3)],
  [shellOrigin + "/new", fixture(newTree)],
  [shellOrigin + "/mixed", fixture(unrelated + newTree)],
  [shellOrigin + "/unrelated", fixture(unrelated)],
  [shellOrigin + "/outer", fixture(`<iframe id="ipublish-pc-book-easy-iframe" src="${courseOrigin}/lesson"></iframe>`)],
  [courseOrigin + "/lesson", fixture(unrelated + newTree)],
]);
for (const origin of [shellOrigin, courseOrigin]) documents.set(origin + "/fixture-userscript.js", source);

const profile = await mkdtemp(fileURLToPath(new URL("menu-browser-", import.meta.url)));
const browser = process.env.FEEDBACK_TEST_BROWSER ?? join(
  process.env["ProgramFiles(x86)"] ?? "", "Microsoft", "Edge", "Application", "msedge.exe",
);
const browserFlags = JSON.parse(process.env.FEEDBACK_TEST_BROWSER_FLAGS ?? '["--in-process-gpu"]');
let context;
try {
  context = await chromium.launchPersistentContext(profile, {
    executablePath: browser,
    headless: true,
    chromiumSandbox: false,
    serviceWorkers: "block",
    args: [
      "--disable-background-networking", "--disable-component-update", "--no-proxy-server",
      "--host-resolver-rules=MAP * ~NOTFOUND", ...browserFlags,
    ],
  });
  await context.route("**/*", async (route) => {
    const url = route.request().url();
    if (!documents.has(url)) return route.abort();
    await route.fulfill({
      contentType: url.endsWith(".js") ? "text/javascript; charset=utf-8" : "text/html; charset=utf-8",
      body: documents.get(url),
    });
  });
  const page = context.pages()[0];
  page.setDefaultTimeout(5000);
  await page.addInitScript(() => {
    window.fixtureDirectoryMessages = [];
    window.addEventListener("message", ({ origin, data }) => {
      if (data?.type === "UAI_MENU_LIST") window.fixtureDirectoryMessages.push({ origin, payload: data.payload });
    });
  });
  const panel = page.locator("#unipus-panel");
  const options = panel.locator("[data-index]");

  async function openPanel(path) {
    await page.goto(shellOrigin + path);
    await page.locator("#unipus-ball").click();
    assert.ok((await panel.innerText()).includes("v" + version));
  }

  async function expectDirectory(path, unit, activities) {
    await openPanel(path);
    try {
      await options.first().waitFor({ state: "attached" });
    } catch (error) {
      throw new Error(`${path}: expected directory entries, got ${await options.count()}`, { cause: error });
    }
    assert.deepEqual(await options.allTextContents(), activities, path);
    assert.equal(await panel.getByText(`📁 ${unit}`, { exact: true }).count(), 1, path);
    console.log(`PASS ${path}: ${activities.join(", ")}`);
  }

  await expectDirectory("/legacy-pc", "Legacy Unit", ["Legacy Activity"]);
  await expectDirectory("/legacy-nested", "Legacy Nested Unit", ["Nested Activity"]);
  await expectDirectory("/legacy-u3", "Legacy U3 Unit", ["U3 Activity"]);
  await expectDirectory("/new", "Fixture Unit", ["Reading", "Listening"]);
  await expectDirectory("/mixed", "Fixture Unit", ["Reading", "Listening"]);
  await openPanel("/unrelated");
  await page.getByText(/正在等待目录加载/).first().waitFor();
  assert.equal(await options.count(), 0);
  console.log("PASS /unrelated: no directory entries");

  await expectDirectory("/outer", "Fixture Unit", ["Reading", "Listening"]);
  const beforeRefresh = await page.evaluate(() => window.fixtureDirectoryMessages.length);
  await panel.getByTitle("刷新目录列表").click();
  await page.waitForFunction((count) => window.fixtureDirectoryMessages.length > count, beforeRefresh);
  const message = await page.evaluate(() => window.fixtureDirectoryMessages.at(-1));
  assert.equal(message.origin, courseOrigin);
  assert.deepEqual(message.payload.map(({ unit, section, micro }) => [unit, section, micro]), [
    ["Fixture Unit", "Fixture Section", "Reading"],
    ["Fixture Unit", "Fixture Section", "Listening"],
  ]);
  const course = page.frames().find((frame) => frame.url() === courseOrigin + "/lesson");
  for (const entry of message.payload) {
    assert.equal(entry.isId, true);
    assert.equal(await course.evaluate((id) => document.getElementById(id)?.textContent, entry.path), entry.micro);
  }
  assert.deepEqual(await options.allTextContents(), ["Reading", "Listening"]);
  console.log("PASS cross-origin refresh: IPUB sent the full hierarchy and activity targets");
} finally {
  await context?.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
