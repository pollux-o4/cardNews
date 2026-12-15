// 가짜 Supabase 클라이언트. 테스트는 log로 무엇이 불렸는지 본다
export function fakeSupabase({ user = null, row = null, upsertError = null } = {}) {
  const log = { oauth: [], upserts: [], signOut: 0 };
  const client = {
    auth: {
      getUser: async () => ({ data: { user }, error: null }),
      signInWithOAuth: async (a) => {
        log.oauth.push(a);
        return { data: {}, error: null };
      },
      signOut: async () => {
        log.signOut++;
        user = null;
        return { error: null };
      },
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row, error: null }) }) }),
      upsert: async (r) => {
        log.upserts.push(r);
        return { error: upsertError };
      },
    }),
  };
  return { log, client, get: async () => () => client };
}

/** 손으로 돌리는 타이머 (debounce 확인용) */
export function manualTimers() {
  let q = [];
  return {
    set: (fn) => {
      const t = { fn };
      q.push(t);
      return t;
    },
    clear: (t) => {
      q = q.filter((x) => x !== t);
    },
    flush: async () => {
      const cur = q;
      q = [];
      for (const t of cur) await t.fn();
    },
  };
}

export const CFG = { supabaseUrl: 'https://abc.supabase.co', supabaseKey: 'sb_publishable_test' };
export const deck = (title) => ({ tpl: 'hl', h: 1350, cur: 0, slides: [{ id: 'a', type: 'cover', title }] });
