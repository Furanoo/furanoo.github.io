const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, existsSync } = require("node:fs");
const { resolve } = require("node:path");
const home = resolve(__dirname, "..");
const html = readFileSync(resolve(home, "index.html"), "utf8");
const css = readFileSync(resolve(home, "assets/site.css"), "utf8");
const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), (m) => m[1]);
test("all published demos and project anchors remain addressable", () => {
  assert.equal(new Set(ids).size, ids.length);
  for (const id of [
    "about",
    "work",
    "support",
    "sync",
    "harness",
    "lab",
    "monitoring",
    "wifi",
    "cloud",
    "approval",
    "triage",
    "demo",
    "restart",
    "guest",
    "sample",
  ]) {
    assert.ok(ids.includes(id), id);
  }
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.includes(target), target);
  }
});
test("local scripts, images, fonts and styles are packaged", () => {
  for (const [, file] of html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)) {
    assert.ok(existsSync(resolve(home, file)), file);
  }
  const fonts = [...css.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)];
  assert.equal(fonts.length, 3);
  for (const [, file] of fonts) assert.ok(existsSync(resolve(home, "assets", file)), file);
});
test("no embedded resumes, tracking pixels or external script sources", () => {
  assert.doesNotMatch(html, /application\/pdf|\.pdf\b|mailto:|tel:|<iframe|src="(?:https?:|\/\/)/i);
});
