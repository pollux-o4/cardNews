'use client';
import { useEffect, useState } from 'react';
import { hasLocalDeck, EVENTS } from '@/lib/deckStore';

export default function NavCta() {
  const [resume, setResume] = useState(false);
  useEffect(() => {
    const upd = () => setResume(hasLocalDeck());
    upd();
    addEventListener(EVENTS.replaced, upd);
    return () => removeEventListener(EVENTS.replaced, upd);
  }, []);
  return (
    <a className="btn pri" id="navCta" href={resume ? '/editor/#editor' : '/editor/#start'}>
      {resume ? '이어서 만들기' : '무료로 만들기'}
    </a>
  );
}
