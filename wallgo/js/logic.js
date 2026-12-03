// 벽바둑 규칙 엔진 + 컴퓨터 — 순수 함수, 상태 불변
// 2인: 사각·원형 2개씩(1개씩 고정 위치), 배치 흑→백→백→흑
// 3인: 사각·원형 1개씩 전부 자유 배치, 배치 흑→백→청→청→백→흑, 벽 뚫기 1인 1회
(function(){
const N=7;
const D={N:[-1,0],E:[0,1],S:[1,0],W:[0,-1]},DIRS=['N','E','S','W'],PERP={N:['E','W'],S:['E','W'],E:['N','S'],W:['N','S']};
const ORDER={2:[0,1,1,0],3:[0,1,2,2,1,0]};
// 2인 고정 말 위치 (임시값)
const FIXED2=[{o:0,k:'sq',r:1,c:1},{o:0,k:'ci',r:5,c:5},{o:1,k:'sq',r:1,c:5},{o:1,k:'ci',r:5,c:1}];
const clone=x=>structuredClone(x);

function newGame(np=2){
  const base={np,h:Array.from({length:N-1},()=>Array(N).fill(0)),v:Array.from({length:N},()=>Array(N-1).fill(0)),
    turn:0,phase:'setup',placed:0,last:null,lastBrk:null,skipped:[]};
  if(np===2)return{...base,tk:FIXED2.map((f,i)=>({id:'f'+i,...f,fixed:1})),left:[{o:0,k:'sq'},{o:1,k:'sq'},{o:0,k:'ci'},{o:1,k:'ci'}],brk:[0,0]};
  return{...base,tk:[],left:[0,1,2].flatMap(o=>[{o,k:'sq'},{o,k:'ci'}]),brk:[1,1,1]};}

const inB=(r,c)=>r>=0&&c>=0&&r<N&&c<N;
const at=(s,r,c)=>s.tk.find(t=>t.r===r&&t.c===c);
function hasWall(s,r,c,d){const nr=r+D[d][0],nc=c+D[d][1];if(!inB(nr,nc))return false;
  if(d==='N')return!!s.h[r-1][c];if(d==='S')return!!s.h[r][c];if(d==='W')return!!s.v[r][c-1];return!!s.v[r][c];}
const blocked=(s,r,c,d)=>!inB(r+D[d][0],c+D[d][1])||hasWall(s,r,c,d);
function setWall(s,r,c,d,val){if(d==='N')s.h[r-1][c]=val;else if(d==='S')s.h[r][c]=val;else if(d==='W')s.v[r][c-1]=val;else s.v[r][c]=val;}
function step(s,r,c,d,id){if(blocked(s,r,c,d))return null;const nr=r+D[d][0],nc=c+D[d][1],o=at(s,nr,nc);return o&&o.id!==id?null:[nr,nc];}
function reach(s,id){const t=s.tk.find(x=>x.id===id),m=new Map([[t.r+','+t.c,[t.r,t.c]]]);
  for(const d1 of DIRS){const p=step(s,t.r,t.c,d1,id);if(!p)continue;m.set(p+'',p);
    for(const d2 of(t.k==='sq'?[d1]:PERP[d1])){const q=step(s,p[0],p[1],d2,id);if(q)m.set(q+'',q);}}
  return[...m.values()];}
const wallOpts=(s,r,c)=>DIRS.filter(d=>!blocked(s,r,c,d));
/** 뚫을 수 있는 벽: 3인, 아직 안 씀, 내 말 칸에 붙은 벽, 건너편 칸에 말 없음 */
function breakable(s,id){const t=s.tk.find(x=>x.id===id);if(!t||!s.brk[t.o])return[];
  return DIRS.filter(d=>hasWall(s,t.r,t.c,d)&&!at(s,t.r+D[d][0],t.c+D[d][1]));}
/** 미리보기용: 벽만 없앤 상태 (뚫기 기회 차감은 apply에서) */
function withBreak(s,id,d){const n=clone(s),t=n.tk.find(x=>x.id===id);setWall(n,t.r,t.c,d,0);return n;}
const canSelect=(s,t)=>wallOpts(s,t.r,t.c).length>0||breakable(s,t.id).length>0;
const selectable=(s,p=s.turn)=>s.phase!=='play'?[]:s.tk.filter(t=>t.o===p&&canSelect(s,t));

function regions(s){const seen=new Set(),out=[];
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){if(seen.has(r*N+c))continue;const cells=[],own=new Set(),st=[[r,c]];seen.add(r*N+c);
    while(st.length){const[a,b]=st.pop();cells.push([a,b]);const t=at(s,a,b);if(t)own.add(t.o);
      for(const d of DIRS){if(blocked(s,a,b,d))continue;const k=(a+D[d][0])*N+(b+D[d][1]);if(!seen.has(k)){seen.add(k);st.push([a+D[d][0],b+D[d][1]]);}}}
    out.push({cells,own:[...own]});}
  return out;}
/** 점수: tot(확보 칸), big(최대 구역), rank(1부터, 동점 공동), w(단독 1위 또는 null) */
function score(s){const np=s.np,tot=Array(np).fill(0),big=Array(np).fill(0);
  for(const g of regions(s))if(g.own.length===1){const p=g.own[0];tot[p]+=g.cells.length;big[p]=Math.max(big[p],g.cells.length);}
  const better=(a,b)=>tot[a]>tot[b]||(tot[a]===tot[b]&&big[a]>big[b]);
  const rank=tot.map((_,p)=>1+tot.filter((_,q)=>better(q,p)).length);
  const firsts=rank.map((r,p)=>r===1?p:-1).filter(p=>p>=0);
  return{tot,big,rank,w:firsts.length===1?firsts[0]:null};}

function place(s,k,r,c){const n=clone(s),i=n.left.findIndex(x=>x.o===s.turn&&x.k===k);n.left.splice(i,1);
  n.tk.push({id:'p'+n.tk.length,o:s.turn,k,r,c});n.placed++;
  if(!n.left.length){n.phase='play';n.turn=0;}else n.turn=ORDER[s.np][n.placed];return n;}
/** 한 차례: (b: 뚫을 벽 방향, 선택) → 이동 → 벽 세우기 */
function apply(s,id,r,c,d,b){const n=b?withBreak(s,id,b):clone(s),t=n.tk.find(x=>x.id===id);
  n.lastBrk=b?{r:t.r,c:t.c,d:b}:null;if(b)n.brk[s.turn]=0;
  t.r=r;t.c=c;setWall(n,r,c,d,1);n.last={r,c,d};n.skipped=[];
  if(regions(n).every(g=>g.own.length<=1)){n.phase='over';return n;}
  for(let k=1;k<=s.np;k++){const p=(s.turn+k)%s.np;if(selectable(n,p).length){n.turn=p;break;}n.skipped.push(p);}
  return n;}

// ================= 컴퓨터 =================
// 평가: 각 칸을 가장 가까운(벽만 고려한 이동 거리) 플레이어 땅으로 보는 보로노이 + 확보 구역 가산
function voronoi(s){const np=s.np,dist=[];
  for(let p=0;p<np;p++){const d=new Array(N*N).fill(99),q=[];
    for(const t of s.tk)if(t.o===p){d[t.r*N+t.c]=0;q.push([t.r,t.c]);}
    for(let i=0;i<q.length;i++){const[r,c]=q[i];for(const x of DIRS){if(blocked(s,r,c,x))continue;const nr=r+D[x][0],nc=c+D[x][1];
      if(d[nr*N+nc]>d[r*N+c]+1){d[nr*N+nc]=d[r*N+c]+1;q.push([nr,nc]);}}}dist.push(d);}
  const v=Array(np).fill(0);
  for(let i=0;i<N*N;i++){let best=99,who=-1;for(let p=0;p<np;p++){if(dist[p][i]<best){best=dist[p][i];who=p;}else if(dist[p][i]===best)who=-1;}if(who>=0&&best<99)v[who]++;}
  return v;}
const maxOther=(a,me)=>Math.max(...a.filter((_,p)=>p!==me));
function evaluate(s,me){const sc=score(s);
  if(s.phase==='over')return(sc.tot[me]-maxOther(sc.tot,me))*1000+(sc.big[me]-maxOther(sc.big,me))+(sc.rank[me]===1?500:0);
  const v=voronoi(s);return(v[me]-maxOther(v,me))+0.6*(sc.tot[me]-maxOther(sc.tot,me))+(s.brk[me]?1.5:0);}
function allMoves(s,{breaks=true}={}){const out=[];
  for(const t of selectable(s)){
    for(const[r,c]of reach(s,t.id))for(const d of wallOpts(s,r,c))out.push({id:t.id,r,c,d});
    if(breaks)for(const b of breakable(s,t.id)){const n=withBreak(s,t.id,b);for(const[r,c]of reach(n,t.id))for(const d of wallOpts(n,r,c))out.push({id:t.id,r,c,d,b});}}
  return out;}
function aiChoose(s,lv){const me=s.turn;
  if(s.phase==='setup'){const cands=[];
    for(const k of new Set(s.left.filter(x=>x.o===me).map(x=>x.k)))
      for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!at(s,r,c))cands.push({k,r,c,e:evaluate(place(s,k,r,c),me)+Math.random()*.3});
    cands.sort((a,b)=>b.e-a.e);return lv==='easy'?cands[Math.floor(Math.random()*Math.min(8,cands.length))]:cands[0];}
  let raw=allMoves(s,{breaks:lv!=='easy'});if(!raw.length)raw=allMoves(s); // 뚫기로만 움직일 수 있는 경우
  const ms=raw.map(m=>{const n=apply(s,m.id,m.r,m.c,m.d,m.b);return{...m,n,e:evaluate(n,me)+Math.random()*.2};});
  ms.sort((a,b)=>b.e-a.e);
  if(lv==='easy')return ms[Math.floor(Math.random()*Math.min(6,ms.length))];
  if(lv==='normal')return ms[0];
  // 어려움: 상위 후보마다 다음 차례 플레이어의 최선 응수(나에게 가장 불리한 수)를 고려
  let best=null,bestV=-Infinity;
  for(const m of ms.slice(0,s.np===3?12:18)){let worst=Infinity;
    if(m.n.phase==='over'||m.n.turn===me)worst=m.e;
    else for(const o of allMoves(m.n,{breaks:s.np===2})){const v=evaluate(apply(m.n,o.id,o.r,o.c,o.d,o.b),me);if(v<worst)worst=v;if(worst<=bestV)break;}
    if(worst===Infinity)worst=m.e;
    if(worst>bestV){bestV=worst;best=m;}}
  return best||ms[0];}

window.WG={N,D,DIRS,newGame,inB,at,hasWall,blocked,reach,wallOpts,breakable,withBreak,selectable,regions,score,place,apply,aiChoose,allMoves};
})();
