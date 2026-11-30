// 벽바둑 규칙 엔진 + 컴퓨터 — 순수 함수, 상태 불변
(function(){
const N=7;
const D={N:[-1,0],E:[0,1],S:[1,0],W:[0,-1]},DIRS=['N','E','S','W'],PERP={N:['E','W'],S:['E','W'],E:['N','S'],W:['N','S']};
const SETUP_ORDER=[0,1,1,0];
// 고정 말 위치 (임시값)
const FIXED=[{o:0,k:'sq',r:1,c:1},{o:0,k:'ci',r:5,c:5},{o:1,k:'sq',r:1,c:5},{o:1,k:'ci',r:5,c:1}];

// ================= 엔진 =================
const newGame=()=>({h:Array.from({length:N-1},()=>Array(N).fill(0)),v:Array.from({length:N},()=>Array(N-1).fill(0)),
  tk:FIXED.map((f,i)=>({id:'f'+i,...f,fixed:1})),turn:0,phase:'setup',
  left:[{o:0,k:'sq'},{o:1,k:'sq'},{o:0,k:'ci'},{o:1,k:'ci'}],last:null});
const inB=(r,c)=>r>=0&&c>=0&&r<N&&c<N;
const at=(s,r,c)=>s.tk.find(t=>t.r===r&&t.c===c);
function blocked(s,r,c,d){const[dr,dc]=D[d];if(!inB(r+dr,c+dc))return true;
  if(d==='N')return!!s.h[r-1][c];if(d==='S')return!!s.h[r][c];if(d==='W')return!!s.v[r][c-1];return!!s.v[r][c];}
function step(s,r,c,d,id){if(blocked(s,r,c,d))return null;const nr=r+D[d][0],nc=c+D[d][1],o=at(s,nr,nc);return o&&o.id!==id?null:[nr,nc];}
function reach(s,id){const t=s.tk.find(x=>x.id===id),m=new Map([[t.r+','+t.c,[t.r,t.c]]]);
  for(const d1 of DIRS){const p=step(s,t.r,t.c,d1,id);if(!p)continue;m.set(p+'',p);
    for(const d2 of(t.k==='sq'?[d1]:PERP[d1])){const q=step(s,p[0],p[1],d2,id);if(q)m.set(q+'',q);}}
  return[...m.values()];}
const wallOpts=(s,r,c)=>DIRS.filter(d=>!blocked(s,r,c,d));
const selectable=s=>s.phase!=='play'?[]:s.tk.filter(t=>t.o===s.turn&&wallOpts(s,t.r,t.c).length);
function regions(s){const seen=new Set(),out=[];
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){if(seen.has(r*N+c))continue;const cells=[],own=new Set(),st=[[r,c]];seen.add(r*N+c);
    while(st.length){const[a,b]=st.pop();cells.push([a,b]);const t=at(s,a,b);if(t)own.add(t.o);
      for(const d of DIRS){if(blocked(s,a,b,d))continue;const k=(a+D[d][0])*N+(b+D[d][1]);if(!seen.has(k)){seen.add(k);st.push([a+D[d][0],b+D[d][1]]);}}}
    out.push({cells,own:[...own]});}
  return out;}
function score(s){const tot=[0,0],big=[0,0];for(const g of regions(s))if(g.own.length===1){const p=g.own[0];tot[p]+=g.cells.length;big[p]=Math.max(big[p],g.cells.length);}
  let w=tot[0]>tot[1]?0:tot[1]>tot[0]?1:big[0]>big[1]?0:big[1]>big[0]?1:null;return{tot,big,w};}
function place(s,k,r,c){const n=structuredClone(s),i=n.left.findIndex(x=>x.o===s.turn&&x.k===k);n.left.splice(i,1);
  n.tk.push({id:'p'+n.tk.length,o:s.turn,k,r,c});
  n.turn=SETUP_ORDER[4-n.left.length]??0;if(!n.left.length){n.phase='play';n.turn=0;}return n;}
function apply(s,id,r,c,d){const n=structuredClone(s),t=n.tk.find(x=>x.id===id);t.r=r;t.c=c;
  if(d==='N')n.h[r-1][c]=1;else if(d==='S')n.h[r][c]=1;else if(d==='W')n.v[r][c-1]=1;else n.v[r][c]=1;
  n.last={r,c,d};if(regions(n).every(g=>g.own.length<=1))n.phase='over';else n.turn=1-s.turn;return n;}

// ================= 컴퓨터 =================
// 평가: 각 칸을 더 가까운(벽만 고려한 이동 거리) 쪽 땅으로 보는 보로노이 + 확보 구역 가산
function voronoi(s){const dist=[0,1].map(p=>{const d=new Array(N*N).fill(99),q=[];
    for(const t of s.tk)if(t.o===p){d[t.r*N+t.c]=0;q.push([t.r,t.c]);}
    for(let i=0;i<q.length;i++){const[r,c]=q[i];for(const x of DIRS){if(blocked(s,r,c,x))continue;const nr=r+D[x][0],nc=c+D[x][1];
      if(d[nr*N+nc]>d[r*N+c]+1){d[nr*N+nc]=d[r*N+c]+1;q.push([nr,nc]);}}}return d;});
  const v=[0,0];for(let i=0;i<N*N;i++){if(dist[0][i]<dist[1][i])v[0]++;else if(dist[1][i]<dist[0][i])v[1]++;}return v;}
function evaluate(s,me){const op=1-me;
  if(s.phase==='over'){const sc=score(s);return(sc.tot[me]-sc.tot[op])*1000+(sc.big[me]-sc.big[op]);}
  const v=voronoi(s),sc=score(s);return(v[me]-v[op])+0.6*(sc.tot[me]-sc.tot[op]);}
function allMoves(s){const out=[];for(const t of selectable(s))for(const[r,c]of reach(s,t.id))for(const d of wallOpts(s,r,c))out.push({id:t.id,r,c,d});return out;}
function aiChoose(s,lv){const me=s.turn;
  if(s.phase==='setup'){const k=s.left.find(x=>x.o===me).k,cands=[];
    for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!at(s,r,c))cands.push({k,r,c,e:evaluate(place(s,k,r,c),me)+Math.random()*.3});
    cands.sort((a,b)=>b.e-a.e);return lv==='easy'?cands[Math.floor(Math.random()*Math.min(8,cands.length))]:cands[0];}
  const ms=allMoves(s).map(m=>{const n=apply(s,m.id,m.r,m.c,m.d);return{...m,n,e:evaluate(n,me)+Math.random()*.2};});
  ms.sort((a,b)=>b.e-a.e);
  if(lv==='easy')return ms[Math.floor(Math.random()*Math.min(6,ms.length))];
  if(lv==='normal')return ms[0];
  // 어려움: 상위 후보마다 상대 최선 응수를 고려 (2수 읽기)
  let best=null,bestV=-Infinity;
  for(const m of ms.slice(0,18)){let worst=Infinity;
    if(m.n.phase==='over')worst=m.e;
    else for(const o of allMoves(m.n)){const v=evaluate(apply(m.n,o.id,o.r,o.c,o.d),me);if(v<worst)worst=v;if(worst<=bestV)break;}
    if(worst>bestV){bestV=worst;best=m;}}
  return best||ms[0];}


window.WG={N,D,DIRS,newGame,inB,at,blocked,reach,wallOpts,selectable,regions,score,place,apply,aiChoose,SETUP_ORDER};
})();
