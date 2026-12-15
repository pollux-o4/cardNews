# 카드뉴스 메이커

인스타그램 카드뉴스를 무료로 만드는 웹앱입니다. Next.js 정적 사이트로 만들어 Cloudflare Pages에 올립니다. 카카오·구글로 로그인하면 만들던 카드가 계정에 저장되어 다른 기기에서 이어서 쓸 수 있습니다. 로그인은 선택입니다.

- 명세(SDD): [docs/spec.md](docs/spec.md)
- 시나리오(BDD): [features/](features/)
- 테스트(TDD): `npm install && npm test`, 브라우저 끝단: `npx playwright install chromium && npm run build && npm run e2e`
- 개발 이력과 출시, 커밋 규칙: [docs/release.md](docs/release.md) (`dev`에서 작업, `dev → main` squash 병합이 출시)
- 로컬 실행: `.env.example`을 `.env.local`로 복사해 값을 채우고 `npm run dev`

## 구조
| 경로 | 역할 |
| --- | --- |
| `app/` | 페이지(홈, 템플릿, 사용법, 개인정보, 편집기), 사이트맵, robots |
| `components/` | 상단 메뉴, 로그인 버튼(`AuthButton.jsx`), 편집기 틀, 템플릿 카드 |
| `lib/editor/`, `lib/cards/` | 원래 아티팩트의 편집기와 카드 그리기 |
| `lib/cloud.js`, `lib/deckStore.js` | 덱 동기화 규칙, 이 기기 저장 |
| `lib/site.js` | 사이트 주소와 Supabase 설정 (환경변수에서 읽음) |
| `supabase/migrations/0001_decks.sql` | `decks` 테이블과 RLS |

환경변수 (`.env.example` 참고). 비밀값이 아니지만 코드에는 넣지 않습니다. Supabase 값이 비어 있으면 로그인 없이 동작합니다.
| 이름 | 값 |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 배포 주소, 예: `https://cardnews-maker.pages.dev` |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase 공개 키 (`sb_publishable_...`) |

## 배포 설정 (계정 주인이 하는 일)

아래에서 `<ref>`는 Supabase 프로젝트 ID, `<site>`는 배포 주소입니다.

### 1. Supabase
1. Authentication > URL Configuration
   - Site URL: `<site>`
   - Redirect URLs: `<site>/**`
2. 로그인 제공자에 쓸 돌아올 주소(Callback URL): `https://<ref>.supabase.co/auth/v1/callback`

### 2. 카카오 (developers.kakao.com)
1. 앱 생성 시 대표 도메인에 `<site>`를 입력합니다.
2. 앱 > 플랫폼 키 > REST API 키에서 카카오 로그인 리다이렉트 URI에 Callback URL을 등록합니다.
3. 제품 설정 > 카카오 로그인 > 일반에서 사용 설정을 켭니다.
4. 동의항목에서 닉네임을 선택 동의로 설정합니다.
5. 같은 REST API 키의 카카오 로그인용 클라이언트 시크릿을 확인합니다.
6. Supabase Authentication > Sign In / Providers > Kakao에서 REST API 키와 로그인용 시크릿을 등록하고 Allow users without an email을 켭니다.

### 3. 구글 (console.cloud.google.com)
1. API 및 서비스 > OAuth 동의 화면 구성 (외부, 앱 이름 "카드뉴스 메이커")
2. 사용자 인증 정보 > OAuth 클라이언트 ID > 웹 애플리케이션
   - 승인된 자바스크립트 원본: `<site>`
   - 승인된 리디렉션 URI: Callback URL
3. 클라이언트 ID와 보안 비밀을 Supabase > Providers > Google에 넣고 켜기

### 4. 호스팅 (Cloudflare Pages)
1. Workers & Pages > Create > Pages > Connect to Git > 이 저장소
2. Framework preset: Next.js (Static HTML Export), Build command: `npm run build`, Build output directory: `out`, Production branch: `main` (`dev`는 미리보기 주소로 배포)
3. Settings > Environment variables에 위 환경변수 세 개 넣기 (Production)
4. 배포 주소(`https://<이름>.pages.dev`)를 위 `<site>` 자리에 넣고, 다르면 `NEXT_PUBLIC_SITE_URL`도 맞춘 뒤 다시 배포

AUTH-001 브라우저 검증은 `npx playwright install chromium` 후 `npm run build && npm run e2e`로 UI-002와 함께 실행합니다. AUTH-001은 실제 SDK와 모의 Supabase HTTP 응답을 사용합니다.
