import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { pageMeta } from '@/lib/site';

export const FAQ = [
  ['정말 무료인가요?', '네. 광고로 운영되고, 가입이나 결제 없이 모든 기능을 쓸 수 있어요.'],
  ['만든 카드에 워터마크가 들어가나요?', '아니요. 계정 이름을 넣었을 때만 그 이름이 표시돼요.'],
  ['쓰던 내용은 어디에 저장되나요?', '지금 쓰는 브라우저에 저장돼요. 카카오나 구글로 로그인하면 글과 디자인이 계정에도 저장돼 다른 기기에서 이어서 쓸 수 있어요. 넣은 사진은 기기 밖으로 나가지 않아서, 새로고침하거나 다른 기기에서는 다시 넣어야 해요.'],
  ['휴대폰에서 저장이 안 돼요.', '내려받기가 시작되지 않으면 이미지가 화면에 표시돼요. 이미지를 길게 눌러 사진에 저장하세요.'],
  ['어떤 크기로 저장되나요?', '세로 4:5는 1080×1350, 정사각은 1080×1080 픽셀이에요. 인스타그램 권장 크기예요.'],
];

export const metadata = pageMeta('/guide/', '카드뉴스 만드는 법과 자주 묻는 질문',
  '카드뉴스 메이커로 인스타 카드뉴스를 만드는 4단계와, 무료 여부·워터마크·저장 크기 등 자주 묻는 질문을 정리했어요.');

const jsonLd = {
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
};

export default function Guide() {
  return (
    <>
      <Nav current="guide" />
      <main className="doc">
        <h1>사용법과 자주 묻는 질문</h1>
        <h2>처음 만들 때</h2>
        <ol>
          <li>무료로 만들기를 누르고 주제와 템플릿을 고르세요.</li>
          <li>미리보기 아래의 카드 목록에서 고칠 카드를 고르고, 카드의 글자를 눌러 문구를 바꾸세요.</li>
          <li>전체 저장을 누르면 카드가 순서대로 PNG 파일로 저장돼요.</li>
          <li>인스타그램에서 새 게시물을 만들고 여러 장 선택으로 순서대로 올리세요.</li>
        </ol>
        <h2>자주 묻는 질문</h2>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        <div className="ad banner">광고 영역</div>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
