# ROBUD v3.4 배포 안내

## 파일 구분

이 폴더는 실제 배포용 소스입니다. 공개할 파일은 `public/` 안에 있습니다.
별도로 제공한 `ROBUD_WEBSITE_v3_4_preview.html`은 더블클릭해 확인하는 미리보기이며, 서버의 `index.html`로 사용하지 않습니다.
이 문서와 검수 기록, IR 원본, ZIP, 비공개 문서는 `public/`에 넣지 않습니다.

## 기존 프로젝트를 유지해 적용

1. 기존 v3.3 소스와 운영 배포 버전을 백업합니다.
2. 압축을 해제해 `ROBUD_WEBSITE_v3_4` 폴더를 엽니다. 이 안에는 `package.json`, `wrangler.jsonc`, `public/`이 나란히 있습니다.
3. 기존 저장소를 사용하는 경우, 이 폴더 자체를 한 단계 더 넣지 말고 **폴더 안의 파일과 하위 폴더를 기존 프로젝트 루트에 덮어씁니다.** 저장소의 `.git/`과 계정 비밀값은 덮어쓰거나 공유하지 않습니다.
4. 아래 로컬 검사 후, 기존에 사용하던 배포 방식으로 반영합니다.

## 로컬 확인 — 의존성 설치 없이 가능

Node.js 22 이상이 설치된 상태에서 프로젝트 폴더의 터미널을 엽니다.

```sh
npm run check
npm test
npm run preview
```

브라우저에서 `http://localhost:8000`을 엽니다. 종료는 Ctrl+C입니다.
포트가 사용 중이면 `npm run preview -- --port=8001`로 실행합니다.
이 로컬 서버는 해당 컴퓨터에서만 접근할 수 있으며 운영 사이트에 배포하지 않습니다.
`public/index.html`을 직접 더블클릭하면 `/assets/` 같은 경로가 맞지 않으므로, 로컬 서버 또는 별도 단일 HTML 미리보기를 사용합니다.

## Cloudflare Workers 배포

기존 소스의 프로젝트 이름 `solitary-pond-e758`, 공개 폴더 `./public`, `compatibility_date`, `keep_vars`를 그대로 보존했습니다.
현재 운영 계정·도메인 설정은 이 소스 파일만으로 확인할 수 없습니다. 배포 전에 해당 계정의 기존 프로젝트와 일치하는지 확인합니다.
새 프로젝트를 만들거나 도메인·DNS·대표 주소 설정을 변경할 필요는 없습니다. 기존 연결을 유지합니다.

```sh
npm install
npm run build
npx wrangler whoami
```

로그인되어 있지 않으면 `npx wrangler login`으로 기존 운영 계정에 로그인합니다.
위 `whoami` 결과와 프로젝트를 확인한 뒤에만 다음 명령을 실행합니다.

```sh
npm run deploy
```

**이 명령은 로컬 미리보기가 아니라 운영 프로젝트에 새 버전을 배포하는 명령입니다.**
이번 파일 제작 과정에서는 실행하지 않았습니다.
Git 연동 자동 배포를 사용한다면 기존 연결 저장소에 변경 파일을 반영하는 방식과 위 명령 중 기존 운영 방식을 사용합니다.
Workers의 배포 디렉터리는 `wrangler.jsonc`의 `assets.directory`가 지정하는 `public/`이며, 별도의 `dist/` 빌드는 필요하지 않습니다. `npm run build`는 이 정적 소스를 검사하는 명령입니다.

## 배포 후 확인

```sh
npm run check:live
```

이 명령은 `https://robud.kr`을 읽기 전용으로 검사합니다. 파일 업로드, 메일 발송, 검색엔진 등록은 하지 않습니다.
다음 동작은 실제 배포된 사이트에서도 확인합니다.

- 첫 화면과 로고는 능력 증강 메인으로 연결.
- 제품 메뉴에서 능력 증강 → 수중 기동 → 공중 기동 → MOVEL 선택.
- PC 마우스 올리기·클릭·키보드, 모바일 메뉴 펼치기와 스크롤.
- EN/KO 전환 시 현재 제품·페이지 유지. 오류 페이지의 언어 전환은 해당 언어 홈으로 복귀.
- 기존 소프트웨어, People, 로버드 소개, 문의, MOVEL Studio 이동.
- 문의 초안 복사 및 메일 앱 열기. **메일 앱에서 발송해야 실제 문의가 전달됩니다.** 서버 자동 접수는 없습니다.
- 메인·제품 이미지, `/robots.txt`, `/sitemap.xml`, 검색 인증값.

문의 수신까지 확인할 때에는 운영자가 직접 테스트 메일을 발송해 실제 받은편지함에서 확인합니다.
브라우저 캐시로 이전 화면이 보이면 강력 새로고침 후 새로 배포된 버전을 확인합니다.

## 되돌리기

문제가 있으면 백업한 v3.3 소스로 기존 프로젝트에 다시 배포하거나, 운영 계정에서 보관 중인 이전 배포 버전으로 되돌립니다.
새 제품 페이지 링크와 사이트맵이 혼재하지 않도록 소스 전체를 같은 버전으로 유지합니다.

## 공식 문서

2026-12-15 확인. 배포 도구·계정 관련 안내는 공식 문서를 기준으로 확인합니다.
- 정적 자산 시작: https://developers.cloudflare.com/workers/static-assets/get-started/
- 정적 자산 설정: https://developers.cloudflare.com/workers/static-assets/binding/
- Wrangler 설치·지원 환경: https://developers.cloudflare.com/workers/wrangler/install-and-update/
