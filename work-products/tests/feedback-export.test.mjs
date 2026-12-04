import assert from "node:assert/strict";
import { mkdtemp, readFile, realpath, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.FEEDBACK_TEST_PLAYWRIGHT ??
  join(dirname(dirname(process.execPath)), "node_modules", "playwright"));
const source = await readFile(new URL("../../unipus_ai_auto_player.user.js", import.meta.url), "utf8");
const version = source.match(/@version\s+([\d.]+)/)[1];
assert.equal(version, "5.2.17");
assert.ok(source.includes("v${SCRIPT_VERSION}"));
assert.match(source, /const SCRIPT_VERSION = "5\.2\.17";/);

const shellOrigin = "https://ucontent.unipus.cn";
const courseOrigin = "https://ipub.unipus.cn";
const probe = shellOrigin + "/probe";
const courseState = JSON.stringify({
  studentId: "JSON_SYNTHETIC",
  courseId: "course-42",
  load: JSON.stringify({ profile: { name: "NESTED_SYNTHETIC" }, tab: "listen" }),
  resources: [{ url: "/course/unit-1?%2575serId=URL_JSON_SYNTHETIC&tab=listen" }],
  pluginState: { arbitrary: "JSON_PLUGIN_SYNTHETIC" },
});
const fixture = (title, body, head = "", userscript = true) => `<!doctype html>
<html lang="zh-TW"><head><meta charset="utf-8"><title>${title}</title>${head}</head>
<body>${body}${userscript ? '<script src="/fixture-userscript.js"></script>' : ""}</body></html>`;

const shell = fixture("Fictional course", `
  <header class="page-header">Course header</header>
  <div class="user-profile" data-profile='{"name":"PROFILE_STATE_SYNTHETIC"}'>
    <span class="name" data-name="PROFILE_ATTRIBUTE_SYNTHETIC"><b>NAME_SYNTHETIC</b></span>
  </div>
  <div class="student-info">PROFILE_LEAF_SYNTHETIC</div>
  <p>帳號：ACCOUNT_SYNTHETIC</p>
  <dl><dt>學號：</dt><dd>STUDENT_SYNTHETIC</dd></dl>
  <aside data-access-token="TOKEN_SYNTHETIC" data-student-id="ATTRIBUTE_SYNTHETIC"
    data-session-summary="section=1 userId=SESSION_SYNTHETIC"
    data-initial-state="INITIAL_SYNTHETIC" data-plugin-frozen-state="PLUGIN_SYNTHETIC"
    data-blob="QkxPQl9TWU5USEVUSUM=" data-app="course-shell"
    data-detail="%257B%2522studentId%2522%253A%2522PERCENT_SYNTHETIC%2522%257D"
    data-state='${courseState}'
    title="contact fixture@example.invalid">Course notice</aside>
  <pre class="plugin-frozen-state" data-custom="PRIVATE_VALUE_SYNTHETIC">FROZEN_SYNTHETIC</pre>
  <!-- COMMENT_SYNTHETIC -->
  <main id="course-main" class="app layout" data-layout="split"
    x-init="course.load('INITIALIZER_SYNTHETIC')" hx-get="${probe}/HX_SYNTHETIC">
    <nav role="tree" aria-label="Course directory" data-course-id="course-42">
      <div role="treeitem" aria-level="1" data-node-id="unit-1" title="Unit One">Unit One
        <ul role="group">
          <li id="reading" class="indented" role="treeitem" aria-level="2" data-name="Reading"
            data-node-id="row-1" style="padding-left:24px;background-image:url('${probe}/inline-css')">
            <span class="name" itemprop="name">Reading</span>
          </li>
          <li role="treeitem" aria-level="2" data-name="Reading" data-node-id="row-2"
            data-label="[Reading]"><span class="name">Reading</span></li>
        </ul>
      </div>
    </nav>
    <form action="${probe}/submit">
      <input id="login" name="username" value="FORM_SYNTHETIC" placeholder="PLACEHOLDER_SYNTHETIC">
      <input type="hidden" name="session" value="HIDDEN_SYNTHETIC">
      <textarea>TEXTAREA_SYNTHETIC</textarea>
      <select name="studentId">
        <option value="OPTION_SYNTHETIC" label="LABEL_SYNTHETIC" selected>SELECT_SYNTHETIC</option>
      </select>
      <select name="chapter"><option value="chapter-1">Chapter 1</option></select>
      <div contenteditable><b>EDITABLE_SYNTHETIC</b></div>
      <input type="submit" value="Check answer">
      <button id="submit" formaction="${probe}/button">Submit</button>
    </form>
    <a id="lesson-link" href="/course/unit-1?tab=reading&amp;%2575serName=QUERY_SYNTHETIC&amp;extra=QUERY_UNKNOWN_SYNTHETIC#reading"
      ping="${probe}/ping" data-link="/course/unit-1?courseId=42&amp;token=DATA_QUERY_SYNTHETIC"
      onclick="window.syntheticPayload = 'event'">Lesson link</a>
    <a id="unsafe-path" href="/course/%2575ser/PATH_SYNTHETIC">Unsafe path</a>
    <a id="unsafe-fragment" href="/course/unit-1#userId%3DFRAGMENT_SYNTHETIC">Unsafe fragment</a>
    <a id="external-link" href="https://fixture.example.invalid/EXTERNAL_SYNTHETIC">External reference</a>
    <a id="javascript-link" href="javascript:window.syntheticPayload=1">Script link</a>
    <img src="${probe}/image" srcset="${probe}/image2 2x" onerror="window.syntheticPayload=1">
    <div class="graphic" style="height:8px;background-image:image-set('${probe}/image-set' 1x)"></div>
    <video poster="${probe}/poster"><source src="${probe}/media"></video>
    <iframe id="same" title="Same-origin courseware" src="/same" style="height:12rem;width:98%"></iframe>
    <iframe id="opaque" title="Sandboxed courseware" sandbox="allow-scripts" src="/sandboxed"></iframe>
    <object data="${probe}/object"><param name="frozen" value="OBJECT_SYNTHETIC"></object>
    <template id="template"><div data-user-name="TEMPLATE_SYNTHETIC">
      <img src="${probe}/template" onerror="window.syntheticPayload=1"><!-- TEMPLATE_SYNTHETIC -->
      <svg><a xlink:href="${probe}/svg"><text>SVG label</text></a></svg>
    </div></template>
    <p id="free-text">Unclassified fictional prose for manual review.</p>
    <p class="profile">Course profile label</p>
  </main>
  <footer class="page-footer">Course footer</footer>
`, `
  <meta name="csrf-token" content="CSRF_SYNTHETIC">
  <meta name="author" content="AUTHOR_SYNTHETIC">
  <link rel="stylesheet" href="${probe}/stylesheet">
  <link rel="preconnect" href="https://fixture.example.invalid">
  <style onload="window.syntheticPayload=1">@import "${probe}/css";
    .indented { color: rgb(17, 34, 51); background: url('${probe}/background'); }
    @media screen { .page-footer { font-weight: bold; } }
    [data-student-id="STYLE_SYNTHETIC"] { outline: 1px solid red; }
    .indented::after { content: "username: CSS_SYNTHETIC"; }
    .graphic { background-image: u\\72l("${probe}/escaped-css"); border-top: 1px solid black; }
  </style>
  <script>window.fixtureStarted = true;</script>
  <script type="application/json">{"accessToken":"STATE_SYNTHETIC"}</script>
`);

const lesson = fixture("Fictional lesson", `
  <main id="actual-lesson" data-layout="split">
    <nav class="menuRightTabContent" aria-label="Lesson directory">
      <ul class="menu--u3menu-3Xu4h">
        <li class="unit"><span class="menu--nolinkText-1gzNf">Lesson unit</span></li>
        <li class="group courseware"><span class="name"><a id="actual-row"
          href="/courses/unit-2?lessonId=2&amp;ticket=COURSE_LINK_SYNTHETIC">Lesson reading</a></span></li>
      </ul>
    </nav>
    <article class="lesson-content" data-course-id="fictional-book"><h1>Read the lesson</h1>
      <p class="user-name">COURSE_NAME_SYNTHETIC</p><p>Share this fictional course passage.</p></article>
  </main>
`);
const documents = new Map([
  [shellOrigin + "/rich", shell],
  [shellOrigin + "/same", fixture("Same-origin frame", `
    <article id="same-lesson" class="child-text" aria-label="Child heading" data-course-id="child-course">
      Child exercise <span data-email="CHILD_SYNTHETIC">Practice reading</span>
      <iframe id="nested-frame" title="Nested course exercise" src="/nested"></iframe>
    </article>`, "<style>.child-text { color: rgb(44, 55, 66); }</style>", false)],
  [shellOrigin + "/nested", fixture("Nested exercise", "<p id='nested-lesson'>Deep exercise</p>", "", false)],
  [shellOrigin + "/sandboxed", fixture("Opaque frame", "<p>OPAQUE_FRAME_SYNTHETIC</p>", "", false)],
  [shellOrigin + "/outer", fixture("Course shell only", `
    <header id="outer-header">Shell heading</header>
    <iframe id="ipub-frame" title="Course learning screen" src="${courseOrigin}/lesson?token=IPUB_SRC_SYNTHETIC"
      style="height:440px;width:98%"></iframe>`)],
  [shellOrigin + "/wrong", fixture("Wrong landing page", "<main>Course selection, not the learning screen.</main>")],
  [courseOrigin + "/lesson?token=IPUB_SRC_SYNTHETIC", lesson],
  [courseOrigin + "/lesson", lesson],
]);
for (const origin of [shellOrigin, courseOrigin]) documents.set(origin + "/fixture-userscript.js", source);

const testDirectory = await realpath(fileURLToPath(new URL(".", import.meta.url)));
const profile = await mkdtemp(join(testDirectory, "feedback-browser-"));
const browser = process.env.FEEDBACK_TEST_BROWSER ?? join(
  process.env["ProgramFiles(x86)"] ?? "", "Microsoft", "Edge", "Application", "msedge.exe",
);
// This NUC needs in-process GPU initialization and Playwright's test-only --no-sandbox.
// Real origins stay distinct. Playwright fulfills only the fake pages and drops network traffic.
const browserFlags = JSON.parse(process.env.FEEDBACK_TEST_BROWSER_FLAGS ?? '["--in-process-gpu"]');
const downloads = [];
const requestAttempts = [];
let exporting = false;
let context;
try {
  context = await chromium.launchPersistentContext(profile, {
    executablePath: browser,
    headless: true,
    chromiumSandbox: false,
    acceptDownloads: true,
    downloadsPath: profile,
    serviceWorkers: "block",
    args: [
      "--disable-background-networking", "--disable-component-update", "--no-proxy-server",
      "--host-resolver-rules=MAP * ~NOTFOUND", ...browserFlags,
    ],
  });
  await context.route("**/*", async route => {
    const url = route.request().url();
    if (/^file:/.test(url)) return route.continue();
    if (exporting) requestAttempts.push(url);
    if (exporting || !documents.has(url)) return route.abort();
    await route.fulfill({
      contentType: url.endsWith(".js") ? "text/javascript; charset=utf-8" : "text/html; charset=utf-8",
      body: documents.get(url),
    });
  });
  const live = context.pages()[0];
  live.setDefaultTimeout(8000);
  live.on("dialog", async dialog => {
    requestAttempts.push("dialog: " + dialog.message());
    await dialog.dismiss();
  });
  const reopened = await context.newPage();
  reopened.setDefaultTimeout(8000);
  const reopenDialogs = [];
  reopened.on("dialog", async dialog => {
    reopenDialogs.push(dialog.message());
    await dialog.dismiss();
  });
  reopened.on("request", request => {
    if (!request.url().startsWith("file:") && request.url() !== "about:srcdoc") requestAttempts.push(request.url());
  });

  async function openOuterFeedback() {
    await live.locator("#unipus-ball").click();
    await live.getByText("🛠️ 反馈", { exact: true }).click();
  }

  async function exportPage(view, filename, name) {
    const overlay = view.locator("#unipus-feedback-overlay");
    assert.match(await overlay.innerText(), /公開上傳前.*敏感課程文字/);
    const path = join(profile, name + ".html");
    exporting = true;
    try {
      const [download] = await Promise.all([
        live.waitForEvent("download", { timeout: 8000 }),
        overlay.getByRole("button", { name: "下載已遮罩的完整頁面 HTML" }).click(),
      ]);
      assert.equal(download.suggestedFilename(), filename);
      await download.saveAs(path);
      downloads.push(download.suggestedFilename());
      const html = await readFile(path, "utf8");
      assert.match(html, /^<!DOCTYPE html>/);
      assert.doesNotMatch(html, /SYNTHETIC|fixture@example\.invalid|QkxPQl9T|fixture-userscript|<(?:script|iframe)|(?:\s|&lt;)(?:src|href|srcset|srcdoc|ping|formaction|action|onerror|onload|onclick)="/i);
      await reopened.goto(pathToFileURL(path).href);
      const diagnostic = await reopened.locator("#unipus-feedback-diagnostics").innerText();
      assert.ok(diagnostic.includes("version=" + version));
      assert.match(await reopened.locator("meta[http-equiv=Content-Security-Policy]").getAttribute("content"), /default-src 'none'.*form-action 'none'/);
      assert.equal(await reopened.evaluate(() => window.syntheticPayload), undefined);
      assert.equal(await reopened.locator("#unipus-feedback-overlay,#unipus-course-feedback,#unipus-ball,#unipus-panel,#unipus-log").count(), 0);
      return diagnostic;
    } finally {
      exporting = false;
    }
  }

  await live.goto(shellOrigin + "/rich");
  // Add base/refresh after loading the real fixture, and keep the live fixture from navigating.
  await live.evaluate(() => {
    const base = document.createElement("base");
    base.href = "https://fixture.example.invalid/BASE_SYNTHETIC";
    const inertMeta = document.createElement("meta");
    inertMeta.httpEquiv = "refresh";
    inertMeta.content = "3600;url=/probe/refresh";
    document.head.append(base, inertMeta);
  });
  await openOuterFeedback();
  await live.evaluate(() => {
    document.getElementById("login").value = "LIVE_FORM_SYNTHETIC";
    document.getElementById("unipus-log").append("LOG_SYNTHETIC");
    sessionStorage.setItem("fake", "STORAGE_SYNTHETIC");
    document.cookie = "fake=COOKIE_SYNTHETIC; Secure";
    const child = document.getElementById("same").contentDocument;
    window.beforeExport = [document, child].map(doc => {
      const observer = new MutationObserver(records => window.exportMutations += records.length);
      observer.observe(doc, { subtree: true, attributes: true, childList: true, characterData: true });
      return { doc, observer, html: doc.documentElement.outerHTML };
    });
    window.exportMutations = 0;
  });
  assert.match(await exportPage(live, "unipus-feedback-redacted.html", "rich"),
    /context=ucontent-page[\s\S]*tree\/menu=[1-9]\d*[\s\S]*embedded=1; inaccessible=1; unavailable=0[\s\S]*feedback=user-report; player=idle/);
  assert.ok(await live.evaluate(() => {
    const unchanged = window.beforeExport.every(({ doc, observer, html }) => {
      const records = observer.takeRecords();
      observer.disconnect();
      return records.length === 0 && doc.documentElement.outerHTML === html;
    });
    return unchanged && window.exportMutations === 0 &&
      document.getElementById("login").value === "LIVE_FORM_SYNTHETIC";
  }), "Live parent or child DOM changed during export");

  assert.equal(await reopened.title(), "Fictional course");
  assert.equal(await reopened.locator("html").getAttribute("lang"), "zh-TW");
  assert.equal(await reopened.locator(".page-header").innerText(), "Course header");
  assert.equal(await reopened.locator(".page-footer").innerText(), "Course footer");
  assert.equal(await reopened.locator(".page-footer").evaluate(node => getComputedStyle(node).fontWeight), "700");
  assert.equal(await reopened.locator("#course-main.app.layout").getAttribute("data-layout"), "split");
  const rows = reopened.locator("nav[aria-label='Course directory'][data-course-id=course-42] [role=treeitem]");
  assert.deepEqual(await rows.evaluateAll(nodes => nodes.map(node => node.dataset.nodeId)), ["unit-1", "row-1", "row-2"]);
  assert.equal(await rows.nth(2).getAttribute("data-label"), "[Reading]");
  assert.equal(await reopened.locator("[role=group] #reading[aria-level='2'][data-name=Reading] .name").innerText(), "Reading");
  assert.deepEqual(await reopened.locator("#reading").evaluate(node => {
    const style = getComputedStyle(node);
    return [style.paddingLeft, style.color, style.backgroundImage];
  }), ["24px", "rgb(17, 34, 51)", "none"]);
  assert.deepEqual(await reopened.locator(".graphic").evaluate(node => {
    const style = getComputedStyle(node);
    return [style.height, style.borderTopWidth, style.backgroundImage];
  }), ["8px", "1px", "none"]);
  assert.equal(await reopened.locator("aside").getAttribute("data-app"), "course-shell");
  const state = JSON.parse(await reopened.locator("aside").getAttribute("data-state"));
  assert.equal(state.courseId, "course-42");
  assert.deepEqual(JSON.parse(state.load), { profile: "[REDACTED]", tab: "listen" });
  assert.deepEqual(state.resources, [{ url: shellOrigin + "/course/unit-1?tab=listen" }]);
  assert.equal(state.pluginState, "[REDACTED]");
  assert.equal(await reopened.locator("#free-text").innerText(), "Unclassified fictional prose for manual review.");
  assert.equal(await reopened.locator("main .profile").innerText(), "Course profile label");
  assert.equal(await reopened.locator("#lesson-link").getAttribute("data-unipus-ref-href"), shellOrigin + "/course/unit-1?tab=reading#reading");
  assert.equal(await reopened.locator("#lesson-link").getAttribute("data-link"), shellOrigin + "/course/unit-1?courseId=42");
  assert.equal(await reopened.locator("#unsafe-path,#external-link,#javascript-link").evaluateAll(nodes =>
    nodes.every(node => !node.hasAttribute("data-unipus-ref-href"))), true);
  assert.equal(await reopened.locator("#unsafe-fragment").getAttribute("data-unipus-ref-href"), shellOrigin + "/course/unit-1");
  assert.equal(await reopened.locator("select[name=chapter] option").getAttribute("value"), "chapter-1");
  assert.equal(await reopened.locator("input[type=submit]").getAttribute("value"), "Check answer");
  assert.equal(await reopened.locator("input[type=submit]").isDisabled(), true);
  assert.equal(await reopened.locator("#template").evaluate(node => node.content.querySelector("svg text").textContent), "SVG label");
  assert.equal(await reopened.locator("#template").evaluate(node => node.content.querySelector("svg a").hasAttribute("xlink:href")), false);
  await reopened.locator("#lesson-link").click();
  assert.equal(reopened.url(), pathToFileURL(join(profile, "rich.html")).href);
  const child = reopened.locator("#same[data-unipus-frame=embedded]");
  assert.equal(await reopened.locator("#opaque").getAttribute("data-unipus-frame"), "inaccessible");
  assert.match(await reopened.locator("#opaque").innerText(), /跨來源/);
  assert.match(await child.locator("#same-lesson").innerText(), /^Child exercise Practice reading/);
  assert.equal(await child.locator("#same-lesson").evaluate(node => getComputedStyle(node).color), "rgb(44, 55, 66)");
  assert.match(await child.locator("[data-unipus-diagnostics]").last().innerText(), /context=same-origin-frame.*\n.*\nframes: embedded=1/);
  assert.equal(await child.locator("#nested-frame[data-unipus-frame=embedded] #nested-lesson").innerText(), "Deep exercise");

  await live.evaluate(() => { window.open = (...args) => { window.issueAction = args; }; });
  await live.getByRole("button", { name: /提交 Issue/ }).click();
  assert.deepEqual(await live.evaluate(() => window.issueAction), [
    "https://github.com/uxudjs/UnipusAIAutoPlayer/issues/new", "_blank", "noopener,noreferrer",
  ]);

  await live.goto(shellOrigin + "/outer");
  const course = live.frameLocator("#ipub-frame");
  await course.locator("#unipus-course-feedback").waitFor();
  assert.equal(await live.locator("iframe").count(), 1);
  assert.equal(await live.locator("#ipub-frame").getAttribute("srcdoc"), null);
  assert.equal(await live.locator("#ipub-frame").evaluate(node => node.contentDocument), null);
  await openOuterFeedback();
  assert.match(await exportPage(live, "unipus-feedback-redacted.html", "outer"),
    /directory DOM: slider=0, tree\/menu=0, u3menu=0[\s\S]*embedded=0; inaccessible=1/);
  assert.equal(await reopened.locator("#outer-header").innerText(), "Shell heading");
  assert.equal(await reopened.locator("#ipub-frame").getAttribute("srcdoc"), null);
  assert.equal(await reopened.locator("#ipub-frame").getAttribute("data-unipus-ref-src"), courseOrigin + "/lesson");
  assert.equal(await reopened.locator("#actual-lesson").count(), 0);
  await live.locator("#unipus-feedback-overlay").getByText("✕").click();
  await live.locator("#unipus-ball").click();
  await course.getByRole("button", { name: "課件回饋" }).click();
  assert.match(await exportPage(course, "unipus-course-feedback-redacted.html", "lesson"),
    /context=ipub-course-frame[\s\S]*u3menu=2[\s\S]*feedback=user-report/);
  assert.match(await reopened.locator("#actual-lesson").innerText(), /Lesson unit[\s\S]*Lesson reading[\s\S]*Share this fictional course passage/);
  assert.equal(await reopened.locator("#actual-row").getAttribute("data-unipus-ref-href"), courseOrigin + "/courses/unit-2?lessonId=2");
  assert.equal(await reopened.locator("#outer-header").count(), 0);

  await live.goto(courseOrigin + "/lesson");
  await live.getByRole("button", { name: "課件回饋" }).click();
  assert.match(await exportPage(live, "unipus-course-feedback-redacted.html", "direct"), /context=ipub-course-tab/);

  await live.goto(shellOrigin + "/wrong");
  await openOuterFeedback();
  assert.match(await exportPage(live, "unipus-feedback-redacted.html", "wrong"),
    /context=ucontent-page[\s\S]*directory DOM: slider=0, tree\/menu=0, u3menu=0[\s\S]*embedded=0; inaccessible=0; unavailable=0/);
  assert.equal(await reopened.locator("main").innerText(), "Course selection, not the learning screen.");
  await live.locator("#unipus-feedback-overlay").getByText("✕").click();
  await live.locator("#unipus-feedback-overlay").getByText("⚠️ 目录识别失败").waitFor({ timeout: 25000 });
  assert.match(await exportPage(live, "unipus-feedback-redacted.html", "missing"), /feedback=directory-detection-failed/);
  assert.equal(downloads.length, 6);
  assert.deepEqual(reopenDialogs, []);
  assert.deepEqual(requestAttempts, [], "A feedback export attempted a request or triggered a dialog");
  console.log("PASS: 6 Edge downloads reopened from disk; full course markup, styling, nested frames, cross-origin course UI, privacy, diagnostics, no requests, and live DOM unchanged");
} finally {
  await context?.close();
  const resolvedProfile = await realpath(profile);
  assert.equal(dirname(resolvedProfile), testDirectory);
  await rm(resolvedProfile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
