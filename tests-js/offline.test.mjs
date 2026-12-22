// The offline copy must contain every file the page needs, and nothing missing.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
const dir = new URL("../frontend/", import.meta.url);
const read = (f) => readFileSync(new URL(f, dir), "utf8");
const sw = read("sw.js");
const listed = [...sw.matchAll(/"([\w./-]+\.(?:css|js|png|jpg|html|webmanifest))"/g)].map((m) => m[1]);

test("every file saved for offline use exists", () => {
  assert.ok(listed.length >= 12);
  for (const f of listed) assert.ok(existsSync(new URL(f, dir)), f);
});

test("everything index.html loads is saved, and nothing comes from another site", () => {
  const used = [...read("index.html").matchAll(/<(?:script|link)[^>]*(?:src|href)="([^"]+)"/g)].map((m) => m[1])
    .filter((u) => !u.startsWith("data:") && !u.includes("icon-180"));
  for (const u of used) assert.ok(listed.includes(u), u);
});

test("the deploy stamps the page and the offline worker with the same version", () => {
  const yml = readFileSync(new URL("../.github/workflows/pages.yml", import.meta.url), "utf8");
  assert.match(sw, /const VERSION = "dev";/);
  assert.match(yml, /VERSION = .*GITHUB_SHA::7.*sw\.js/);
  assert.match(yml, /GITHUB_SHA::7.*frontend\/\*\.html/);
});
