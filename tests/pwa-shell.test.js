const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.join(__dirname, "..");

test("every file precached by the service worker exists", () => {
  const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  const m = sw.match(/const SHELL = (\[[^\]]*\])/);
  assert.ok(m, "SHELL list not found in sw.js");
  for (const f of JSON.parse(m[1])) {
    assert.ok(fs.existsSync(path.join(root, f)), `missing precached file: ${f}`);
  }
});

test("manifest is valid and its icons exist", () => {
  const mf = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
  assert.ok(mf.name && mf.start_url && mf.icons.length > 0);
  for (const i of mf.icons) {
    assert.ok(fs.existsSync(path.join(root, i.src)), `missing manifest icon: ${i.src}`);
  }
});

test("icons.json parses and is non-empty", () => {
  const d = JSON.parse(fs.readFileSync(path.join(root, "data", "icons.json"), "utf8"));
  assert.ok(Array.isArray(d.icons || d) ? (d.icons || d).length > 0 : Object.keys(d).length > 0);
});
