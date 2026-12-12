'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const root = path.resolve(__dirname,'..');
const get = rel => fs.readFileSync(path.join(root,rel),'utf8');
const team = JSON.parse(get('content/team.json'));

test('Team follows the exact IR v21 p17 order and role split', () => {
  assert.deepEqual(team.map(p=>p.name), ['박준혁','정희윤','육성훈','서창현']);
  assert.deepEqual(team.map(p=>p.role[0]), ['대표 · 연구 총괄','하드웨어 구동부·제어','하드웨어 착용부·제작','사업화·실증']);
  for(const p of team) assert.equal(p.source.document,'로버드_Movel_IR_v21.pdf');
});
for(const page of ['index.html','people/index.html','en/index.html','en/people/index.html']) {
  test(`Text-only team names and roles are pre-rendered without JavaScript: ${page}`,()=>{
    const s=get('public/'+page);
    assert.ok(!/person-portrait|assets\/people\//.test(s));
    assert.equal((s.match(/class="person(?: person-full)?"/g)||[]).length,4);
    for(const p of team){ assert.ok(s.includes(p.name)); assert.ok(s.includes(p.role[page.startsWith('en/')?1:0].replaceAll('&','&amp;'))); }
    assert.ok(!s.includes('이장원'));
  });
}
test('All twelve marketed routes are in the sitemap; simulation is not',()=>{
  const xml=get('public/sitemap.xml');
  assert.equal((xml.match(/<loc>/g)||[]).length,12);
  assert.ok(xml.includes('https://robud.kr/people/'));
  assert.ok(xml.includes('https://robud.kr/en/people/'));
  assert.ok(!xml.includes('/studio/'));
});
test('Published demo remains noindex and hardware-free',()=>{
  for(const page of ['studio/index.html','en/studio/index.html']) assert.ok(get('public/'+page).includes('name="robots" content="noindex,follow"'));
  for(const fn of ['studio/demo.js','studio/demo-engine.js']) assert.ok(!/navigator\.bluetooth|requestDevice|WebSocket|sendCommand/.test(get('public/'+fn)));
});
test('Source-specified office and public mailbox remain present',()=>{
  assert.ok(get('public/contact/index.html').includes('대구테크비즈센터 408호'));
  assert.ok(get('public/contact/index.html').includes('robudofficial@robud.kr'));
  assert.ok(get('public/en/contact/index.html').includes('Room 408'));
});
test('Team build is repeatable and does not modify unrelated HTML',()=>{
  const pages=['index.html','people/index.html','en/index.html','en/people/index.html'];
  const before=pages.map(p=>get('public/'+p));
  cp.execFileSync(process.execPath,[path.join(root,'scripts/build-team.cjs')]);
  assert.deepEqual(pages.map(p=>get('public/'+p)),before);
});

test('Release includes no portrait files or placeholder avatars',()=>{
  assert.ok(!fs.existsSync(path.join(root,'public/assets/people')));
  for(const p of team) assert.ok(!Object.hasOwn(p,'photo'));
  for(const rel of ['index.html','people/index.html','en/index.html','en/people/index.html']){
    const block=get('public/'+rel).match(/<!-- ROBUD_TEAM_START -->([\s\S]*?)<!-- ROBUD_TEAM_END -->/)[1];
    assert.ok(!/<img\b|<svg\b|avatar|placeholder/i.test(block));
  }
});
