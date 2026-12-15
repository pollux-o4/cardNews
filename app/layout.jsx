import './tokens.css';
import './globals.css';
import tokens from '@/design/tokens.json';
import { SITE_URL, SITE_NAME, SITE_DESC } from '@/lib/site';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: '카드뉴스 메이커 · 인스타 카드뉴스 무료로 3분 만에', template: '%s · 카드뉴스 메이커' },
  description: SITE_DESC,
  applicationName: SITE_NAME,
  keywords: ['카드뉴스', '카드뉴스 만들기', '인스타 카드뉴스', '카드뉴스 템플릿', '캐러셀 만들기', '무료 카드뉴스', 'SNS 카드 디자인'],
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'ko_KR', siteName: SITE_NAME, url: '/', title: '카드뉴스 메이커 · 인스타 카드뉴스 무료로 3분 만에', description: SITE_DESC },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false },
};

export const viewport = {
  width: 'device-width', initialScale: 1,
  // 사이트가 밝음·어두움을 직접 갖는다고 알린다 (브라우저 강제 다크 모드가 이 표시를 따르면 다시 칠하지 않는다)
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: tokens.color.bg.light },
    { media: '(prefers-color-scheme: dark)', color: tokens.color.bg.dark },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/static/pretendard.min.css" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Do+Hyeon&family=Gowun+Batang:wght@700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
