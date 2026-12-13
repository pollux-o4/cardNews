// 이 기기에 저장된 덱 읽기·쓰기·바꾸기. 편집기와 로그인 버튼이 이 규칙 하나를 함께 쓴다 (SSoT, SYNC-001)
import { findTpl, TPL, tplColors, uid } from './cards/catalog.js';

export const KEYS = { deck: 'cardnews-v3', deckAt: 'cardnews-v3-at', v2: 'cardnews-v2', v1: 'cardnews-v1', tour: 'cardnews-tour2', kbd: 'cardnews-kbd', kbh: 'cardnews-kbh' };
export const EVENTS = { changed: 'cardnews:deck', replaced: 'cardnews:deck-replaced' };

const ls = w => { try { return w.localStorage; } catch { return null; } };
const parse = s => { try { return JSON.parse(s); } catch { return null; } };
const isDeck = d => !!d && Array.isArray(d.slides) && d.slides.length > 0;

/** 키 하나를 읽고 쓰는 작은 저장소. 사생활 보호 모드처럼 저장이 막혀도 멈추지 않는다 */
export const prefs = (w = window) => ({
  get: k => { try { return ls(w)?.getItem(k) ?? null; } catch { return null; } },
  set: (k, v) => { try { ls(w)?.setItem(k, String(v)); } catch {} },
});

export function readLocal(w = window) {
  const p = prefs(w); const deck = parse(p.get(KEYS.deck));
  return { deck: isDeck(deck) ? deck : null, at: +p.get(KEYS.deckAt) || 0 };
}
export const hasLocalDeck = (w = window) => !!readLocal(w).deck;

/** 예전 버전(v1·v2)의 덱을 지금 모양으로 옮긴다 */
export function migrate(o) {
  if (!isDeck(o)) return null;
  const t = findTpl(o.tpl) || TPL[0];
  return {
    tpl: t.id, colors: tplColors(t), font: o.font === 'Noto Sans KR' ? 'Pretendard' : o.font || t.font,
    size: o.size || 100, h: o.h || 1350, handle: o.handle || '', cur: 0,
    slides: o.slides.map((s, i) => ({ id: s.id || uid(), type: i === 0 ? 'cover' : 'body', kicker: '', title: s.title || '', body: s.body || '', layout: s.layout || 'top', dim: s.dim ?? 45 })),
  };
}

/** 편집기를 열 때 읽을 덱: 지금 덱, 없으면 예전 덱을 옮긴 것, 둘 다 없으면 null */
export function loadDeck(w = window) {
  const p = prefs(w);
  return readLocal(w).deck || migrate(parse(p.get(KEYS.v2)) || parse(p.get(KEYS.v1)));
}

/** 덱 JSON을 쓴다. 내용이 바뀐 때만 시각을 남기고 계정 저장에 알린다 */
export function saveDeck(json, w = window) {
  const p = prefs(w);
  if (!json || p.get(KEYS.deck) === json) return false;
  p.set(KEYS.deck, json); p.set(KEYS.deckAt, Date.now());
  w.dispatchEvent(new w.CustomEvent(EVENTS.changed, { detail: { deck: JSON.parse(json) } }));
  return true;
}

/** 로그인 뒤 계정의 덱으로 바꾼다. 편집기는 replaced 알림을 받고 다시 읽는다 */
export function replaceDeck(deck, at, w = window) {
  if (!isDeck(deck) || !ls(w)) return false;
  const p = prefs(w);
  p.set(KEYS.deck, JSON.stringify(deck)); p.set(KEYS.deckAt, at || Date.now());
  w.dispatchEvent(new w.CustomEvent(EVENTS.replaced));
  return true;
}
