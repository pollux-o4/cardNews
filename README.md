# 카드뉴스 메이커

인스타그램 카드뉴스를 무료로 만드는 정적 웹앱입니다. 카카오·구글로 로그인하면 만들던 카드가 계정에 저장되어 다른 기기에서 이어서 쓸 수 있습니다. 로그인은 선택입니다.

- 명세(SDD): [docs/spec.md](docs/spec.md)
- 시나리오(BDD): [features/](features/)
- 테스트(TDD): `npm install && npm test`

## 구조
| 파일 | 역할 |
| --- | --- |
| `index.html` | 앱 전체 (원래 claude.ai 아티팩트) |
| `src/config.js` | Supabase 주소와 공개 키. 비워 두면 로그인 없이 동작 |
| `src/cloud.js` | 덱 동기화 규칙과 Supabase 저장 |
| `src/auth-ui.js`, `src/app-auth.js` | 로그인 버튼·창 |
| `supabase/migrations/0001_decks.sql` | `decks` 테이블과 RLS |

## 배포 설정 (계정 주인이 하는 일)

아래에서 `<ref>`는 Supabase 프로젝트 ID, `<site>`는 배포 주소입니다.

### 1. Supabase
1. Authentication > URL Configuration
   - Site URL: `<site>`
   - Redirect URLs: `<site>/**`
2. 로그인 제공자에 쓸 돌아올 주소(Callback URL): `https://<ref>.supabase.co/auth/v1/callback`

### 2. 카카오 (developers.kakao.com)
1. 내 애플리케이션 > 애플리케이션 추가
2. 앱 설정 > 플랫폼 > Web: 사이트 도메인에 `<site>` 등록
3. 제품 설정 > 카카오 로그인: 활성화, Redirect URI에 Callback URL 등록
4. 동의항목: 닉네임, 프로필 사진 (이메일은 비즈 앱 전환이 필요해서 선택)
5. 앱 설정 > 앱 키의 REST API 키 = Client ID, 보안 > Client Secret 생성·활성화 = Client Secret
6. Supabase Authentication > Sign In / Providers > Kakao에 넣고 켜기. 이메일 동의항목을 안 받았다면 "Allow users without an email"도 켜기

### 3. 구글 (console.cloud.google.com)
1. API 및 서비스 > OAuth 동의 화면 구성 (외부, 앱 이름 "카드뉴스 메이커")
2. 사용자 인증 정보 > OAuth 클라이언트 ID > 웹 애플리케이션
   - 승인된 자바스크립트 원본: `<site>`
   - 승인된 리디렉션 URI: Callback URL
3. 클라이언트 ID와 보안 비밀을 Supabase > Providers > Google에 넣고 켜기

### 4. 호스팅 (Cloudflare Pages, 비공개 저장소 가능)
1. Workers & Pages > Create > Pages > Connect to Git > 이 저장소
2. Framework preset: None, Build command: 비움, Build output directory: `/`
3. 배포 주소(`https://<이름>.pages.dev`)를 위 `<site>` 자리에 넣기
