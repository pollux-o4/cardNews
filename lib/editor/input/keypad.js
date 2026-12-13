// 앱 키패드 자판 배열과 HTML. 상태({lang, shift, sym})만 받아 그린다
import { shift as shiftJamo } from './hangul.js';

const KO = [['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ', 'ㅅ', 'ㅛ', 'ㅕ', 'ㅑ', 'ㅐ', 'ㅔ'], ['ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅎ', 'ㅗ', 'ㅓ', 'ㅏ', 'ㅣ'], ['ㅋ', 'ㅌ', 'ㅊ', 'ㅍ', 'ㅠ', 'ㅜ', 'ㅡ']];
const EN = [[...'qwertyuiop'], [...'asdfghjkl'], [...'zxcvbnm']];
const SYM = [[...'1234567890'], [...'-/:;()~&@"'], [...".,?!'#%"]];

export const esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function keypadHtml({ lang, shift, sym }) {
  const rows = sym ? SYM : lang === 'ko' ? KO : EN;
  const label = k => (sym ? k : lang === 'ko' ? (shift ? shiftJamo(k) : k) : shift ? k.toUpperCase() : k);
  const key = k => `<button type="button" class="k" data-k="${esc(label(k))}">${esc(label(k))}</button>`;
  const fn = (act, aria, text, cls = 'f') => `<button type="button" class="k ${cls}" data-act="${act}" aria-label="${aria}"${act === 'shift' ? ` aria-pressed="${shift}"` : ''}>${text}</button>`;
  return [
    `<div class="kr">${rows[0].map(key).join('')}</div>`,
    `<div class="kr">${rows[1].map(key).join('')}</div>`,
    `<div class="kr">${fn('shift', '쉬프트', '⇧')}${rows[2].map(key).join('')}${fn('back', '지우기', '⌫')}</div>`,
    `<div class="kr">${fn('sym', '숫자와 기호', sym ? '가' : '123')}${fn('lang', '한글 영어 바꾸기', lang === 'ko' ? 'A' : '한')}${fn('em', '강조', '*강조*', 'f em')}${fn('space', '띄어쓰기', '띄어쓰기', 'sp')}${fn('enter', '줄바꿈', '↵')}</div>`,
  ].join('');
}
