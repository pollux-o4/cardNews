// 화면 아래 잠깐 뜨는 알림 하나. 편집기와 로그인 버튼이 같은 것을 쓴다
let timer;
export function toast(message, ms = 1700) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = message; el.hidden = false;
  clearTimeout(timer); timer = setTimeout(() => { el.hidden = true; }, ms);
}
