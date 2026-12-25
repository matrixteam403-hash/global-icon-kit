const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const appSource = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const start = appSource.indexOf("  function loadImage(src) {");
const end = appSource.indexOf("  /* ---------- one icon as a ZIP", start);
if (start < 0 || end < 0) throw new Error("Could not locate the image conversion functions in app.js");
const conversionSource = appSource.slice(start, end);

function createHarness({ imageLoadFails = false } = {}) {
  const createdUrls = [];
  const revokedUrls = [];
  const timers = [];
  const messages = [];
  const attributes = new Map();
  const button = {
    innerHTML: "Convert",
    textContent: "",
    disabled: false,
    setAttribute(name, value) { attributes.set(name, value); },
    removeAttribute(name) { attributes.delete(name); }
  };
  let urlNumber = 0;

  const sandbox = {
    URL: {
      createObjectURL(blob) {
        const url = `blob:test-${++urlNumber}`;
        createdUrls.push({ url, blob });
        return url;
      },
      revokeObjectURL(url) { revokedUrls.push(url); }
    },
    Blob: class Blob {
      constructor(parts, options = {}) { this.parts = parts; this.type = options.type || ""; }
    },
    Image: class Image {
      set src(value) {
        this._src = value;
        queueMicrotask(() => {
          if (imageLoadFails) this.onerror(new Error("decode failed"));
          else this.onload();
        });
      }
    },
    fetch: async () => ({ ok: true, text: async () => "<svg></svg>" }),
    DOMParser: class DOMParser {
      parseFromString() {
        const attrs = new Map();
        return {
          documentElement: {
            getAttribute(name) { return attrs.has(name) ? attrs.get(name) : null; },
            setAttribute(name, value) { attrs.set(name, String(value)); }
          }
        };
      }
    },
    XMLSerializer: class XMLSerializer {
      serializeToString() { return "<svg></svg>"; }
    },
    document: {
      createElement(name) {
        if (name === "canvas") {
          return {
            getContext() { return { fillRect() {}, drawImage() {} }; },
            toBlob(callback, mime) { callback({ type: mime }); }
          };
        }
        if (name === "a") return { click() {}, remove() {} };
        throw new Error(`Unexpected element: ${name}`);
      },
      body: { appendChild() {} }
    },
    $: selector => selector === "#convBtn" ? button : null,
    t: (...parts) => parts.join(" "),
    toast: message => messages.push(message),
    nf: String,
    setTimeout: callback => { timers.push(callback); return timers.length; }
  };

  vm.runInNewContext(`${conversionSource}\nglobalThis.testConvert = convert;`, sandbox);
  return { convert: sandbox.testConvert, attributes, button, createdUrls, revokedUrls, timers, messages };
}

test("revokes the temporary SVG URL when image decoding fails", async () => {
  const harness = createHarness({ imageLoadFails: true });

  await harness.convert({ svg: "/icon.svg", slug: "icon", variant: "regular" }, "png", 256);

  assert.deepEqual(harness.revokedUrls, ["blob:test-1"]);
  assert.equal(harness.button.disabled, false);
  assert.equal(harness.attributes.has("aria-busy"), false);
  assert.match(harness.messages.at(-1), /conv\.fail/);
});

test("keeps successful conversion behavior and revokes its temporary SVG URL", async () => {
  const harness = createHarness();

  await harness.convert({ svg: "/icon.svg", slug: "icon", variant: "regular" }, "png", 256);

  assert.deepEqual(harness.revokedUrls, ["blob:test-1"]);
  assert.equal(harness.createdUrls.length, 2);
  assert.equal(harness.timers.length, 1);
  assert.equal(harness.button.disabled, false);
  assert.equal(harness.attributes.has("aria-busy"), false);
  assert.match(harness.messages.at(-1), /conv\.ok/);
});
