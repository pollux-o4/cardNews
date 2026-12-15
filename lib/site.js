// 사이트 전체 설정. 배포할 때 Cloudflare Pages 환경 변수로 바꾼다
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://cardnews-maker.pages.dev').replace(/\/$/, '');
export const SITE_NAME = '카드뉴스 메이커';
// 사이트 링크 (머리말·꼬리말이 함께 쓴다)
export const NAV_LINKS = [
  { key: 'templates', href: '/templates/', label: '템플릿' },
  { key: 'guide', href: '/guide/', label: '사용법' },
];
export const FOOTER_LINKS = [...NAV_LINKS, { key: 'privacy', href: '/privacy/', label: '개인정보 처리 안내' }];
export const SITE_DESC = '글만 쓰면 디자인은 알아서. 인스타그램 카드뉴스를 가입 없이 무료로 3분 만에 만들고 1080px PNG로 저장하세요.';
// Supabase 공개 설정. publishable key는 브라우저에 보여도 되는 값이고, 데이터는 RLS로 지킨다. 비우면 로그인을 비활성화한다
export const SUPABASE = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '',
};

// 페이지별 검색·공유 정보. 하위 페이지의 openGraph가 루트 것을 통째로 덮어쓰므로 이미지까지 함께 넣는다
const OG_IMAGE = { url: '/opengraph-image.png', width: 1200, height: 630, alt: '카드뉴스 메이커 · 카드뉴스, 3분이면 완성' };
export function pageMeta(path, title, description, extra = {}) {
  return {
    title, description,
    alternates: { canonical: path },
    openGraph: { type: 'website', locale: 'ko_KR', siteName: SITE_NAME, url: path, title: `${title} · ${SITE_NAME}`, description, images: [OG_IMAGE] },
    ...extra,
  };
}
