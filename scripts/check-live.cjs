'use strict';
// Read-only HTTP checks. Does not deploy files or submit URLs to search engines.
const fs = require('node:fs');
const path = require('node:path');
const origin = 'https://robud.kr';
const argument = process.argv.find(v => v.startsWith('--base='));
const base = (argument ? argument.slice(7) : origin).replace(/\/$/, '');
const sitemap = fs.readFileSync(path.resolve(__dirname, '../public/sitemap.xml'), 'utf8');
const expected = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
let failures = 0, warnings = 0;
function log(level, message) {
  console.log(`${level.padEnd(5)} ${message}`);
  if (level === 'FAIL') failures++;
  if (level === 'WARN') warnings++;
}
async function get(url, redirect = 'follow') {
  try {
    const response = await fetch(url, {redirect, signal: AbortSignal.timeout(15000), headers: {'User-Agent': 'ROBUD-SiteCheck/1.0', 'Cache-Control': 'no-cache'}});
    return {status: response.status, url: response.url, headers: response.headers, body: await response.text()};
  } catch (error) {
    log('FAIL', `${url} — 요청 실패: ${error.cause?.code || error.message}. 실행 환경의 DNS·네트워크도 확인하세요.`);
    return null;
  }
}
function titleCount(html) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || '';
  return (head.match(/<title\b[^>]*>/gi) || []).length;
}
async function checkPage(canonical) {
  const route = new URL(canonical).pathname;
  const result = await get(base + route); if (!result) return;
  if (result.status !== 200) return log('FAIL', `${route} — HTTP ${result.status}`);
  if (!/text\/html/i.test(result.headers.get('content-type') || '')) log('FAIL', `${route} — HTML 응답이 아닙니다.`);
  if (titleCount(result.body) !== 1) log('FAIL', `${route} — head의 title 개수가 1개가 아닙니다.`);
  if (!result.body.includes(`rel="canonical" href="${canonical}"`)) log('FAIL', `${route} — canonical을 확인하세요.`);
  if (/noindex/i.test(result.headers.get('x-robots-tag') || '') || /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(result.body)) log('FAIL', `${route} — noindex 설정이 있습니다.`);
  if (route === '/' && !result.body.includes('content="5ba5abf4e7b110651efd0fb26febafb31836d2d0"')) log('FAIL', '/ — 네이버 인증 태그가 없습니다.');
  log('INFO', `${route} — HTTP 200, title ${titleCount(result.body)}개`);
}
async function main() {
  if (typeof fetch !== 'function') throw new Error('Node.js 18 이상이 필요합니다.');
  console.log(`ROBUD 배포 점검: ${base}\n`);
  const robots = await get(base + '/robots.txt');
  if (robots) {
    if (robots.status !== 200 || !/text\/plain/i.test(robots.headers.get('content-type') || '') || !robots.body.includes('User-agent: *') || !robots.body.includes('Allow: /') || /^Disallow:\s*\/\s*$/m.test(robots.body)) log('FAIL', 'robots.txt — 응답 코드·형식·규칙 확인 필요');
    else log('PASS', 'robots.txt — HTTP 200, 텍스트, 전체 수집 허용');
    if (!robots.body.includes('Sitemap: https://robud.kr/sitemap.xml')) log('FAIL', 'robots.txt — 사이트맵 주소 불일치');
  }
  const map = await get(base + '/sitemap.xml');
  if (map) {
    const urls = [...map.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
    const missing = expected.filter(u => !urls.includes(u));
    if (map.status !== 200 || missing.length || urls.length !== expected.length) log('FAIL', `사이트맵 ${urls.length}개 URL / 예상 ${expected.length}개 — 최신 배포·파일을 확인하세요.`);
    else log('PASS', `사이트맵 — 공개 페이지 ${urls.length}개`);
    if (/text\/html/i.test(map.headers.get('content-type') || '')) log('FAIL', 'sitemap.xml 대신 HTML이 반환됩니다.');
  }
  for (let i = 0; i < expected.length; i += 3) await Promise.all(expected.slice(i, i + 3).map(checkPage));
  if (!argument) {
    for (const url of ['http://robud.kr/', 'https://www.robud.kr/', 'https://www.robud.kr/people/?ref=seo-check']) {
      const r = await get(url, 'manual'); if (!r) continue;
      const target = new URL(url); target.protocol = 'https:'; target.hostname = 'robud.kr';
      const location = r.headers.get('location');
      const actual = location ? new URL(location, url).href : '';
      if ([301, 308].includes(r.status) && actual === target.href) log('PASS', `${url} — ${r.status} ${actual}`);
      else log('WARN', `${url} — ${r.status}, Location: ${location || '없음'}. 대표 주소 리디렉션을 확인하세요.`);
    }
  }
  console.log(`\n오류 ${failures} / 확인 필요 ${warnings}`);
  console.log('이 검사는 일반 HTTP 응답만 확인합니다. Googlebot·Yeti 접근과 색인 여부는 각 검색 도구에서 확인하세요.');
  if (failures) process.exitCode = 1;
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
