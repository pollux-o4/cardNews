# 카드뉴스 메이커 · 소셜 로그인과 배포 명세 (SDD)

## 목표
- 아티팩트 밖에서도 열리는 정적 사이트로 배포한다.
- 카카오·구글 계정으로 로그인하면 만들던 카드뉴스가 계정에 저장되어, 다른 기기에서 이어서 쓸 수 있다.
- 로그인은 선택이다. 로그인하지 않아도 지금처럼 이 기기(브라우저 저장소)에서 모든 기능을 쓴다.

## 범위
| 포함 | 제외 |
| --- | --- |
| 카카오, 구글 OAuth 로그인 (Supabase Auth) | 이메일·비밀번호 가입 |
| 사용자당 카드뉴스 1벌(덱) 클라우드 저장 | 여러 덱 관리, 공유 링크 |
| Next.js 정적 사이트 (Cloudflare Pages) + 검색 최적화 | 서버 코드 |
| 아티팩트 밖에서 PNG 내려받기 | 배경 사진의 클라우드 저장 (사진은 지금처럼 기기 밖으로 나가지 않음) |

## 구조
Next.js App Router, `output: 'export'`로 정적 HTML을 `out/`에 만든다.
- 소개 페이지(검색 대상): `/` 홈, `/templates/` 템플릿, `/guide/` 사용법·자주 묻는 질문, `/privacy/` 개인정보 처리방침. 페이지마다 제목·설명·대표 주소(canonical)·공유 이미지를 갖고, 홈은 WebApplication, 사용법은 FAQPage 구조화 데이터를 담는다. `sitemap.xml`, `robots.txt`도 만든다.
- 편집기: `/editor/`. 검색에서 뺀다(noindex). `?tpl=<id>`로 오면 그 템플릿으로 바로 연다.
- `lib/cards/`: 카드 그리기 엔진. 다른 폴더를 가져오지 않는 맨 아래 층이다(dependency-cruiser로 지킨다).
  - `catalog.js` 템플릿·테마·글꼴·카드 종류·비율의 원본, `emphasis.js` `*강조*` 문법, `looks.js` 강조·꾸밈·목록 표시(전략 표), `text.js` 줄바꿈과 글자 폭 기억, `render.js` 카드 한 장 그리기, `covers.js` 소개 페이지용 표지 그림.
- `lib/editor/`: 편집기. `editor.js`가 아래 모듈을 이어 붙이는 자리(Composition Root)다.
  - `markup.js` 화면 틀, `input/hangul.js` 두벌식 조합(순수 함수), `input/keypad.js` 자판 그림, `tour.js` 처음 안내, `exporter.js` PNG 저장. 되돌리기 기록은 `lib/deck/history.js`.
  - 저장할 때 `cardnews:deck` 이벤트를 보내고, `cardnews:deck-replaced` 이벤트를 받으면 덱을 다시 읽는다.
- `lib/deckStore.js`: 이 기기 저장소의 덱 읽기·바꾸기와 이벤트 이름(SSoT).
- `lib/cloud.js`: 동기화 규칙(순수 함수)과 Supabase 저장 모듈.
- `components/useCloudSync.js`: 로그인 상태와 덱 동기화 훅. `components/AuthButton.jsx`는 보여 주기만 한다. 편집기와는 위 두 이벤트로만 이어진다.
- `lib/site.js`: 사이트 주소와 Supabase 설정. 값은 환경변수 `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`에서 읽고, 코드에는 넣지 않는다. 공개 키는 브라우저에 보여도 되는 값이고, 데이터는 RLS로 지킨다.
- `supabase/migrations/0001_decks.sql`: `decks` 테이블과 RLS.

## 데이터
`public.decks`
| 열 | 형식 | 설명 |
| --- | --- | --- |
| user_id | uuid, PK, auth.users 참조 | 덱 주인 |
| data | jsonb | 앱의 덱 상태 `S` (slides, colors, font, size, h, handle, tpl, cur) |
| updated_at | timestamptz | 마지막 저장 시각 (클라이언트 시각) |

RLS: 본인 행만 select/insert/update/delete. 익명 사용자는 접근 불가. `data` 크기는 200KB 이하로 제한.

## 동기화 규칙
1. 로그인 직후: 기기 덱과 계정 덱 중 `updated_at`이 늦은 쪽을 쓴다.
   - 계정 덱이 늦으면 기기 덱을 바꾸고 "계정에 저장된 카드를 불러왔어요"를 보여 준다.
   - 기기 덱이 늦거나 계정 덱이 없으면 기기 덱을 계정에 올린다.
   - 둘 다 없으면 아무 일도 하지 않는다.
2. 로그인 중 편집: 바뀐 덱을 0.8초 모아서 한 번 올린다.
3. 로그아웃: 기기 덱은 그대로 둔다.
4. 실패: 저장이 실패해도 편집은 막지 않고, "계정 저장에 실패했어요. 이 기기에는 저장됐어요"를 한 번 알린다.

## 리디렉션
OAuth 돌아올 주소 = 현재 페이지의 origin + pathname (해시·쿼리 제외). Supabase Auth의 Site URL과 Redirect URLs에 배포 주소를 넣는다.

## 설정이 비었을 때
Supabase 환경변수가 없으면 로그인 창에서 제공자를 비활성화하고 기기 저장을 안내한다.

## 계약과 검증
행동 계약은 `docs/specs/behavior/`에 ID별로 두고, 같은 ID의 기능 파일(`features/ID.feature`)을 @amiceli/vitest-cucumber로 그대로 실행한다(`test/ID.feature.test.js`).

| ID | 계약 |
| --- | --- |
| AUTH-001 | 소셜 로그인 |
| SYNC-001 | 계정에 카드뉴스 저장 |
| EDIT-001 | 편집기에서 카드뉴스 만들기 |
| INPUT-001 | 편집기 자판으로 한글 쓰기 |
| CARD-001 | 카드 글 강조와 크기 맞춤 |
| UI-001 | 카드 위 편집기와 화면 움직임 |
| UI-002 | 실제 브라우저에서 카드 위 글 고치기 (브라우저 끝단) |

검사: `npm run static`(Biome·knip·dependency-cruiser), `npm test`, 브라우저 끝단 `npm run build && npm run e2e`(ADR-0003). 도구를 고른 이유는 `docs/decisions/tooling/ADR-0001--static-checks-and-gherkin--current.md`.
