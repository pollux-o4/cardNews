import { useEffect, useRef, useState } from 'react';
import { isConfigured, pickDeck, createCloud } from '@/lib/cloud';
import { readLocal, replaceDeck, EVENTS } from '@/lib/deckStore';
import { SUPABASE } from '@/lib/site';

const loadSupabase = () => import('@supabase/supabase-js').then(m => m.createClient);

export function toast(m) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 1800);
}

export function useAccount(config = SUPABASE, getCreateClient = loadSupabase) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  const cloudRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!isConfigured(config)) return;
    let alive = true, sub = null, synced = null;
    const onDeck = e => cloudRef.current && cloudRef.current.queueSave(e.detail.deck);
    const onHide = () => cloudRef.current && cloudRef.current.flush();

    async function sync(cloud, id) {
      try {
        const remote = await cloud.load();
        if (!alive || cloud.user?.id !== id) return;
        const r = pickDeck(readLocal(), remote);
        if (r.action === 'pull') { replaceDeck(r.deck, remote.at); toast('계정에 저장된 카드를 불러왔어요'); }
        else if (r.action === 'push') await cloud.push(r.deck);
      } catch (e) { toast('계정의 카드를 불러오지 못했어요'); }
    }
    async function onUser(cloud, u) {
      if (!alive) return;
      setUser(u);
      if (u && synced !== u.id) { synced = u.id; await sync(cloud, u.id); }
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
      if (!alive) return;
      setReady(true);
      onUser(cloud, cloud.user);
      addEventListener(EVENTS.changed, onDeck);
      addEventListener('pagehide', onHide);
    })().catch(() => { if (alive) setFailed(true); });

    return () => {
      alive = false;
      if (sub) sub.unsubscribe();
      removeEventListener(EVENTS.changed, onDeck);
      removeEventListener('pagehide', onHide);
    };
  }, [config, getCreateClient]);

  return { ready, failed, user, cloud: cloudRef.current };
}
