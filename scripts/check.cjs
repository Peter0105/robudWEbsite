const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),pub=path.join(root,'public');
let assertions=0;
function check(ok,msg){assert(ok,msg);assertions++;}
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?files(path.join(dir,x.name)):[path.join(dir,x.name)]);}
const all=files(pub), pages=all.filter(p=>p.endsWith('.html'));
for(const f of all.filter(p=>p.endsWith('.js')))cp.execFileSync(process.execPath,['--check',f],{stdio:'inherit'});
for(const file of pages){
 const s=fs.readFileSync(file,'utf8');
 const rel=path.relative(pub,file).replaceAll(path.sep,'/');
 check((s.match(/<title>/g)||[]).length===1,rel+': one title');
 check((s.match(/name="description"/g)||[]).length===1,rel+': one description');
 check(s.includes('rel="canonical" href="https://robud.kr/'),rel+': canonical');
 check(s.includes('name="naver-site-verification" content="5ba5abf4e7b110651efd0fb26febafb31836d2d0"'),rel+': Naver verification preserved');
 check(s.includes('lang="ko"')||s.includes('lang="en"'),rel+': document language');
 check((s.match(/<h1(?:\s[^>]*)?>/g)||[]).length===1,rel+': one h1');
 const unlisted=rel.includes('studio/')||rel.endsWith('404.html');
 check(s.includes(`name="robots" content="${unlisted?'noindex,follow':'index,follow'}"`),rel+': indexability');
 const idList=[...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 check(new Set(idList).size===idList.length,rel+': unique element IDs');
 for(const match of s.matchAll(/\b(?:src|href)="([^"]+)"/g)){
  const link=match[1];if(/^(?:https?:|mailto:|data:|tel:|javascript:)/.test(link))continue;
  const [target,hash]=link.split('#');const filePart=target.split('?')[0];
  let dest=filePart?(filePart.startsWith('/') ? path.resolve(pub, '.'+decodeURIComponent(filePart)) : path.resolve(path.dirname(file),decodeURIComponent(filePart))):file;
  check(dest.startsWith(pub+path.sep)||dest===pub,rel+': link remains within public');
  if(fs.existsSync(dest)&&fs.statSync(dest).isDirectory())dest=path.join(dest,'index.html');
  check(fs.existsSync(dest),rel+': missing '+link);
  if(hash && dest.endsWith('.html'))check(fs.readFileSync(dest,'utf8').includes(`id="${hash}"`),rel+': missing fragment '+link);
 }
 for(const match of s.matchAll(/<img\b[^>]*>/g)){check(/\balt="[^"]*"/.test(match[0]),rel+': image alt');check(/\bwidth="\d+"/.test(match[0])&&/\bheight="\d+"/.test(match[0]),rel+': image dimensions');}
 for(const match of s.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)){JSON.parse(match[1]);assertions++;}
}
const crypto=require('node:crypto');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'docs','PUBLIC_ASSET_MANIFEST.json'),'utf8'));
const actualAssets=all.filter(p=>p.startsWith(path.join(pub,'assets')+path.sep));
const assets=actualAssets.map(p=>path.relative(pub,p).replaceAll(path.sep,'/'));
check(assets.length===Object.keys(manifest).length,'exact public image allowlist');
for(const [i,key] of assets.entries()){
 check(Boolean(manifest[key]),'Unexpected public asset: '+key);
 check(crypto.createHash('sha256').update(fs.readFileSync(actualAssets[i])).digest('hex')===manifest[key].sha256,'Approved asset hash: '+key);
}
check(!all.some(p=>/\.(?:zip|pdf|pptx|psd|step|stl|obj|blend|docx)$/i.test(p)),'No raw archives, CAD, IR or internal source documents in public');
check(!all.some(p=>/(?:inside|internal|cutaway|schematic|prototype-original)/i.test(path.basename(p))),'No internal-structure photo names');
for(const file of all.filter(p=>/\.(?:js|html)$/.test(p))){const s=fs.readFileSync(file,'utf8');check(!/(?:requestDevice\s*\(|getPrimaryService\s*\(|writeValue\s*\(|WebSocket\s*\(|sendCommand\s*\()/.test(s),'No hardware/protocol control: '+file);}
const robots=fs.readFileSync(path.join(pub,'robots.txt'),'utf8');check(robots.includes('User-agent: *\nAllow: /'),'Crawling permitted');check(robots.includes('Sitemap: https://robud.kr/sitemap.xml'),'Sitemap declared');
const config=JSON.parse(fs.readFileSync(path.join(root,'wrangler.jsonc'),'utf8'));
check(config.name==='solitary-pond-e758','Existing Worker name preserved');check(config.assets.directory==='./public','Static root preserved');
const index=fs.readFileSync(path.join(pub,'index.html'),'utf8');const d=index.match(/name="description" content="([^"]+)"/)[1];check([...d].length<=80,'Korean description <=80 characters');
const people=fs.readFileSync(path.join(pub,'people','index.html'),'utf8');for(const name of ['박준혁','정희윤','육성훈','서창현'])check(people.includes(name),'Team member '+name);
check(!people.includes('이장원'), 'No superseded team member in People');

check(!fs.existsSync(path.join(pub,'assets','people')),'No member photo asset directory');
const teamData=JSON.parse(fs.readFileSync(path.join(root,'content','team.json'),'utf8'));
check(teamData.every(p=>!Object.hasOwn(p,'photo')),'No member photo references in team data');
for(const file of ['index.html','people/index.html','en/index.html','en/people/index.html']){
 const text=fs.readFileSync(path.join(pub,file),'utf8');
 const teamBlock=text.match(/<!-- ROBUD_TEAM_START -->([\s\S]*?)<!-- ROBUD_TEAM_END -->/);
 check(Boolean(teamBlock),'Team region exists: '+file);
 check(!/<img\b|<svg\b|person-portrait|avatar|photo-placeholder|assets\/people\//i.test(teamBlock[1]),'No photos or image placeholders in team: '+file);
 check((teamBlock[1].match(/class="person(?: person-full)?"/g)||[]).length===4,'Exactly four team profiles: '+file);
}

console.log(`PASS: ${assertions} static assertions; ${pages.length} HTML pages; ${all.filter(p=>p.endsWith('.js')).length} JavaScript syntax checks; ${assets.length} whitelisted assets.`);
