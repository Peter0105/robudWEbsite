'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {spawn} = require('node:child_process');

test('Local preview serves only public files, handles errors, and never accepts submissions', {timeout:15000}, async () => {
  const port = 30000 + process.pid % 20000;
  const child = spawn(process.execPath,[path.join(__dirname,'preview.cjs'),`--port=${port}`],{stdio:['ignore','pipe','pipe']});
  try {
    await new Promise((resolve,reject)=>{
      child.stdout.once('data',resolve);
      child.once('error',reject);
      child.once('exit',code=>reject(new Error('preview server exited: '+code)));
    });
    const base=`http://127.0.0.1:${port}`;
    let response=await fetch(base+'/');
    assert.equal(response.status,200);
    assert.ok((await response.text()).includes('더 강한 작업 능력'));
    response=await fetch(base+'/underwater?source=qa',{redirect:'manual'});
    assert.equal(response.status,308);
    assert.equal(response.headers.get('location'),'/underwater/?source=qa');
    response=await fetch(base+'/assets/capabilities/augmentation.webp',{method:'HEAD'});
    assert.equal(response.status,200);
    assert.equal(response.headers.get('content-type'),'image/webp');
    assert.equal((await response.arrayBuffer()).byteLength,0);
    response=await fetch(base+'/missing-page/');
    assert.equal(response.status,404);
    assert.ok((await response.text()).includes('lang="ko"'));
    response=await fetch(base+'/en/missing-page/');
    assert.equal(response.status,404);
    assert.ok((await response.text()).includes('lang="en"'));
    for(const route of ['/.env','/docs/DEPLOY_KO.md','/_headers','/%2e%2e%2fpackage.json']) {
      response=await fetch(base+route);
      assert.ok([403,404].includes(response.status),route);
    }
    response=await fetch(base+'/contact/',{method:'POST',body:'not a real inquiry'});
    assert.equal(response.status,405);
    response=await fetch(base+'/studio/');
    assert.equal(response.headers.get('x-robots-tag'),'noindex, follow');
  } finally { child.kill('SIGTERM'); }
});
