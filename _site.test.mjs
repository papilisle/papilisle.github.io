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
    if (/^(mailto:|https:\/\/papilisle\.com\/$|https:\/\/apps\.apple\.com\/app\/id\d+$|\?)/.test(path)) continue;
    if (path.startsWith("#")) assert.ok(html.includes('id="' + path.slice(1) + '"'), path);
    else if (path.startsWith("/")) assert.match(path, /^\/(contour|cloakedit|wayledger)\//);
    else assert.ok(existsSync(path.split("?")[0]), path);
  }
});

test("both languages have dark app previews alongside the light screenshots", () => {
  assert.equal(html.match(/\bPro\b|免费版|付费版/gi), null);
  for (const lang of ["zh", "en"]) {
    for (const view of ["map", "today"]) {
      const name = lang + "-" + view;
      assert.ok(html.includes("/contour/assets/screens/" + name + ".webp"));
      assert.ok(html.includes(name + "-dark.webp"));
    }
  }
});

test("the theme switch can be reached by keyboard and named in both languages", () => {
  assert.match(html, /<button[^>]+id="theme"/);
  assert.match(html, /深色模式/);
  assert.match(html, /Dark mode/);
});

test("CloakEdit has an entry with icons, screenshots and a link in both languages", () => {
  for (const lang of ["zh", "en"]) {
    assert.ok(html.includes('href="/cloakedit/?lang=' + lang + '"'));
    for (const view of ["face-editor", "video-timeline"]) assert.ok(html.includes("/cloakedit/assets/screens/" + lang + "-" + view + ".webp"));
  }
  assert.match(html, /匿影/);
  assert.ok(html.includes('href="https://apps.apple.com/app/id6846910376"'));
  assert.ok(html.includes("/cloakedit/assets/app-store-qr.svg"));
  assert.match(html, /\/cloakedit\/assets\/cloakedit\.webp/);
  assert.match(html, /\/cloakedit\/assets\/cloakedit-dark\.webp/);
});

test("WayLedger has an entry with icons, screenshots and a link in both languages", () => {
  for (const lang of ["zh", "en"]) {
    assert.ok(html.includes('href="/wayledger/?lang=' + lang + '"'));
    for (const view of ["timeline", "folio"]) assert.ok(html.includes("/wayledger/assets/screens/" + lang + "-" + view + ".webp"));
  }
  assert.match(html, /差旅小记/);
  assert.match(html, /\/wayledger\/assets\/wayledger\.webp/);
  assert.match(html, /\/wayledger\/assets\/wayledger-dark\.webp/);
});

test("each app card carries its own look and a tagline in both languages", () => {
  const css = readFileSync("studio.css", "utf8");
  for (const app of ["contour", "cloakedit", "wayledger"]) {
    const card = html.split('<article class="product ' + app + '">')[1]?.split("</article>")[0];
    assert.ok(card, app + " card");
    assert.match(card, /<p class="kicker" lang="zh">[^<]+<\/p>\s*<p class="kicker" lang="en">[^<]+<\/p>/);
    assert.ok(css.includes("." + app + " "), app + " styles");
  }
});
