// 메인 스레드에서 쓰는 AI 래퍼
import { MODEL_CANDIDATES } from './config.js';

export class Engine {
  constructor() {
    this.worker = null;
    this.ready = false;
    this.loading = false;
    this.backend = '';
    this.pending = new Map();
    this.seq = 0;
    this.listeners = { progress: [], status: [], ready: [], error: [], info: [] };
  }
  on(ev, fn) { this.listeners[ev].push(fn); }
  emit(ev, d) { for (const f of this.listeners[ev]) f(d); }

  load() {
    if (this.ready || this.loading) return;
    this.loading = true;
    this.worker = new Worker(new URL('./worker.js?v=20261207b', import.meta.url), { type: 'module' });
    this.worker.onmessage = (e) => this.onMessage(e.data);
    this.worker.onerror = (e) => { this.loading = false; this.emit('error', '워커 오류: ' + (e.message || '')); };
    let cands = MODEL_CANDIDATES;
    let pref = null;
    try { pref = localStorage.getItem('baduk-backend'); } catch (e) {}
    if (pref === 'wasm') cands = cands.filter((c) => c.ep === 'wasm');
    this.worker.postMessage({ type: 'init', candidates: cands });
  }

  onMessage(m) {
    if (m.type === 'progress') this.emit('progress', m);
    else if (m.type === 'status') this.emit('status', m.msg);
    else if (m.type === 'log') console.log('[AI]', m.msg);
    else if (m.type === 'info') this.emit('info', m);
    else if (m.type === 'ready') { this.ready = true; this.loading = false; this.backend = m.backend; this.notes = m.notes || []; this.emit('ready', m.backend); }
    else if (m.type === 'error') { this.loading = false; this.emit('error', m.msg); }
    else if (m.type === 'result') {
      const p = this.pending.get(m.id);
      if (!p) return;
      this.pending.delete(m.id);
      if (m.error) p.reject(new Error(m.error)); else p.resolve(m);
    }
  }

  // game: go.js Game. opts: {timeMs, maxVisits, minVisits}
  analyze(game, opts = {}) {
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.worker.postMessage({ type: 'analyze', id, size: game.N, komi: game.komi, moves: game.moves, ...opts });
    });
  }
  // 다음 요청이 올 때까지 이 국면을 계속 읽음 (진행 상황은 'info' 이벤트)
  ponder(game, cap) {
    if (!this.ready) return;
    this.worker.postMessage({ type: 'ponder', size: game.N, komi: game.komi, moves: game.moves, cap });
  }
  stop() {
    if (this.ready) this.worker.postMessage({ type: 'stop' });
  }
}
