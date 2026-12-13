import Nav from '@/components/Nav';
import EditorApp from '@/components/EditorApp';
import { pageMeta } from '@/lib/site';

export const metadata = pageMeta('/editor/', '카드뉴스 편집기', '글을 쓰고 템플릿과 사진을 고르면 1080px 카드뉴스 이미지가 바로 그려져요.', { robots: { index: false, follow: true } });

export default function Editor() {
  return (
    <>
      <Nav />
      <EditorApp />
    </>
  );
}
