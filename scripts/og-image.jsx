// 공유 미리보기 이미지(app/opengraph-image.png)를 다시 만들 때: app/opengraph-image.jsx로 복사해 빌드한 뒤 out/opengraph-image를 png로 옮긴다
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
export const dynamic = 'force-static';
export const alt = '카드뉴스 메이커 · 카드뉴스, 3분이면 완성';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// 빌드할 때 한 번 그린다. 글꼴은 npm의 pretendard 패키지(OFL)에서 읽는다
const FONT = join(process.cwd(), 'node_modules/pretendard/dist/public/static/Pretendard-ExtraBold.otf');

export default async function OG() {
  const font = await readFile(FONT);
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#ffffff', padding: 80, fontFamily: 'Pretendard' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 36, color: '#0f0f12' }}>
            <div style={{ width: 30, height: 38, borderRadius: 7, background: '#ff4b2b', boxShadow: '8px -6px 0 -1px #0f0f12' }} />
            카드뉴스 메이커
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 104, lineHeight: 1.08, color: '#0f0f12', marginTop: 40, letterSpacing: -3 }}>
            <span>카드뉴스,</span>
            <span style={{ display: 'flex' }}><span style={{ color: '#ff4b2b' }}>3분</span>이면 완성.</span>
          </div>
          <div style={{ fontSize: 34, color: '#62626a', marginTop: 36 }}>가입 없이 무료 · 워터마크 없음 · 1080px PNG</div>
        </div>
        <div style={{ display: 'flex', width: 300, alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 260, height: 325, borderRadius: 22, background: '#ff4b2b', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: 28, color: '#fff', fontSize: 40, lineHeight: 1.2, transform: 'rotate(6deg)' }}>
            <span>오늘의</span><span style={{ background: '#111', padding: '0 8px' }}>꿀팁 3가지</span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: 'Pretendard', data: font, weight: 800, style: 'normal' }] },
  );
}
