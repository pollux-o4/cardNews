// 로그인 버튼·창과 계정 저장을 화면에 잇는다 (명세: docs/spec.md, 시나리오: features/)
import { PROVIDERS, isConfigured, displayName, pickDeck, createCloud } from './cloud.js';

export async function mountAuth({ win, config, createClient }) {
  const CN = win.CardNews, doc = win.document;
  if (!CN || !isConfigured(config)) return null;
  const $ = id => doc.getElementById(id);
  const client = createClient(config.supabaseUrl, config.supabaseKey, {
    auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true },
  });
  const cloud = createCloud({ client, onError: () => CN.toast('계정 저장에 실패했어요. 이 기기에는 저장됐어요') });

  const btn = $('authBtn'), dlg = $('authDlg');
  btn.hidden = false;
  $('authProviders').innerHTML = Object.entries(PROVIDERS)
    .map(([k, p]) => `<button type="button" class="auth-${k}" data-p="${k}">${p.label}</button>`).join('');
  $('authProviders').onclick = async e => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    try { await cloud.signIn(b.dataset.p, win.location); }
    catch (err) { CN.toast('로그인을 시작하지 못했어요'); }
  };
  $('authClose').onclick = () => dlg.close();
  $('authOut').onclick = async () => { await cloud.signOut(); dlg.close(); paint(); CN.toast('로그아웃했어요. 이 기기의 카드는 그대로예요'); };
  btn.onclick = () => { paint(); dlg.showModal(); };

  function paint() {
    const u = cloud.user;
    btn.textContent = u ? displayName(u) : '로그인';
    btn.classList.toggle('in', !!u);
    $('authOutBox').hidden = !u;
    $('authProviders').hidden = !!u;
    $('authTitle').textContent = u ? `${displayName(u)}님으로 로그인했어요` : '로그인하고 계정에 저장하기';
    $('authSub').textContent = u ? '만든 카드는 계정에도 저장돼요. 다른 기기에서 로그인하면 이어서 쓸 수 있어요.'
      : '로그인하지 않아도 모든 기능을 쓸 수 있어요. 로그인하면 다른 기기에서도 이어서 써요.';
  }

  async function syncAfterLogin() {
    try {
      const remote = await cloud.load();
      const r = pickDeck(CN.local(), remote);
      if (r.action === 'pull') { CN.setDeck(r.deck, remote.at); CN.toast('계정에 저장된 카드를 불러왔어요'); }
      else if (r.action === 'push') await cloud.push(r.deck);
    } catch (e) { CN.toast('계정의 카드를 불러오지 못했어요'); }
  }

  let synced = null;
  async function onUser(u) {
    paint();
    if (u && synced !== u.id) { synced = u.id; await syncAfterLogin(); }
    if (!u) synced = null;
  }
  cloud.onAuth((_ev, u) => { onUser(u); });
  await cloud.refreshUser();
  await onUser(cloud.user);
  win.addEventListener('cardnews:deck', e => cloud.queueSave(e.detail.deck));
  win.addEventListener('pagehide', () => { cloud.flush(); });
  return cloud;
}
