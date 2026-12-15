'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const list = ['', 'underwater/', 'aerial/', 'movel/','software/','people/','contact/','privacy/'];
const pages = [...list,...list.map(p=>'en/'+p)].map(p=>'public/'+p+'index.html');
test('Public SEO consistency checks pass',()=>{
 const output=cp.execFileSync(process.execPath,[path.join(root,'scripts/check-seo.cjs')],{encoding:'utf8'});
 assert.match(output,/PASS:/);
});
test('README stays short and operational',()=>{
 const s=read('README.md');
 assert.ok(s.split('\n').length<=24);
 for(const word of ['Figma','사용자가 승인','ChatGPT','AI 보정','이번 패키지'])assert.ok(!s.includes(word));
 assert.ok(s.includes('npm run check'));
});
test('Product stage and demo disclosure remain visible',()=>{
 assert.ok(read('public/index.html').includes('우선 개발 분야'));
 assert.ok(read('public/movel/index.html').includes('보정 이미지'));
 assert.ok(read('public/movel/index.html').includes('비의료 운동용 개발 시제품'));
 assert.ok(read('public/software/index.html').includes('시뮬레이션 데모'));
 assert.ok(read('public/studio/index.html').includes('안전 사양이 아닙니다'));
});
test('No production commentary remains in public introductions',()=>{
 for(const p of pages) assert.ok(!/AI 보정|AI-retouched|도메인 연결 전 시안|사용자가 승인/.test(read(p)),p);
});
test('Structured data contains no invented offers or ratings',()=>{
 for(const p of pages) {
  const s=read(p);const json=s.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
  const graph=JSON.parse(json)['@graph'];
  assert.ok(graph.some(n=>n['@type']==='Organization'));
  assert.ok(graph.some(n=>n['@type']==='WebSite'));
  assert.ok(!/"(?:offers|review|aggregateRating)"/.test(json));
 }
});
test('Cloudflare project is preserved and public assets are explicitly allowlisted',()=>{
 const config=JSON.parse(read('wrangler.jsonc'));
 assert.equal(config.name,'solitary-pond-e758');assert.equal(config.assets.directory,'./public');
 assert.equal(Object.keys(JSON.parse(read('docs/PUBLIC_ASSET_MANIFEST.json'))).length,27);
});
