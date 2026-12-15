import ComponentLab from '@/components/ComponentLab';

// 개발용 컴포넌트 카탈로그 (CDD, ADR-0002). 검색과 사이트맵에서 뺀다
export const metadata = { title: '컴포넌트 카탈로그', robots: { index: false, follow: false } };

export default function Lab() {
  return <ComponentLab />;
}
