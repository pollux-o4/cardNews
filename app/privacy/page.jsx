import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { pageMeta } from '@/lib/site';

export const metadata = pageMeta('/privacy/', '개인정보 처리 안내', '카드뉴스 메이커가 로그인과 카드 저장에 쓰는 정보와 광고 쿠키에 대한 안내예요.');

export default function Privacy() {
  return (
    <>
      <Nav />
      <main className="doc">
        <h1>개인정보 처리 안내</h1>
        <p>카드뉴스 메이커는 로그인하지 않아도 모든 기능을 쓸 수 있습니다. 이때 작성 중인 글은 사용자의 브라우저 저장소에만 보관됩니다.</p>
        <h2>로그인할 때</h2>
        <p>카카오 또는 구글로 로그인하면, 해당 서비스가 알려 주는 이름(닉네임), 이메일, 프로필 사진과 계정 식별값을 받아 로그인에 씁니다. 작성 중인 카드의 글과 디자인 설정은 다른 기기에서 이어 쓸 수 있도록 Supabase 서버에 저장되며, 본인만 볼 수 있습니다. 배경 사진은 서버로 보내지 않습니다.</p>
        <p>로그아웃해도 이 기기의 글은 남습니다. 계정과 저장된 카드를 지우고 싶다면 아래 문의처로 알려 주세요.</p>
        <h2>광고</h2>
        <p>이 서비스는 광고로 운영됩니다. 광고 제공 업체는 맞춤 광고를 위해 쿠키를 사용할 수 있으며, 브라우저 설정에서 쿠키를 거부할 수 있습니다.</p>
        <h2>문의</h2>
        <p>운영자 연락처를 여기에 적어 주세요.</p>
      </main>
      <Footer />
    </>
  );
}
