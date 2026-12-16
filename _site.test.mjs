import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const html = readFileSync("index.html", "utf8");

test("the studio keeps its domain, identity and contact address", () => {
  assert.equal(readFileSync("CNAME", "utf8").trim(), "papilisle.com");
  assert.match(html, /蝶屿工作室/);
  assert.match(html, /Papilisle Studio/);
  assert.match(html, /href="mailto:papilisle@gmail.com"/);
});

test("language switches and the public project lead to the selected language", () => {
  for (const lang of ["zh", "en"]) {
    assert.ok(html.includes('href="?lang=' + lang + '"'));
    assert.ok(html.includes('href="/contour/?lang=' + lang + '"'));
  }
});

test("anchors resolve and only public project paths are referenced", () => {
  for (const [, path] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(mailto:|https:\/\/papilisle\.com\/$|\?)/.test(path)) continue;
    if (path.startsWith("#")) assert.ok(html.includes('id="' + path.slice(1) + '"'), path);
    else if (path.startsWith("/")) assert.match(path, /^\/contour\//);
    else assert.ok(existsSync(path), path);
  }
});
