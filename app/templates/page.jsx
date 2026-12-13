import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { TemplateGallery } from '@/components/TemplateCards';
import { pageMeta } from '@/lib/site';

export const metadata = pageMeta('/templates/', '카드뉴스 템플릿 10종',
  '꿀팁·리스트, 정보·뉴스, 가게·브랜드, 글귀·명언용 인스타 카드뉴스 템플릿. 누르면 바로 편집을 시작하고 1080px PNG로 저장해요.');

export default function Templates() {
  return (
    <>
      <Nav current="templates" />
      <main className="wrap sec" style={{ paddingTop: 48 }}>
        <h1 style={{ fontSize: 'clamp(28px,5.5vw,40px)', fontWeight: 800 }}>카드뉴스 템플릿</h1>
        <p className="sub">누르면 그 템플릿으로 편집기가 열려요. 글과 색은 나중에 언제든 바꿀 수 있어요.</p>
        <TemplateGallery />
        <div className="ad banner">광고 영역</div>
      </main>
      <Footer />
    </>
  );
}
