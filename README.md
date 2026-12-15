# ROBUD — v3.4.0

능력 증강 메인과 제품 펼침 메뉴를 적용한 배포용 정적 웹사이트입니다.

```sh
npm run check
npm test
npm run preview
```

- Node.js 22 이상에서 위 명령을 실행합니다. 로컬 확인은 별도 설치 없이 가능합니다.
- 미리보기: `http://localhost:8000` (Ctrl+C로 종료)
- 공개 파일: `public/` — IR·비공개 문서·검수 자료를 이 폴더에 넣지 않습니다.
- 메인 `/`, 수중 `/underwater/`, 공중 `/aerial/`, MOVEL `/movel/`
- 한국어·영어, 기존 소프트웨어·People·문의·데모를 포함합니다.
- 메뉴: 각 HTML의 header, `navigation.css`, `navigation.js`
- 팀 관리: `content/team.json` 수정 후 `npm run team`
- 배포: `docs/DEPLOY_KO.md` — 기존 Cloudflare 프로젝트·검색 인증값 유지
- 검수: `docs/QA.md` — 운영 서버 반영과 실제 이메일 발송은 별도입니다.
- 문의 초안은 서버에 제출하지 않으며 메일 앱에서 직접 발송합니다.

문의: robudofficial@robud.kr
