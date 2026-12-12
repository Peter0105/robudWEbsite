# ROBUD / Movel — 제품 중심 홈페이지 + People

이 패키지는 승인한 외관 보정 이미지, Movel 제품 소개, 소프트웨어 데모, People, 문의를 묶은 **배포용 정적 웹사이트 소스**입니다. Figma 화면을 이미지로 붙인 홈페이지가 아니라 HTML/CSS/JavaScript로 구현했습니다.

## 이번 버전: 3.2.0

멤버 사진 없이 이름·직책·관련 경력 중심으로 구성했습니다. 승인된 Movel 제품 사진과 기존 화면·문의·소프트웨어 데모는 유지합니다. `public/assets/people`은 삭제되어 있습니다.

## 포함된 화면

- `/` — 제품 중심 메인 / 회사 소개 / 팀 요약
- `/movel/` — 제품 상세 / 구성 / 사용 흐름 / 개발 정보 / FAQ
- `/software/` — Movel Studio 소개
- `/people/` — 박준혁, 정희윤, 육성훈, 서창현 / 역할·경력
- `/contact/` — 문의 초안 작성 / 메일 앱 열기 / 초안 복사
- `/privacy/` — 이 코드의 데이터 처리 안내
- `/studio/` — 장치에 연결하지 않는 소프트웨어 시뮬레이션
- 각 화면의 `/en/` 영문 버전

## 가장 먼저 읽어야 할 사항

1. **아직 GitHub에 커밋하거나 Cloudflare에 배포하지 않았습니다.**
2. People은 최신 `로버드_Movel_IR_v21.pdf` 16~17쪽을 기준으로 박준혁·정희윤·육성훈·서창현 네 분의 역할·경력을 반영했습니다. 사용자 요청에 따라 **프로필 사진·아바타·빈 사진 영역 없이 텍스트만** 표시합니다. 개인 전화번호·생년월일을 넣지 않았습니다.
3. 제품 이미지는 사용자가 승인한 AI 보정 홍보 이미지입니다. 실제 외관·세부 구조와 차이가 있을 수 있음을 페이지에 표시했습니다. 제품 표면에 들어간 브랜드 표기와 등록표시(® 등)는 운영자가 실제 사용 가능 여부를 확인해야 합니다.
4. **내부 사진, 분해도, 설계 도면, 펌웨어·통신 프로토콜, 원본 IR, 사진 ZIP을 public에 넣지 않았습니다.**
5. 문의 폼은 사이트 서버로 보내지 않습니다. 메일 앱에서 사용자가 최종 발송합니다.
6. 데모는 가상 신호이며 Bluetooth/Wi-Fi/모터 연결 코드가 없습니다. 데모의 숫자는 안전 사양이나 운동 처방이 아닙니다.

## 기존 사이트를 안전하게 교체

### 1. 백업
기존 저장소가 `Peter0105/robudWEbsite`인지 확인합니다. 기존 `public` 폴더는 **저장소 바깥**의 개인 백업 폴더로 복사하세요. 비공개 사진이 포함된 백업을 `public/backup`이나 공개 Git 저장소에 저장하지 마세요.

### 2. public은 병합이 아니라 통째로 교체
기존 저장소의 `public` 폴더를 지우고 이번 패키지의 `public` 폴더를 넣습니다. 단순히 파일을 덮어쓰면 이전에 공개된 내부 사진이 남을 수 있습니다. 다른 파일은 같은 위치에 교체하고 `scripts`, `content`, `docs`도 추가합니다. 기존 `.git` 폴더는 유지하세요.

**폴더 위치**
```
robudWEbsite/
  public/             <- 이번 public 폴더
  scripts/
  content/
  docs/
  package.json
  wrangler.jsonc
  README.md
```
`robudWEbsite/ROBUD_MOVEL_RELEASE_v3_2/public`처럼 한 겹 더 중첩하지 마세요. ZIP 자체를 GitHub에 올리지 마세요.

### 3. 검사 (Node.js 필요, 검사 자체는 추가 패키지 설치 불필요)
```sh
npm run check
npm test
```

### 4. 변경 내용을 보고 커밋
```sh
git status
git diff --stat
git add -A public scripts content docs package.json wrangler.jsonc README.md CHANGELOG.md .gitignore .gitattributes
git commit -m "Update ROBUD team profiles without member photos"
git push origin main
```

### 5. Cloudflare
기존 Worker `solitary-pond-e758` / `main` / 배포 명령 `npx wrangler deploy`를 유지합니다. 별도 빌드 명령은 필요하지 않습니다. 이름·호환 날짜·`assets.directory`·`keep_vars`는 대화에서 제공된 기존 소스 기준으로 유지했습니다. 새로운 DNS·메일 설정이나 www 리디렉션은 변경하지 않았습니다.

### 6. 배포 후 확인
메인, Movel 상세, People, 문의, 데모, 한국어/영어 전환, 모바일 메뉴, `robots.txt`, `sitemap.xml`을 실제 브라우저에서 확인합니다. Cloudflare의 성공 상태만으로 화면·문의 기능까지 검증된 것은 아닙니다.

## 컴퓨터에서 미리보기
추가 도구 없이 `public/index.html`을 브라우저에서 열 수 있습니다. 별도로 제공한 단일 HTML 미리보기는 모든 페이지와 이미지를 내장합니다. **확인용 HTML을 public/index.html 대신 올리지 마세요.**

개발 서버가 필요하면 저장소 폴더에서:
```sh
python -m http.server 8000 --directory public
```
Windows에서는 환경에 따라 `py -m http.server 8000 --directory public`을 사용합니다. `http://localhost:8000`으로 접속합니다.

## 검색엔진 설정
- 홈 제목·국문 브랜드·Movel 키워드 유지
- 국문 설명 80자 이하
- 네이버 소유권 코드 `5ba5abf4e7b110651efd0fb26febafb31836d2d0` 유지
- canonical / Open Graph / 언어별 alternate
- 사이트맵에 공개 소개 페이지 12개 등록
- robots.txt는 전체 수집 허용
- 데모·404에만 noindex 적용; 데모는 사이트맵 제외
- `_headers`의 전체 페이지 noindex 없음
- 메인과 서브페이지의 메타 정보를 자바스크립트로 덮어쓰지 않음

## 콘텐츠 수정
- 전체 색상·여백·반응형: `public/styles.css`
- 문의·모바일 메뉴: `public/app.js`
- 팀 이름·역할·경력: `content/team.json`을 수정하고 `npm run team` 실행. 한국어·영어의 메인 및 People HTML 네 곳에 같은 팀 정보가 정적으로 반영됩니다.
- 위 명령 이후 생성된 HTML도 커밋하세요. Cloudflare에서 별도 빌드 명령을 설정할 필요는 없습니다.
- 새 사진: 외관 공개 승인 후 `public/assets`와 `docs/PUBLIC_ASSET_MANIFEST.json`의 허용 목록을 함께 수정
- 실제 연락 이메일: contact 파일, footer가 있는 HTML, `public/app.js`에 함께 반영

## 검증 범위
JavaScript 구문, 파일 경로, 메타 정보, 내부 링크, 중복 ID, 공개 자산 허용 목록, 데모 계산·내보내기 단위 테스트를 실행했습니다. 실제 브라우저 렌더링/클릭 테스트, Cloudflare 배포, 메일 앱 발송, Figma 직접 편집은 수행하지 않았습니다. 자세한 내용은 `docs/QA.md`를 보세요.

## 과거 공개 파일 주의
새 public에서 내부 사진을 제거해도 과거 Git 커밋, 이미 배포된 옛 버전, 외부 캐시·복사본이 자동 삭제되는 것은 아닙니다. 민감 파일이 실제로 공개되었다면 해당 공개 경로와 이력을 별도로 확인해야 합니다. 이번 패키지는 과거 원격 저장소나 배포 이력을 변경하지 않았습니다.
