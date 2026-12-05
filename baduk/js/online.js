// Supabase Realtime(Presence + Broadcast)만으로 자동 매칭·대국. DB 테이블 불필요.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export function onlineConfigured() {
  return !SUPABASE_URL.includes('YOUR-PROJECT') && !SUPABASE_ANON_KEY.includes('YOUR-');
}

export class Online {
  constructor() {
    this.sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { realtime: { params: { eventsPerSecond: 20 } } });
    this.id = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2));
    this.lobby = null;
    this.ch = null;
  }

  // 대기열에 들어가 가장 먼저 기다린 두 사람을 짝지음
  findMatch(size) {
    return new Promise((resolve, reject) => {
      const lobby = this.sb.channel('baduk-lobby-v1-' + size, {
        config: { presence: { key: this.id }, broadcast: { self: false } },
      });
      this.lobby = lobby;
      let matched = false;
      let inviting = null;
      const finish = async (gameId, myColor) => {
        if (matched) return;
        matched = true;
        try { await lobby.untrack(); } catch (e) {}
        this.sb.removeChannel(lobby);
        this.lobby = null;
        resolve({ gameId, myColor });
      };
      const evaluate = () => {
        if (matched || inviting) return;
        const st = lobby.presenceState();
        const list = Object.entries(st)
          .map(([id, metas]) => ({ id, ts: metas[0]?.ts || 0 }))
          .sort((a, b) => a.ts - b.ts || a.id.localeCompare(b.id));
        if (list.length >= 2 && list[0].id === this.id) {
          const gameId = this.id.slice(0, 8) + '-' + list[1].id.slice(0, 8) + '-' + Date.now().toString(36);
          const inviterColor = Math.random() < 0.5 ? 1 : 2;
          inviting = { gameId, to: list[1].id, inviterColor };
          lobby.send({ type: 'broadcast', event: 'invite', payload: { to: list[1].id, from: this.id, gameId, yourColor: 3 - inviterColor } });
          setTimeout(() => { if (!matched) { inviting = null; evaluate(); } }, 4000);
        }
      };
      lobby
        .on('presence', { event: 'sync' }, evaluate)
        .on('broadcast', { event: 'invite' }, ({ payload }) => {
          if (payload.to !== this.id || matched) return;
          lobby.send({ type: 'broadcast', event: 'accept', payload: { to: payload.from, gameId: payload.gameId } });
          finish(payload.gameId, payload.yourColor);
        })
        .on('broadcast', { event: 'accept' }, ({ payload }) => {
          if (payload.to !== this.id || !inviting || payload.gameId !== inviting.gameId) return;
          finish(inviting.gameId, inviting.inviterColor);
        })
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED') await lobby.track({ ts: Date.now() });
          else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') { if (!matched) reject(new Error('서버 연결 실패')); }
        });
    });
  }

  cancelMatch() {
    if (this.lobby) { this.sb.removeChannel(this.lobby); this.lobby = null; }
  }

  // handlers: {move, resign, dead, agree, syncReq, sync, left, joined}
  joinGame(gameId, handlers) {
    const ch = this.sb.channel('baduk-game-v1-' + gameId, {
      config: { presence: { key: this.id }, broadcast: { self: false } },
    });
    this.ch = ch;
    let seenOpponent = false;
    for (const ev of ['move', 'resign', 'dead', 'agree', 'syncReq', 'sync']) {
      ch.on('broadcast', { event: ev }, ({ payload }) => handlers[ev] && handlers[ev](payload));
    }
    ch.on('presence', { event: 'sync' }, () => {
      const others = Object.keys(ch.presenceState()).filter((k) => k !== this.id);
      if (others.length && !seenOpponent) { seenOpponent = true; handlers.joined && handlers.joined(); }
    });
    ch.on('presence', { event: 'leave' }, ({ key }) => { if (key !== this.id) handlers.left && handlers.left(); });
    ch.on('presence', { event: 'join' }, ({ key }) => { if (key !== this.id && seenOpponent) handlers.rejoined && handlers.rejoined(); });
    ch.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') await ch.track({ ts: Date.now() });
    });
  }

  send(event, payload) {
    if (this.ch) this.ch.send({ type: 'broadcast', event, payload });
  }

  leave() {
    this.cancelMatch();
    if (this.ch) { this.sb.removeChannel(this.ch); this.ch = null; }
  }
}
