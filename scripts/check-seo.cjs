'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const pub = path.join(root, 'public');
const origin = 'https://robud.kr';
const expected = ['', 'underwater/', 'aerial/', 'movel/', 'software/', 'people/', 'contact/', 'privacy/'];
const routes = [...expected, ...expected.map(p => 'en/' + p)];
const read = file => fs.readFileSync(path.join(pub, file), 'utf8');
const titleSet = new Set(), descriptionSet = new Set();
let assertions = 0;
function check(value, message) { assert.ok(value, message); assertions++; }
function attr(tag, key) {
  const hit = tag.match(new RegExp('\\b' + key + '\\s*=\\s*(["\x27])(.*?)\\1', 'is'));
  return hit ? hit[2] : '';
}
function meta(html, name) {
  const tag = (html.match(/<meta\b[^>]*>/gi) || []).find(t => attr(t, 'name') === name);
  return tag ? attr(tag, 'content') : '';
}
function link(html, rel) {
  return (html.match(/<link\b[^>]*>/gi) || []).filter(t => attr(t, 'rel') === rel);
}
function textDecode(s) { return s.replaceAll('&amp;', '&').replaceAll('&#x27;', "'").replaceAll('&#39;', "'").replaceAll('&quot;', '"'); }
const xml = read('sitemap.xml');
const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
check(new Set(locs).size === locs.length, 'Duplicate sitemap URL');
check(locs.length === routes.length, 'Sitemap must contain 16 public routes');
check(xml.includes('http://www.sitemaps.org/schemas/sitemap/0.9'), 'Invalid sitemap namespace');
for (const route of routes) {
  const html = read(route + 'index.html');
  const url = origin + '/' + route;
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1];
  check(Boolean(head), `${route}: head missing`);
  const titles = [...head.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  check(titles.length === 1, `${route}: needs exactly one title in head`);
  const title = textDecode(titles[0][1].trim());
  check(!titleSet.has(title), `${route}: duplicate page title`); titleSet.add(title);
  const descTags = (head.match(/<meta\b[^>]*>/gi) || []).filter(t => attr(t, 'name') === 'description');
  check(descTags.length === 1, `${route}: needs exactly one description`);
  const description = textDecode(attr(descTags[0], 'content'));
  check(!descriptionSet.has(description), `${route}: duplicate description`); descriptionSet.add(description);
  check(description.length > 20, `${route}: description too short`);
  if (!route.startsWith('en/')) check([...description].length <= 80, `${route}: Korean description exceeds 80 characters`);
  check(meta(head, 'robots') === 'index,follow', `${route}: public page is noindex`);
  const canonical = link(head, 'canonical');
  check(canonical.length === 1 && attr(canonical[0], 'href') === url, `${route}: incorrect canonical`);
  check(locs.includes(url), `${route}: missing from sitemap`);
  check((html.match(/<h1\b/gi) || []).length === 1, `${route}: needs one h1`);
  const alternates = link(head, 'alternate');
  const koPath = route.replace(/^en\//, '');
  for (const [language, target] of [['ko', origin + '/' + koPath], ['en', origin + '/en/' + koPath], ['x-default', origin + '/' + koPath]]) {
    check(alternates.some(t => attr(t, 'hreflang') === language && attr(t, 'href') === target), `${route}: missing ${language} alternate`);
  }
  const raw = [...head.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  check(raw.length === 1, `${route}: structured data block`);
  const json = JSON.parse(raw[0][1]), graph = json['@graph'];
  check(json['@context'] === 'https://schema.org' && Array.isArray(graph), `${route}: invalid schema graph`);
  const org = graph.find(n => n['@type'] === 'Organization');
  check(org?.url === origin + '/' && org.email === 'robudofficial@robud.kr', `${route}: organization identity`);
  check(graph.some(n => n['@type'] === 'WebSite' && n.url === origin + '/'), `${route}: site identity missing`);
  check(graph.some(n => n['@type'] === 'WebPage' && n.url === url), `${route}: page identity missing`);
  check(!/"(?:aggregateRating|review|offers)"/.test(raw[0][1]), `${route}: unsupported commercial claims in schema`);
  check(!/<a\b[^>]*href="[^"]*\/index\.html(?:[?#"])/i.test(html), `${route}: index.html navigation alias`);
  check(!/AI-retouched|AI 보정|사용자가 승인|Figma 화면|도메인 연결 전 시안/.test(html), `${route}: production commentary remains`);
}
for (const route of ['studio/', 'en/studio/']) {
  check(!locs.includes(origin + '/' + route), `${route}: demo in sitemap`);
  check(meta(read(route + 'index.html'), 'robots') === 'noindex,follow', `${route}: demo must remain noindex`);
}
const headers = read('_headers');
const globalBlock = headers.match(/^\/\*\s*\n((?:[ \t].*\n?)*)/m)?.[1] || '';
check(!/noindex|nofollow/i.test(globalBlock), 'Global search exclusion header');
check(read('robots.txt').includes('User-agent: *\nAllow: /'), 'Robots must allow crawling');
console.log(`PASS: ${assertions} SEO assertions; ${routes.length} public URLs; unique metadata and canonical paths.`);
