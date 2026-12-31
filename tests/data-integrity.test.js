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
