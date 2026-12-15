'use client';
// 소셜 로그인 버튼과 창. 로그인하면 이 기기의 덱과 계정의 덱을 맞추고, 바뀔 때마다 계정에 저장한다 (docs/spec.md)
import { useEffect, useRef, useState } from 'react';
import { PROVIDERS, isConfigured, displayName } from '@/lib/cloud';
import { SUPABASE } from '@/lib/site';
import { useAccount, toast } from './useAccount';

function consumeFailure(user) {
  const url = new URL(location.href);
  const hash = new URLSearchParams(url.hash.slice(1));
  const denied = hash.has('error') || url.searchParams.has('error');
  if (!denied && !url.searchParams.has('code')) return false;
  if (hash.has('error')) url.hash = '';
  for (const key of ['code', 'error', 'error_code', 'error_description']) url.searchParams.delete(key);
  history.replaceState(history.state, '', url);
  return denied || !user;
}

export default function AuthButton({ config = SUPABASE, getCreateClient }) {
  const { ready, failed, user, cloud } = useAccount(config, getCreateClient);
  const dlg = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const name = user && displayName(user);
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(null);
  const unavailable = !isConfigured(config) || failed ||
    (enabled && !Object.keys(PROVIDERS).some(key => enabled[key]));

  useEffect(() => {
    if (!open || !ready || user) return;
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(6000)]);
    fetch(new URL('/auth/v1/settings', config.supabaseUrl), {
      headers: { apikey: config.supabaseKey }, signal,
    }).then(response => response.ok ? response.json() : {})
      .then(data => setEnabled(data.external ?? {}))
      .catch(() => { if (!controller.signal.aborted) setEnabled({}); });
    return () => controller.abort();
  }, [open, ready, user, config]);

  function show() {
    setOpen(true);
    dlg.current.showModal();
  }

  useEffect(() => {
    if (ready && consumeFailure(user)) {
      setError('로그인을 마치지 못했어요. 다시 시도해 주세요.');
      show();
    }
  }, [ready, user]);

  async function authenticate(provider) {
    setError('');
    setBusy(true);
    try {
      if (provider) {
        await cloud.signIn(provider, window.location);
      } else {
        await cloud.signOut();
        dlg.current.close();
        toast('로그아웃했어요. 이 기기의 카드는 그대로예요');
      }
    } catch {
      setError(provider ? '로그인을 시작하지 못했어요.' : '로그아웃하지 못했어요. 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button className={'btn ghost' + (user ? ' in' : '')} aria-haspopup="dialog" id="authBtn" type="button" onClick={show}>
        {name || '로그인'}
      </button>
      <dialog onClose={() => { setOpen(false); setEnabled(null); setError(''); }} id="authDlg" ref={dlg} aria-labelledby="authTitle">
        <h3 id="authTitle">{user ? `${name}님으로 로그인했어요` : '로그인하고 계정에 저장하기'}</h3>
        <p className="hint" style={{ color: 'var(--sub)', marginTop: 6 }}>
          {user ? '만든 카드는 계정에도 저장돼요. 다른 기기에서 로그인하면 이어서 쓸 수 있어요.'
            : '로그인하면 다른 기기에서도 만들던 카드를 이어서 편집할 수 있어요.'}
        </p>
        {error && <p role="alert">{error}</p>}
        {!user && (unavailable || !enabled) && <p role="status">{unavailable ? '지금은 로그인할 수 없어요. 카드는 이 기기에 저장돼요.' : '계정을 확인하고 있어요…'}</p>}
        {user ? (
          <div style={{ marginTop: 20 }}><button className="ink" id="authOut" type="button" style={{ width: '100%' }} disabled={busy} onClick={() => authenticate()}>로그아웃</button></div>
        ) : (
          <div className="auth-list">
            {Object.entries(PROVIDERS).map(([k, p]) => (
              <button key={k} type="button" className={`auth-${k}`} data-p={k} disabled={!enabled?.[k] || busy} onClick={() => authenticate(k)}>{p.label}</button>
            ))}
          </div>
        )}
        <button className="ghost" type="button" style={{ width: '100%', marginTop: 8 }} onClick={() => dlg.current.close()}>닫기</button>
      </dialog>
    </>
  );
}
