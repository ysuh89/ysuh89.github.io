// Supabase Realtime(Presence)만으로 자동 매칭·대국. DB 테이블 불필요. (바둑·벽바둑과 같은 프로젝트)
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://jftjdzrhuxvqbxsnuxky.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_nvYsR8i-ONL2Mhdk9sbF-w_iziMiSvd';

export class Online {
  constructor() {
    this.sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { realtime: { params: { eventsPerSecond: 20 } } });
    this.id = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2);
    this.lobby = null;
    this.ch = null;
    this.ready = false;
    this.pending = null;
  }

  // 대기열에서 가장 먼저 기다린 두 사람을 짝지음 → { gameId, myColor }
  findMatch() {
    return new Promise((resolve, reject) => {
      const lobby = this.sb.channel('pointomok-lobby-v1', {
        config: { presence: { key: this.id }, broadcast: { self: false } },
      });
      this.lobby = lobby;
      let matched = false, inviting = null;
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
        const list = Object.entries(lobby.presenceState())
          .map(([id, metas]) => ({ id, ts: metas[0]?.ts || 0 }))
          .sort((a, b) => a.ts - b.ts || a.id.localeCompare(b.id));
        if (list.length >= 2 && list[0].id === this.id) {
          const gameId = this.id.slice(0, 8) + '-' + list[1].id.slice(0, 8) + '-' + Date.now().toString(36);
          const myColor = Math.random() < 0.5 ? 1 : 2;
          inviting = { gameId, to: list[1].id, myColor };
          lobby.send({ type: 'broadcast', event: 'invite', payload: { to: list[1].id, from: this.id, gameId, yourColor: 3 - myColor } });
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
          finish(inviting.gameId, inviting.myColor);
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

  // 대국 채널: 각자 자기 상태를 presence로 올리고, 상대 상태가 바뀔 때마다 onOpp(상대 상태 또는 null)
  joinGame(gameId, onOpp) {
    const ch = this.sb.channel('pointomok-game-v1-' + gameId, { config: { presence: { key: this.id } } });
    this.ch = ch;
    this.ready = false;
    ch.on('presence', { event: 'sync' }, () => {
      const st = ch.presenceState();
      const other = Object.keys(st).find((k) => k !== this.id);
      const metas = other && st[other];
      onOpp(metas && metas.length ? metas[metas.length - 1] : null);
    });
    ch.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        this.ready = true;
        if (this.pending) await ch.track(this.pending);
      }
    });
  }

  // 내 상태 전체를 올림 (마지막 값이 이김)
  update(state) {
    this.pending = JSON.parse(JSON.stringify(state));
    if (this.ch && this.ready) this.ch.track(this.pending).catch(() => {});
  }

  leave() {
    this.cancelMatch();
    if (this.ch) { this.sb.removeChannel(this.ch); this.ch = null; }
    this.ready = false;
    this.pending = null;
  }
}
