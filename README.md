# ROBUD

착용형 로봇 Movel 공식 웹사이트. Node.js 18 이상.

```sh
npm run check
npm test
```

- 화면·문구: `public/`
- 팀 정보: `content/team.json` 수정 후 `npm run team`
- 미리보기: `python -m http.server 8000 --directory public`
- 배포: `main`에 푸시하면 Cloudflare에서 자동 배포
- 배포 후 점검: `npm run check:live`

문의: robudofficial@robud.kr
