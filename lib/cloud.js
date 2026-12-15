// 계정 저장 모듈: 순수 함수 + Supabase 클라이언트 감싸기 (명세: docs/spec.md)
export const PROVIDERS = {
  kakao: { label: '카카오로 시작하기', queryParams: { scope: 'profile_nickname' } },
  google: { label: 'Google로 시작하기' },
};

const redirectUrl = (loc) => loc.origin + loc.pathname;

export const isConfigured = (cfg) =>
  !!(
    cfg &&
    /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(cfg.supabaseUrl || '') &&
    !/YOUR-PROJECT/i.test(cfg.supabaseUrl) &&
    cfg.supabaseKey
  );

export function displayName(user) {
  const m = (user && user.user_metadata) || {};
  return m.full_name || m.name || m.nickname || m.preferred_username || (user && user.email) || '내 계정';
}

// local, remote: { deck, at(ms) } | null
export function pickDeck(local, remote) {
  const l = local && local.deck ? local : null;
  const r = remote && remote.deck ? remote : null;
  if (!l && !r) return { deck: null, action: 'none' };
  if (!r) return { deck: l.deck, action: 'push' };
  if (!l) return { deck: r.deck, action: 'pull' };
  if (r.at > l.at) return { deck: r.deck, action: 'pull' };
  if (l.at > r.at) return { deck: l.deck, action: 'push' };
  return { deck: l.deck, action: 'none' };
}

const realTimers = { set: (fn, ms) => setTimeout(fn, ms), clear: (t) => clearTimeout(t) };

export function createCloud({
  client,
  now = () => Date.now(),
  timers = realTimers,
  debounceMs = 800,
  onError = () => {},
}) {
  let user = null,
    pending = null,
    timer = null,
    failed = false;

  let revision = 0;

  function setUser(next) {
    revision++;
    if (user?.id !== next?.id) {
      if (timer !== null) timers.clear(timer);
      timer = pending = null;
      failed = false;
    }
    user = next;
  }
  async function refreshUser() {
    const request = ++revision;
    const { data } = await client.auth.getUser();
    if (request === revision) setUser(data?.user ?? null);
    return user;
  }
  async function signIn(provider, loc) {
    if (!Object.hasOwn(PROVIDERS, provider)) throw new Error(`지원하지 않는 로그인 방식이에요: ${provider}`);
    // scopes는 기본 권한에 추가되므로 OAuth scope로 대체한다.
    const { queryParams } = PROVIDERS[provider];
    const { error } = await client.auth.signInWithOAuth({
      provider,
      options: { redirectTo: redirectUrl(loc), queryParams },
    });
    if (error) throw error;
  }
  async function signOut() {
    const account = user?.id;
    await flush();
    if (user?.id !== account) throw new Error('로그인 계정이 변경됐어요');
    const { error } = await client.auth.signOut();
    if (error) throw error;
    if (user?.id === account) setUser(null);
  }
  function onAuth(cb) {
    return client.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      cb(event, user);
    });
  }
  async function load() {
    if (!user) return null;
    const { data, error } = await client.from('decks').select('data, updated_at').eq('user_id', user.id).maybeSingle();
    if (error) throw error;
    return data ? { deck: data.data, at: Date.parse(data.updated_at) } : null;
  }
  async function push(deck) {
    if (!user) return;
    const { error } = await client
      .from('decks')
      .upsert({ user_id: user.id, data: deck, updated_at: new Date(now()).toISOString() });
    if (error) {
      if (!failed) {
        failed = true;
        onError(error);
      }
    } else failed = false;
  }
  function queueSave(deck) {
    if (!user) return;
    pending = deck;
    if (timer !== null) timers.clear(timer);
    timer = timers.set(flush, debounceMs);
  }
  async function flush() {
    if (timer !== null) {
      timers.clear(timer);
      timer = null;
    }
    if (pending === null) return;
    const d = pending;
    pending = null;
    await push(d);
  }
  return {
    refreshUser,
    signIn,
    signOut,
    onAuth,
    load,
    push,
    queueSave,
    flush,
    get user() {
      return user;
    },
  };
}
