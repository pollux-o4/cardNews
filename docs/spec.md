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
| 정적 호스팅 (GitHub Pages) | 서버 코드 |
| 아티팩트 밖에서 PNG 내려받기 | 배경 사진의 클라우드 저장 (사진은 지금처럼 기기 밖으로 나가지 않음) |

## 구조
- `index.html`: 기존 앱. 저장 시점(`store`)에 `cardnews:deck` 이벤트를 보내고, `window.CardNews`로 덱을 읽고 바꾸는 창구를 연다.
- `src/cloud.js`: 순수 함수와 Supabase 클라이언트를 감싼 저장 모듈. 브라우저와 Node 테스트에서 같은 코드를 쓴다.
- `src/app-auth.js`: 로그인 버튼·창, 로그인 상태 표시, 덱 동기화를 화면에 잇는다.
- `src/config.js`: Supabase 주소와 공개 키(publishable key). 공개되어도 되는 값이고, 데이터는 RLS로 지킨다.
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
`config.js`에 주소·키가 없으면 로그인 버튼을 숨기고 기존 앱처럼 동작한다.
