'use client';
// 템플릿 표지 그림은 브라우저에서 그린다 (편집기와 같은 코드). 이름과 설명은 미리 만든 HTML에 들어가 검색에 잡힌다
import { useEffect, useState } from 'react';
import { PURP, TPL } from '@/lib/cards/catalog';
import { FONTS_READY, heroImages, tplCover } from '@/lib/cards/covers';

function useCovers() {
  const [covers, setCovers] = useState({});
  useEffect(() => {
    let alive = true;
    const paint = () => { if (alive) setCovers(Object.fromEntries(TPL.map(t => [t.id, tplCover(t)]))); };
    paint();
    FONTS_READY().then(paint);
    return () => { alive = false; };
  }, []);
  return covers;
}

function Card({ t, src }) {
  return (
    <a className="tcard" href={`/editor/?tpl=${t.id}`} data-tpl={t.id} data-tag={t.tag}>
      <img alt={`${t.n} 템플릿 예시`} src={src || undefined} width="1080" height="1350" />
      <strong>{t.n}</strong><small>{t.d}</small>
    </a>
  );
}

export function TemplateRail() {
  const covers = useCovers();
  return <div className="rail" id="homeRail">{TPL.map(t => <Card key={t.id} t={t} src={covers[t.id]} />)}</div>;
}

export function TemplateGallery() {
  const covers = useCovers();
  const [chip, setChip] = useState('all');
  const tags = [['all', '전체'], ...PURP.map(p => [p.k, p.t])];
  return (
    <>
      <div className="chips" id="tplChips">
        {tags.map(([k, n]) => (
          <button key={k} className="chip" data-k={k} aria-pressed={chip === k} onClick={() => setChip(k)}>{n}</button>
        ))}
      </div>
      <div className="grid" id="tplGrid">
        {TPL.filter(t => chip === 'all' || t.tag === chip).map(t => <Card key={t.id} t={t} src={covers[t.id]} />)}
      </div>
    </>
  );
}

export function HeroStack() {
  const [imgs, setImgs] = useState([null, null, null]);
  useEffect(() => {
    let alive = true;
    const paint = () => { if (alive) setImgs(heroImages()); };
    paint();
    FONTS_READY().then(paint);
    return () => { alive = false; };
  }, []);
  return (
    <div className="stack" id="heroStack" aria-label="카드뉴스 예시">
      {imgs.map((s, i) => <img key={i} alt="" src={s || undefined} width="1080" height="1350" />)}
    </div>
  );
}
