const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.join(__dirname, "..");
const icons = JSON.parse(fs.readFileSync(path.join(root, "data", "icons.json"), "utf8"));

test("icons.json is a non-empty array with unique ids", () => {
  assert.ok(Array.isArray(icons) && icons.length > 0);
  assert.equal(new Set(icons.map((i) => i.id)).size, icons.length, "duplicate icon ids");
});

test("every icon has required fields and existing svg/png files", () => {
  for (const i of icons) {
    for (const k of ["id", "name", "slug", "category", "variant", "svg", "png"]) {
      assert.ok(i[k], `${i.id || "?"}: missing ${k}`);
    }
    assert.ok(fs.existsSync(path.join(root, i.svg)), `missing file: ${i.svg}`);
    assert.ok(fs.existsSync(path.join(root, i.png)), `missing file: ${i.png}`);
  }
});

test("categoryCount matches the number of regular icons in each category", () => {
  const counts = new Map();
  for (const i of icons) {
    if (i.variant !== "regular") continue;
    counts.set(i.category, (counts.get(i.category) || 0) + 1);
  }
  for (const i of icons) {
    const n = counts.get(i.category);
    assert.equal(i.categoryCount, n, `${i.id}: categoryCount ${i.categoryCount} != ${n}`);
  }
});

test("manifest is valid RTL Persian PWA manifest", () => {
  const m = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
  assert.equal(m.dir, "rtl");
  assert.equal(m.lang, "fa");
  assert.ok(m.name && m.start_url && m.icons.length > 0);
});

test("recorded svgSize/pngSize match the files on disk", () => {
  for (const i of icons) {
    assert.equal(fs.statSync(path.join(root, i.svg)).size, i.svgSize, `${i.id}: svgSize`);
    assert.equal(fs.statSync(path.join(root, i.png)).size, i.pngSize, `${i.id}: pngSize`);
  }
});

test("README icon and pack counts match icons.json", () => {
  const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
  const fmt = (n) => n.toLocaleString("en-US");
  const regular = icons.filter((i) => i.variant === "regular").length;
  const solid = icons.filter((i) => i.variant === "solid").length;
  assert.ok(readme.includes(`**${fmt(icons.length)} icons**`), "README total icon count is stale");
  assert.ok(readme.includes(`Regular (${fmt(regular)}) and Solid (${fmt(solid)})`), "README pack counts are stale");
});

test("every svg is a well-formed root <svg> element", () => {
  for (const i of icons) {
    const s = fs.readFileSync(path.join(root, i.svg), "utf8").trim();
    assert.match(s, /^(<\?xml[^>]*>\s*)?<svg[\s>]/, `${i.id}: svg root`);
    assert.ok(s.endsWith("</svg>"), `${i.id}: svg not closed`);
  }
});

test("no SVG contains scripts, event handlers or foreignObject", () => {
  for (const i of icons) {
    const svg = fs.readFileSync(path.join(root, i.svg), "utf8");
    assert.ok(!/<script[\s>]/i.test(svg), `${i.svg}: contains <script>`);
    assert.ok(!/\son[a-z]+\s*=/i.test(svg), `${i.svg}: contains an event handler`);
    assert.ok(!/<foreignObject[\s>]/i.test(svg), `${i.svg}: contains foreignObject`);
  }
});

test("index.html has a description meta tag and a non-empty title", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /<meta[^>]+name="description"[^>]+content="[^"]{20,}"/);
  assert.match(html, /<title>[^<]{3,}<\/title>/);
});
