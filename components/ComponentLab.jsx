'use client';
import { useEffect, useRef, useState } from 'react';
import { FONTS_READY } from '@/lib/cards/covers';
import { STORIES } from '@/lib/editor/ui/stories';

// 컴포넌트 카탈로그(CDD). 이야기마다 상태별 칸을 만들고, 칸 안은 lib/editor/ui/stories.js가 진짜 컴포넌트로 채운다
function State({ mount }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(0);
  // 한글 웹 글꼴은 글자 묶음별로 늦게 받아진다. 받을 때마다 다시 붙여 캔버스도 같은 글꼴로 그린다
  useEffect(() => {
    let t;
    const again = () => { clearTimeout(t); t = setTimeout(() => setReady(n => n + 1), 120); };
    FONTS_READY().then(again);
    document.fonts.addEventListener?.('loadingdone', again);
    return () => document.fonts.removeEventListener?.('loadingdone', again);
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!ready || !el) return;
    el.replaceChildren();
    mount(el);
  }, [ready, mount]);
  return <div className="cat-state" ref={ref} />;
}

export default function ComponentLab() {
  const [phone, setPhone] = useState(false);
  return (
    <main className={`catalog${phone ? ' catalog-phone' : ''}`}>
      <header className="cat-head">
        <h1>컴포넌트 카탈로그</h1>
        <button type="button" aria-pressed={phone} onClick={() => setPhone(!phone)}>휴대폰 폭 360px</button>
      </header>
      {STORIES.map(s => (
        <section key={s.id} id={s.id} className="cat-story">
          <h2>{s.title}</h2>
          {s.states.map(st => (
            <figure key={st.name}>
              <figcaption>{st.name}</figcaption>
              <State mount={st.mount} />
            </figure>
          ))}
        </section>
      ))}
    </main>
  );
}
