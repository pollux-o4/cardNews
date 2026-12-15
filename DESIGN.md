---
name: 카드뉴스 메이커
colors:
  primary: "#ff4b2b"
  on-primary: "#ffffff"
  bg: "#ffffff"
  bg-dark: "#0f0f12"
  soft: "#f4f3f0"
  soft-dark: "#18181c"
  ink: "#0f0f12"
  ink-dark: "#f4f4f2"
  sub: "#62626a"
  sub-dark: "#a3a3ab"
  line: "#e6e4df"
  line-dark: "#2a2a30"
  paper: "#ffffff"
  paper-ink: "#0f0f12"
typography:
  body:
    fontFamily: "Pretendard, \"Noto Sans KR\", system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
  lead:
    fontFamily: "Pretendard, \"Noto Sans KR\", system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
  h2:
    fontFamily: "Pretendard, \"Noto Sans KR\", system-ui, sans-serif"
    fontSize: "clamp(28px,5.5vw,40px)"
    fontWeight: 800
  h1:
    fontFamily: "Pretendard, \"Noto Sans KR\", system-ui, sans-serif"
    fontSize: "clamp(40px,9vw,64px)"
    fontWeight: 800
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  pill: "999px"
spacing:
  page: "24px"
  section: "72px"
  maxWidth: "1240px"
---

## Overview

카드뉴스 메이커의 화면 디자인 시스템. 머리말(위 YAML)은 `design/tokens.json`에서 자동으로 만든다. 값을 바꿀 때는 `design/tokens.json`을 고치고 `npm run tokens`를 실행한다. CI의 `npm run tokens:check`가 어긋남을 막는다. 제품 맥락은 `PRODUCT.md`.

## Colors

- 바탕 `bg`, 보조 바탕 `soft`, 글자 `ink`, 보조 글자 `sub`, 선 `line`은 밝음·어두움 두 값을 갖고 CSS `light-dark()`로 바뀐다
- 주홍 `primary`(`--acc`) 하나만 강조색이다. 주 버튼, 강조 글자(제목의 "3분" 같은), 선택 표시, 진행 막대에만 쓴다. 두 모드에서 같은 값이다
- `paper`는 테마와 상관없이 흰 면이다. 주홍 띠 위 버튼, 카드 캔버스 바탕
- 카카오·구글 로그인 버튼은 각 회사 규정 색(`--kakao-*`, `--google-*`)을 쓴다
- 카드 안 색(템플릿 테마 10종)은 사용자 결과물이라 이 토큰이 아니라 `lib/cards/catalog.js`가 갖는다
- 휴대폰 브라우저의 강제 다크 모드(예: 삼성 인터넷 기본값)는 사이트 색을 다시 칠해 주홍이 짙은 빨강으로, 흰 카드가 회색으로 보일 수 있다. 사이트는 `color-scheme` 메타로 자체 다크 모드를 알리지만 일부 브라우저는 이를 따르지 않는다

## Typography

- 글꼴: Pretendard(본문·UI), 대체 글꼴 Noto Sans KR → system-ui
- 굵기: 본문 400, 버튼·라벨 600, 제목 800
- 크기: 본문 16px, 리드 18px, 섹션 제목 `clamp(28px,5.5vw,40px)`, 첫 화면 제목 `clamp(40px,9vw,64px)`. 제목 자간 -0.02em

## Layout

- 최대 폭 1240px, 좌우 여백 24px(`.wrap`), 섹션 위아래 72px
- 휴대폰 우선. 760px부터 내비 링크와 4열 격자, 900px부터 첫 화면 2단, 1000px부터 편집기 3단(썸네일 · 캔버스 · 설정)

## Elevation & Depth

- 그림자 세 단계: `sm` 눌린 칸, `md` 템플릿 카드, `lg` 첫 화면 카드 묶음. 그 밖의 떠 있는 요소(안내 말풍선, 하단 입력창)는 `lg` 이상
- 내비와 휴대폰 입력창은 반투명 바탕 + 흐림(blur)

## Shapes

- 모서리: `sm` 8px 썸네일, `md` 12px 입력칸·그림, `lg` 16px 카드·칸, `xl` 24px 대화상자, `pill` 버튼·칩
- 버튼과 칩은 알약 모양, 최소 높이 48px(내비·도구 막대는 40px)

## Components

- 버튼: 기본(선), `.pri` 주홍 바탕 + `on-primary` 글자, `.ink` 반전, `.ghost` 투명
- 칩·분할 선택(`.seg`): 고른 것은 `ink` 바탕 또는 흰 칸 + `sm` 그림자
- 템플릿 카드(`.tcard`): 4:5 그림 + 이름 + 분류, 마우스를 올리면 4px 떠오름
- 대화상자, 알림(toast), 처음 안내(coach)는 `motion.spring`으로 나타난다

## Do's and Don'ts

- 하기: 새 색이 필요하면 먼저 `design/tokens.json`에 역할과 함께 더한다
- 하기: 주홍 위 글자는 `--accInk`, 흰 면 위 글자는 `--paperInk`
- 하지 않기: CSS에 `#fff` 같은 색을 직접 쓰기(브랜드 로그인 버튼 제외)
- 하지 않기: 주홍을 장식·배경 무늬로 쓰기, 두 번째 강조색 더하기
