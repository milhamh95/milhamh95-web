// Fails when a built page downloads more than its budget. Run after `astro build`.
import { existsSync, globSync, readFileSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";

const KB = 1024;
// Text is measured gzipped, fonts and images as stored. About 20% above the sizes of December 2026.
const BUDGET = { html: 8 * KB, css: 17 * KB, js: 3 * KB, fonts: 42 * KB, images: 90 * KB };

const file = (url) => `dist${url.split(/[?#]/)[0]}`;
const gzipped = (path) => gzipSync(readFileSync(path)).length;
const matches = (text, pattern) => [...new Set([...text.matchAll(pattern)].map((match) => match[1]))];

/** A script and everything it imports statically. */
function scripts(url, seen = new Set()) {
  if (seen.has(url)) return seen;
  seen.add(url);
  const source = readFileSync(file(url), "utf8");
  for (const name of matches(source, /(?:from|import)\s*["']\.\/([^"']+\.js)["']/g)) {
    scripts(url.replace(/[^/]+$/, name), seen);
  }
  return seen;
}

function measure(page) {
  const html = readFileSync(page, "utf8");
  const sum = (urls, size) => urls.filter((url) => existsSync(file(url))).reduce((total, url) => total + size(file(url)), 0);
  const entries = matches(html, /(?:<script[^>]*\ssrc|component-url|renderer-url)="(\/[^"]+\.js)"/g);
  const js = new Set(entries.flatMap((url) => [...scripts(url)]));
  return {
    html: gzipped(page),
    css: sum(matches(html, /<link[^>]*href="(\/[^"]+\.css)"/g), gzipped),
    js: sum([...js], gzipped),
    fonts: sum(matches(html, /<link rel="preload" href="(\/[^"]+\.woff2)"/g), (path) => statSync(path).size),
    images: sum(matches(html, /<img[^>]*\ssrc="(\/[^"]+)"/g), (path) => statSync(path).size),
  };
}

const pages = globSync("dist/**/*.html").sort();
if (pages.length === 0) throw new Error("No pages in dist/. Run the build first.");

const largest = {};
const failures = [];
for (const page of pages) {
  for (const [kind, size] of Object.entries(measure(page))) {
    if (!largest[kind] || size > largest[kind].size) largest[kind] = { size, page };
    if (size > BUDGET[kind]) failures.push(`${page}: ${kind} ${(size / KB).toFixed(1)} KB, budget ${BUDGET[kind] / KB} KB`);
  }
}

console.log(`Largest of ${pages.length} pages:`);
for (const [kind, { size, page }] of Object.entries(largest)) {
  console.log(`  ${kind.padEnd(7)}${(size / KB).toFixed(1).padStart(6)} / ${BUDGET[kind] / KB} KB  ${page}`);
}
if (failures.length > 0) {
  console.error(`\nOver budget:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
