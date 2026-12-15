'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../public');
const walk = dir => fs.readdirSync(dir, {withFileTypes:true}).flatMap(f => f.isDirectory() ? walk(path.join(dir,f.name)) : [path.join(dir,f.name)]);
const pages = walk(root).filter(f => f.endsWith('.html'));
const read = file => fs.readFileSync(file,'utf8');
const attr = (tag,name) => tag.match(new RegExp('\\b'+name+'="([^"]*)"'))?.[1];
const listLinks = s => [...s.matchAll(/<a\b[^>]*>/g)].map(m=>attr(m[0],'href'));

test('All 20 HTML pages carry four product destinations, in approved order',()=>{
  assert.equal(pages.length,20);
  for(const file of pages){
    const s=read(file), en=path.relative(root,file).replaceAll(path.sep,'/').startsWith('en/');
    const base=en?'/en/':'/';
    const expected=[base,base+'underwater/',base+'aerial/',base+'movel/'];
    for(const cls of ['product-menu-list','mobile-product-list']){
      const ul=s.match(new RegExp('<ul\\b[^>]*class="'+cls+'"[^>]*>([\\s\\S]*?)</ul>'));
      assert.ok(ul, file+': '+cls); assert.deepEqual(listLinks(ul[1]),expected,file);
    }
    assert.ok(s.includes('src="/navigation.js"'));
    assert.ok(s.includes('href="/navigation.css"'));
    assert.ok(s.includes('aria-controls="product-menu"'));
    assert.ok(s.includes('aria-controls="mobile-product-menu"'));
  }
});
test('Language switches preserve content routes; error pages recover to translated home',()=>{
  for(const file of pages){
    const relative=path.relative(root,file).replaceAll(path.sep,'/');
    const route='/'+relative.replace(/index\.html$/,'');
    const expected=relative.endsWith('404.html') ? (relative.startsWith('en/') ? '/' : '/en/') : (relative.startsWith('en/')?route.replace(/^\/en\//,'/'):'/en'+route);
    const s=read(file),tag=(s.match(/<a\b[^>]*>/g)||[]).find(t=>attr(t,'class')==='language');
    assert.equal(attr(tag||'','href'),expected,file);
  }
});
test('Logo and company links resolve to capability home and about section',()=>{
  for(const file of pages){
    const s=read(file),base=path.relative(root,file).replaceAll(path.sep,'/').startsWith('en/')?'/en/':'/';
    const tag=(s.match(/<a\b[^>]*>/g)||[]).find(t=>attr(t,'class')==='brand');
    assert.equal(attr(tag||'','href'),base,file);
    assert.ok(s.includes('href="'+base+'#about"'));
  }
});
test('Capability pages retain development-stage disclosures in both languages',()=>{
  for(const base of ['', 'en/']){
    for(const route of ['', 'underwater/', 'aerial/']){
      const s=read(path.join(root,base+route+'index.html'));
      assert.ok(/개발 개념 이미지|concept/i.test(s));
      assert.ok(/개발 범위 안내|Development scope/i.test(s));
    }
  }
});
test('Review iframe and embedded offline preview do not leak into deployed pages',()=>{
  for(const file of pages){
    const s=read(file);
    assert.ok(!/id="site-preview"|const PAGES=|__ROBUD_ASSET__|ROBUD \/ PREVIEW 02/.test(s),file);
    assert.ok(!/data:image\/[^;]+;base64/.test(s),file);
  }
});
test('Release version is final and all public assets remain separate files',()=>{
  const pkg=JSON.parse(read(path.resolve(root,'../package.json')));
  assert.equal(pkg.version,'3.4.0');
  assert.ok(pkg.scripts.preview.includes('preview.cjs'));
});
