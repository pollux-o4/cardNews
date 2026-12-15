'use client';
// 소셜 로그인 버튼과 창 (AUTH-001). 연결과 동기화는 useCloudSync가 맡고 여기서는 보여 주기만 한다
import { useRef } from 'react';
import { displayName, PROVIDERS } from '@/lib/cloud';
import { SUPABASE } from '@/lib/site';
import { useCloudSync } from './useCloudSync';

const loadSupabase = () => import('@supabase/supabase-js').then(m => m.createClient);

export default function AuthButton({ config = SUPABASE, getCreateClient = loadSupabase }) {
  const { ready, user, signIn, signOut } = useCloudSync(config, getCreateClient);
  const dlg = useRef(null);

  if (!ready) return null;
  const name = user ? displayName(user) : null;

  const out = async () => {
    await signOut();
    dlg.current.close();
  };

  return (
    <>
      <button className={'btn ghost' + (user ? ' in' : '')} id="authBtn" type="button" onClick={() => dlg.current.showModal()}>
        {name || '로그인'}
      </button>
      <dialog id="authDlg" ref={dlg} aria-labelledby="authTitle">
        <h3 id="authTitle">{user ? `${name}님으로 로그인했어요` : '로그인하고 계정에 저장하기'}</h3>
        <p className="hint">
          {user ? '만든 카드는 계정에도 저장돼요. 다른 기기에서 로그인하면 이어서 쓸 수 있어요.'
            : '로그인하지 않아도 모든 기능을 쓸 수 있어요. 로그인하면 다른 기기에서도 이어서 써요.'}
        </p>
        {user ? (
          <div className="auth-list"><button className="ink" id="authOut" type="button" onClick={out}>로그아웃</button></div>
        ) : (
          <div className="auth-list">
            {Object.entries(PROVIDERS).map(([k, p]) => (
              <button key={k} type="button" className={`auth-${k}`} data-p={k} onClick={() => signIn(k)}>{p.label}</button>
            ))}
          </div>
        )}
        <button className="ghost auth-close" type="button" onClick={() => dlg.current.close()}>닫기</button>
      </dialog>
    </>
  );
}
