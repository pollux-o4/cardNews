'use client';
// 소셜 로그인 버튼과 창. 로그인하면 이 기기의 덱과 계정의 덱을 맞추고, 바뀔 때마다 계정에 저장한다 (docs/spec.md)
import { useEffect, useRef, useState } from 'react';
import { PROVIDERS, isConfigured, displayName, pickDeck, createCloud } from '@/lib/cloud';
import { readLocal, replaceDeck, EVENTS } from '@/lib/deckStore';
import { SUPABASE } from '@/lib/site';

const loadSupabase = () => import('@supabase/supabase-js').then(m => m.createClient);

export function toast(m) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 1800);
}

export default function AuthButton({ config = SUPABASE, getCreateClient = loadSupabase }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  const cloudRef = useRef(null);
  const dlg = useRef(null);

  useEffect(() => {
    if (!isConfigured(config)) return;
    let alive = true, sub = null, synced = null;
    const onDeck = e => cloudRef.current && cloudRef.current.queueSave(e.detail.deck);
    const onHide = () => cloudRef.current && cloudRef.current.flush();

    async function sync(cloud) {
      try {
        const remote = await cloud.load();
        const r = pickDeck(readLocal(), remote);
        if (r.action === 'pull') { replaceDeck(r.deck, remote.at); toast('계정에 저장된 카드를 불러왔어요'); }
        else if (r.action === 'push') await cloud.push(r.deck);
      } catch (e) { toast('계정의 카드를 불러오지 못했어요'); }
    }
    async function onUser(cloud, u) {
      if (!alive) return;
      setUser(u);
      if (u && synced !== u.id) { synced = u.id; await sync(cloud); }
      if (!u) synced = null;
    }

    (async () => {
      const createClient = await getCreateClient();
      if (!alive) return;
      const client = createClient(config.supabaseUrl, config.supabaseKey, {
        auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true },
      });
      const cloud = createCloud({ client, onError: () => toast('계정 저장에 실패했어요. 이 기기에는 저장됐어요') });
      cloudRef.current = cloud;
      const r = cloud.onAuth((_ev, u) => { onUser(cloud, u); });
      sub = r && r.data && r.data.subscription;
      await cloud.refreshUser();
      setReady(true);
      await onUser(cloud, cloud.user);
      addEventListener(EVENTS.changed, onDeck);
      addEventListener('pagehide', onHide);
    })().catch(() => {});

    return () => {
      alive = false;
      if (sub) sub.unsubscribe();
      removeEventListener(EVENTS.changed, onDeck);
      removeEventListener('pagehide', onHide);
    };
  }, [config, getCreateClient]);

  if (!ready) return null;
  const name = user ? displayName(user) : null;

  const start = async p => {
    try { await cloudRef.current.signIn(p, window.location); }
    catch (e) { toast('로그인을 시작하지 못했어요'); }
  };
  const out = async () => {
    await cloudRef.current.signOut();
    setUser(null);
    dlg.current.close();
    toast('로그아웃했어요. 이 기기의 카드는 그대로예요');
  };

  return (
    <>
      <button className={'btn ghost' + (user ? ' in' : '')} id="authBtn" type="button" onClick={() => dlg.current.showModal()}>
        {name || '로그인'}
      </button>
      <dialog id="authDlg" ref={dlg} aria-labelledby="authTitle">
        <h3 id="authTitle">{user ? `${name}님으로 로그인했어요` : '로그인하고 계정에 저장하기'}</h3>
        <p className="hint" style={{ color: 'var(--sub)', marginTop: 6 }}>
          {user ? '만든 카드는 계정에도 저장돼요. 다른 기기에서 로그인하면 이어서 쓸 수 있어요.'
            : '로그인하지 않아도 모든 기능을 쓸 수 있어요. 로그인하면 다른 기기에서도 이어서 써요.'}
        </p>
        {user ? (
          <div style={{ marginTop: 20 }}><button className="ink" id="authOut" type="button" style={{ width: '100%' }} onClick={out}>로그아웃</button></div>
        ) : (
          <div className="auth-list">
            {Object.entries(PROVIDERS).map(([k, p]) => (
              <button key={k} type="button" className={`auth-${k}`} data-p={k} onClick={() => start(k)}>{p.label}</button>
            ))}
          </div>
        )}
        <button className="ghost" type="button" style={{ width: '100%', marginTop: 8 }} onClick={() => dlg.current.close()}>닫기</button>
      </dialog>
    </>
  );
}
