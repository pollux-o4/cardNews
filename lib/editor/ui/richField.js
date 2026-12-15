// 카드 위 글 편집기 (CDD 컴포넌트, 명세: UI-001). 별표 기호 대신 강조를 그대로 보여 주고,
// 글자 자리·캐럿은 별표 없는 글 기준이다. 저장 형식(별표 글)으로는 value에서만 바꾼다
import { applyText, normalize, parse, runs, serialize, toggleRange, toggleWord, wordAt } from '../../cards/emphasis.js';

const BLOCK = /^(DIV|P|LI)$/;

/** 편집기 DOM → 모델. 문단(div)은 줄바꿈, span.em 안은 강조. 브라우저가 넣는 br은 무시한다 */
function readDom(root) {
  let text = '';
  const mask = [];
  let started = false;
  const add = (t, em) => {
    text += t;
    for (let k = 0; k < t.length; k++) mask.push(em && t[k] !== '\n' ? 1 : 0);
    started = true;
  };
  const visit = (n, em) => {
    for (const ch of n.childNodes) {
      if (ch.nodeType === 3) add(ch.data, em);
      else if (ch.nodeType !== 1 || ch.nodeName === 'BR') continue;
      else if (BLOCK.test(ch.nodeName)) {
        if (started) add('\n', false);
        started = true;
        visit(ch, em);
      } else visit(ch, em || ch.classList.contains('em'));
    }
  };
  visit(root, false);
  return { text, mask };
}

/** 모델 → 편집기 DOM. 문단마다 div.p, 강조는 span.em */
function paint(root, m, plain) {
  const doc = root.ownerDocument;
  const frag = doc.createDocumentFragment();
  const para = () => {
    const p = doc.createElement('div');
    p.className = 'p';
    return p;
  };
  const close = (p) => {
    if (!p.firstChild) p.append(doc.createElement('br')); // 빈 줄도 높이를 갖게
    frag.append(p);
  };
  let p = para();
  for (const r of runs(plain ? { text: m.text, mask: [] } : m)) {
    for (const [j, t] of r.t.split('\n').entries()) {
      if (j) {
        close(p);
        p = para();
      }
      if (!t) continue;
      if (!r.em) {
        p.append(t);
        continue;
      }
      const s = doc.createElement('span');
      s.className = 'em';
      s.textContent = t;
      p.append(s);
    }
  }
  close(p);
  root.replaceChildren(frag);
}

/** 글자 자리 → DOM 자리. 경계에서는 앞 글자 쪽(강조 끝에서 이어 쓰면 강조가 이어지게) */
function domAt(root, off) {
  let i = 0;
  let started = false;
  let hit = null;
  const visit = (n) => {
    for (const ch of n.childNodes) {
      if (hit) return;
      if (ch.nodeType === 3) {
        started = true;
        if (off <= i + ch.data.length) {
          hit = [ch, off - i];
          return;
        }
        i += ch.data.length;
      } else if (ch.nodeType === 1 && BLOCK.test(ch.nodeName)) {
        if (started) i += 1;
        started = true;
        if (off === i && !ch.textContent) {
          hit = [ch, 0];
          return;
        }
        visit(ch);
      } else if (ch.nodeType === 1 && ch.nodeName !== 'BR') visit(ch);
    }
  };
  visit(root);
  return hit || [root, root.childNodes.length];
}

/**
 * el(contenteditable)을 글 편집기로 만든다. onInput(value)는 사용자가 글을 바꿀 때마다 불린다.
 * plain이면 머리말처럼 강조 없이 글 그대로, multiline이 아니면 줄바꿈을 받지 않는다
 */
export function createRichField(el, { onInput = () => {} } = {}) {
  let model = parse('');
  let plain = false;
  let multiline = true;
  let composing = false;
  el.contentEditable = 'true';
  el.spellcheck = false;
  el.setAttribute('role', 'textbox');

  const value = () => (plain ? model.text : serialize(model));
  const win = () => el.ownerDocument.defaultView;
  const selection = () => {
    const s = win().getSelection();
    if (!s?.rangeCount || !el.contains(s.anchorNode)) return { a: model.text.length, b: model.text.length };
    const r = s.getRangeAt(0);
    const at = (node, off) => {
      const pre = el.ownerDocument.createRange();
      pre.setStart(el, 0);
      pre.setEnd(node, off);
      return readDom(pre.cloneContents()).text.length;
    };
    const a = at(r.startContainer, r.startOffset);
    return { a, b: r.collapsed ? a : at(r.endContainer, r.endOffset) };
  };
  const select = (a, b = a) => {
    const s = win().getSelection();
    if (!s) return;
    const r = el.ownerDocument.createRange();
    r.setStart(...domAt(el, a));
    r.setEnd(...domAt(el, b));
    s.removeAllRanges();
    s.addRange(r);
  };
  const commit = (m, a, b = a) => {
    model = m;
    paint(el, model, plain);
    if (el.ownerDocument.activeElement === el) select(a, b);
    onInput(value());
  };
  /** 고른 구간을 str로 바꾼다 (줄바꿈·붙여넣기·앱 키패드가 함께 쓴다) */
  const insert = (str) => {
    const { a, b } = selection();
    const clean = multiline ? str.replace(/\r\n?/g, '\n') : str.replace(/\s*\n\s*/g, ' ');
    const next = applyText(model, model.text.slice(0, a) + clean + model.text.slice(b));
    const n = plain ? { model: next, caret: a + clean.length } : normalize(next, a + clean.length);
    commit(n.model, n.caret);
  };

  el.addEventListener('compositionstart', () => {
    composing = true;
  });
  el.addEventListener('compositionend', () => {
    composing = false;
    el.dispatchEvent(new Event('input'));
  });
  el.addEventListener('beforeinput', (e) => {
    const t = e.inputType;
    if (t === 'insertParagraph' || t === 'insertLineBreak') {
      e.preventDefault();
      if (multiline) insert('\n');
    } else if (t === 'formatBold' || t === 'formatItalic' || t === 'formatUnderline') {
      e.preventDefault();
      if (!plain) api.toggleEm();
    } else if (t?.startsWith('format')) e.preventDefault();
  });
  el.addEventListener('paste', (e) => {
    e.preventDefault();
    insert(e.clipboardData?.getData('text/plain') || '');
  });
  el.addEventListener('drop', (e) => e.preventDefault());
  el.addEventListener('input', () => {
    const read = readDom(el);
    if (plain) read.mask = read.mask.map(() => 0);
    if (composing || plain || !read.text.includes('*')) {
      model = read;
      onInput(value());
      return;
    }
    const { a } = selection();
    const n = normalize(read, a); // 직접 친 *별표*는 바로 강조로 바뀐다
    commit(n.model, n.caret);
  });

  const api = {
    el,
    /** 저장 형식(별표 글) */
    get value() {
      return value();
    },
    /** 다른 칸으로 옮기거나 처음 열 때 */
    load(markup, opts = {}) {
      plain = !!opts.plain;
      multiline = opts.multiline !== false;
      model = plain ? { text: String(markup ?? ''), mask: [] } : parse(markup);
      paint(el, model, plain);
    },
    /** 바깥에서 글이 바뀌었을 때(되돌리기 등). 같은 글이면 DOM을 건드리지 않아 캐럿이 그대로다 */
    sync(markup) {
      if (markup === value()) return;
      const { a } = selection();
      api.load(markup, { plain, multiline });
      if (el.ownerDocument.activeElement === el) select(Math.min(a, model.text.length));
    },
    text: () => model.text,
    model: () => model,
    selection,
    select,
    /** 앱 키패드: 별표 없는 글과 캐럿을 받아 강조를 옮긴다 */
    replace(text, caret) {
      commit(applyText(model, text), caret);
    },
    insert,
    /** 고른 구간(없으면 캐럿이 있는 낱말)의 강조를 켜고 끈다 */
    toggleEm() {
      if (plain) return;
      let { a, b } = selection();
      if (a === b) [a, b] = wordAt(model.text, a);
      commit(toggleRange(model, a, b), a, b);
    },
    toggleWord(i) {
      if (!plain) commit(toggleWord(model, i), selection().a);
    },
    focusEnd() {
      el.focus({ preventScroll: true });
      select(model.text.length);
    },
  };
  return api;
}
