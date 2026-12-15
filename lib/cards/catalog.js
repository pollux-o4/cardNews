// 템플릿·색·글꼴·카드 형식 목록의 원본(SSoT). 그리기, 편집기 화면, 소개 페이지가 모두 여기서 읽는다
export const uid = () => Math.random().toString(36).slice(2);

// 색 견본 (bg 바탕, ink 글자, acc 포인트, hl 형광펜)
export const THEMES = [
  { n: '화이트', bg: '#ffffff', ink: '#111111', acc: '#111111', hl: '#ffe14d' },
  { n: '주홍', bg: '#ff4b2b', ink: '#ffffff', acc: '#111111', hl: '#111111' },
  { n: '잉크', bg: '#101114', ink: '#f5f5f5', acc: '#ff8a3d', hl: '#ff8a3d' },
  { n: '베이지', bg: '#efe6d8', ink: '#231a12', acc: '#b8321a', hl: '#e9c9a8' },
  { n: '종이', bg: '#fffdf6', ink: '#222222', acc: '#e5484d', hl: '#cfe8ff' },
  { n: '회색', bg: '#f2f3f5', ink: '#111111', acc: '#2f5bff', hl: '#2f5bff' },
  { n: '보라', bg: '#2f1f7a', ink: '#ffffff', acc: '#ffcf3d', hl: '#ffcf3d' },
  { n: '민트', bg: '#dff4e8', ink: '#0f3a28', acc: '#0b8a55', hl: '#b8ebcf' },
  { n: '핑크', bg: '#ffd9e2', ink: '#3a0f1c', acc: '#e0245e', hl: '#ffffff' },
  { n: '노랑', bg: '#ffcf3d', ink: '#141414', acc: '#141414', hl: '#ffffff' },
];

// 제목 글꼴. w는 제목에 쓰는 굵기 (빈 값은 글꼴 기본)
export const FONTS = [
  { f: 'Black Han Sans', w: '', n: '검은고딕 · 굵고 강하게' },
  { f: 'Do Hyeon', w: '', n: '도현 · 부드럽게' },
  { f: 'Pretendard', w: '800', n: '프리텐다드 · 깔끔하게' },
  { f: 'Gowun Batang', w: '700', n: '고운바탕 · 잡지처럼' },
];

// 카드 형식. title·body는 기본 글자 크기(px), foot은 아래 여백, gap은 제목과 본문 사이, center는 늘 가운데 정렬
export const CARD_TYPES = {
  cover: { n: '표지', title: 108, body: 40, foot: 110, gap: 32 },
  body: { n: '본문', title: 82, body: 42, foot: 60, gap: 44 },
  list: { n: '목록', title: 74, body: 42, foot: 60, gap: 52 },
  quote: { n: '인용', title: 78, body: 36, foot: 60, gap: 44, center: true },
  cta: { n: '마무리', title: 86, body: 36, foot: 250, gap: 44, center: true },
};
export const typeOf = (s, i) => (CARD_TYPES[s.type] ? s.type : i === 0 && !s.type ? 'cover' : 'body');

export const RATIOS = [
  { h: 1350, n: '세로 4:5' },
  { h: 1080, n: '정사각 1:1' },
];
export const LAYOUTS = [
  { k: 'top', n: '위' },
  { k: 'center', n: '가운데' },
  { k: 'bottom', n: '아래' },
];

const DECKS = {
  tips: [
    {
      type: 'cover',
      kicker: '월급 관리 꿀팁',
      title: '월급 300만 원으로\n*1년에 1천만 원*\n모으는 법',
      body: '돈 새는 구멍부터 막아요',
      layout: 'bottom',
    },
    {
      type: 'list',
      kicker: '',
      title: '이것부터 끊으세요',
      body: '안 보는 *OTT 구독*\n습관처럼 시키는 *배달 음식*\n쓰지도 않는 *통신 부가서비스*',
      layout: 'top',
    },
    {
      type: 'body',
      kicker: '',
      title: '월급날 *자동이체*가\n핵심이에요',
      body: '월급이 들어오는 날 저축 통장으로 먼저 옮기세요.\n남은 돈으로만 생활하면 *저절로* 모여요.',
      layout: 'top',
    },
    {
      type: 'body',
      kicker: '',
      title: '*비상금*은 따로 두기',
      body: '월급 1~2달치는 꺼내기 불편한 통장에 두세요. 갑자기 돈이 필요해도 적금을 깨지 않아요.',
      layout: 'top',
    },
    {
      type: 'cta',
      kicker: '',
      title: '저장해 두고\n*하나씩* 해 보세요',
      body: '도움이 됐다면 팔로우해 주세요',
      layout: 'center',
    },
  ],
  info: [
    {
      type: 'cover',
      kicker: '2027 달라지는 것',
      title: '모르면 손해 보는\n*생활 정보 3가지*',
      body: '저장해 두고 확인하세요',
      layout: 'bottom',
    },
    {
      type: 'body',
      kicker: '',
      title: '첫 번째 소식을\n*한 줄로* 적어요',
      body: '바뀌는 내용을 한두 문장으로 정리해 주세요. *날짜*와 *대상*을 함께 쓰면 좋아요.',
      layout: 'top',
    },
    {
      type: 'list',
      kicker: '',
      title: '한눈에 정리',
      body: '누가: *대상*을 적어 주세요\n언제: *시작 날짜*를 적어 주세요\n무엇이: *달라지는 점*을 적어 주세요',
      layout: 'top',
    },
    {
      type: 'cta',
      kicker: '',
      title: '친구에게도\n*공유*해 주세요',
      body: '더 궁금한 점은 댓글로 남겨 주세요',
      layout: 'center',
    },
  ],
  brand: [
    {
      type: 'cover',
      kicker: 'NEW',
      title: '이번 주 새로 나온\n*시그니처 메뉴*',
      body: '주말 한정 혜택까지 확인하세요',
      layout: 'bottom',
    },
    {
      type: 'list',
      kicker: '',
      title: '이런 분께 추천해요',
      body: '달지 않은 *디저트*를 찾는 분\n오후에 *가볍게* 쉬고 싶은 분\n*선물*할 곳을 찾는 분',
      layout: 'top',
    },
    {
      type: 'body',
      kicker: '',
      title: '*주말 한정* 혜택',
      body: '혜택 내용과 기간을 여기에 적어 주세요.',
      layout: 'top',
    },
    { type: 'cta', kicker: '', title: '찾아오시는 길', body: '매장 위치와 영업 시간을 적어 주세요', layout: 'center' },
  ],
  quote: [
    {
      type: 'quote',
      kicker: '',
      title: '완벽한 때를 기다리지 말고\n*지금 있는 곳*에서\n시작하자',
      body: '오늘의 문장',
      layout: 'center',
    },
    {
      type: 'quote',
      kicker: '',
      title: '작은 습관이\n*큰 차이*를 만든다',
      body: '하루 10분이면 충분해요',
      layout: 'center',
    },
    { type: 'cta', kicker: '', title: '오늘 하루도\n*수고했어요*', body: '공감되면 저장해 두세요', layout: 'center' },
  ],
};

// 주제 (시작 안내, 템플릿 고르기 칩). ic는 24px 아이콘 SVG 경로
export const PURP = [
  {
    k: 'tips',
    t: '꿀팁 · 리스트',
    s: '방법, 순서, 추천 목록',
    ic: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  },
  {
    k: 'info',
    t: '정보 · 뉴스',
    s: '바뀐 제도, 소식 정리',
    ic: '<path d="M5 4h11l3 3v13H5zM9 10h7M9 14h7M9 18h4" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
  },
  {
    k: 'brand',
    t: '가게 · 브랜드',
    s: '신메뉴, 이벤트, 공지',
    ic: '<path d="M4 9l2-5h12l2 5M4 9h16v11H4zM9 20v-6h6v6" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
  },
  {
    k: 'quote',
    t: '글귀 · 명언',
    s: '오늘의 문장, 감성 글',
    ic: '<path d="M5 17c0-5 2-8 6-9M13 17c0-5 2-8 6-9" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  },
];
const purpName = (k) => PURP.find((p) => p.k === k).t;

// 템플릿 = 덱 + 색 + 글꼴 + 모양(look: em 강조, deco 장식, list 목록 표시). 모양 이름은 lib/cards/looks.js의 전략 표에 있다
const tpl = (id, n, deck, t, font, em, deco, list, c) => ({
  id,
  n,
  d: purpName(deck),
  deck,
  tag: deck,
  t,
  font,
  look: { em, deco, list },
  ...(c && { c }),
});
export const TPL = [
  tpl('hl', '형광펜', 'tips', 0, 'Pretendard', 'hl', 'none', 'num'),
  tpl('pop', '볼드 팝', 'tips', 1, 'Black Han Sans', 'box', 'bar', 'check'),
  tpl('report', '다크 리포트', 'info', 2, 'Pretendard', 'color', 'number', 'num'),
  tpl('mag', '매거진', 'info', 3, 'Gowun Batang', 'underline', 'number', 'dot'),
  tpl('note', '노트', 'tips', 4, 'Do Hyeon', 'hl', 'paper', 'check'),
  tpl('grid', '그리드', 'brand', 5, 'Pretendard', 'box', 'grid', 'num'),
  tpl('quote', '오늘의 문장', 'quote', 6, 'Gowun Batang', 'color', 'none', 'dot'),
  tpl('mini', '미니멀', 'brand', 0, 'Pretendard', 'color', 'minimal', 'dot', {
    bg: '#ffffff',
    ink: '#111111',
    acc: '#ff4b2b',
    hl: '#ff4b2b',
  }),
  tpl('frame', '프레임', 'brand', 7, 'Do Hyeon', 'hl', 'frame', 'check'),
  tpl('pink', '소프트 핑크', 'quote', 8, 'Do Hyeon', 'hl', 'none', 'dot'),
];
export const findTpl = (id) => TPL.find((t) => t.id === id);

export const tplColors = (t) => {
  const c = t.c || THEMES[t.t];
  return { bg: c.bg, ink: c.ink, acc: c.acc, hl: c.hl };
};
export const fromTpl = (t, extra = {}) => ({
  tpl: t.id,
  colors: tplColors(t),
  font: t.font,
  size: 100,
  h: 1350,
  handle: '',
  cur: 0,
  slides: DECKS[t.deck].map((s) => ({ ...s, id: uid(), dim: 45 })),
  ...extra,
});
export const lookOf = (D) => (findTpl(D.tpl) || TPL[0]).look;
