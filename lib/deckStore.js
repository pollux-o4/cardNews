// 이 기기에 저장된 덱 읽기·바꾸기. 편집기와 로그인 버튼이 이 규칙 하나를 함께 쓴다 (SSOT)
export const KEYS = { deck: 'cardnews-v3', deckAt: 'cardnews-v3-at', v2: 'cardnews-v2', v1: 'cardnews-v1', tour: 'cardnews-tour2', kbd: 'cardnews-kbd', kbh: 'cardnews-kbh' };
export const EVENTS = { changed: 'cardnews:deck', replaced: 'cardnews:deck-replaced' };

const ls = w => { try { return w.localStorage; } catch (e) { return null; } };

export function readLocal(w = window) {
  const s = ls(w);
  let deck = null;
  try { deck = JSON.parse(s && s.getItem(KEYS.deck)); } catch (e) {}
  const at = +(s && s.getItem(KEYS.deckAt)) || 0;
  return { deck: deck && Array.isArray(deck.slides) && deck.slides.length ? deck : null, at };
}

export const hasLocalDeck = (w = window) => !!readLocal(w).deck;

export function replaceDeck(deck, at, w = window) {
  if (!deck || !Array.isArray(deck.slides) || !deck.slides.length) return false;
  const s = ls(w); if (!s) return false;
  s.setItem(KEYS.deck, JSON.stringify(deck));
  s.setItem(KEYS.deckAt, String(at || Date.now()));
  w.dispatchEvent(new w.CustomEvent(EVENTS.replaced));
  return true;
}
