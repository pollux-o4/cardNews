// 되돌리기 기록 (Memento). 빠르게 연달아 바뀐 것은 idle ms 동안 하나로 묶는다 (EDIT-002)
export function createHistory({ limit = 40, idle = 450, timers = globalThis, onChange = () => {} } = {}) {
  let stack = []; let last = null; let pending = null; let t = null;
  const settle = () => { if (pending === null) return; stack.push(pending); if (stack.length > limit) stack.shift(); pending = null; };
  return {
    /** 지금 상태(JSON 문자열)를 알린다. 이전과 다르면 이전 상태를 기록할 준비를 한다 */
    record(json) {
      if (last !== null && json !== last) {
        if (pending === null) pending = last;
        timers.clearTimeout(t);
        t = timers.setTimeout(() => { settle(); onChange(); }, idle);
      }
      last = json;
    },
    /** 바로 전 상태를 꺼낸다. 없으면 null */
    undo() {
      timers.clearTimeout(t); settle();
      const prev = stack.pop() ?? null;
      if (prev !== null) last = prev;
      return prev;
    },
    reset(json) { timers.clearTimeout(t); stack = []; pending = null; last = json; },
    get canUndo() { return stack.length > 0 || pending !== null; },
    get current() { return last; },
  };
}
