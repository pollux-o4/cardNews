import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { HeroStack, TemplateRail } from '@/components/TemplateCards';
import { SITE_URL, SITE_NAME, SITE_DESC } from '@/lib/site';

const jsonLd = {
  '@context': 'https://schema.org', '@type': 'WebApplication', name: SITE_NAME, url: SITE_URL + '/',
  description: SITE_DESC, applicationCategory: 'DesignApplication', operatingSystem: 'Web', inLanguage: 'ko',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
};

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <section className="wrap hero">
          <div>
            <h1>카드뉴스,<br /><em>3분</em>이면 완성.</h1>
            <p className="lead">글만 쓰면 디자인은 알아서 맞춰져요. 회원가입 없이 무료로, 인스타 크기 그대로 저장하세요.</p>
            <div className="cta">
              <a className="btn pri" href="/editor/#start">지금 무료로 만들기</a>
              <a className="btn" href="/templates/">템플릿 둘러보기</a>
            </div>
            <div className="meta"><span>가입 없이도 OK</span><span>워터마크 없음</span><span>1080px PNG</span></div>
          </div>
          <HeroStack />
        </section>

        <section className="band">
          <div className="wrap">
            <h2>세 단계면 게시물이 나와요</h2>
            <p className="sub">디자인 툴을 몰라도 괜찮아요.</p>
            <div className="steps">
              <div className="step"><b>1</b><h3>주제 고르기</h3><p>정보, 팁, 홍보, 인용 중 고르면 예시 문구가 채워져요.</p></div>
              <div className="step"><b>2</b><h3>글 바꾸기</h3><p>예시 문구만 내 이야기로 바꾸면 줄바꿈과 크기는 자동이에요.</p></div>
              <div className="step"><b>3</b><h3>저장하고 올리기</h3><p>모든 카드를 1080px 이미지로 받아 인스타에 바로 올려요.</p></div>
            </div>
          </div>
        </section>

        <section className="sec">
          <div className="wrap">
            <h2>골라 쓰는 템플릿</h2>
            <p className="sub">마음에 드는 걸 누르면 바로 편집을 시작해요.</p>
            <TemplateRail />
            <div className="ad banner">광고 영역</div>
          </div>
        </section>

        <section className="band">
          <div className="wrap">
            <h2>무료인데 빠지는 게 없어요</h2>
            <div className="feats">
              <div className="feat"><strong>10종</strong><span>바로 쓰는 템플릿</span></div>
              <div className="feat"><strong>4:5 · 1:1</strong><span>인스타 권장 비율</span></div>
              <div className="feat"><strong>내 사진</strong><span>배경으로 넣고 밝기 조절</span></div>
              <div className="feat"><strong>자동 저장</strong><span>로그인하면 다른 기기에서도</span></div>
            </div>
          </div>
        </section>

        <section className="final">
          <div className="wrap">
            <h2>오늘 올릴 카드뉴스,<br />지금 만들어 볼까요?</h2>
            <a className="btn" href="/editor/#start">무료로 시작하기</a>
          </div>
        </section>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
