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
// 평가 (각 플레이어 p의 기대 땅):
//  · 확보 구역(p의 말만 있음)은 확정 땅
//  · 여러 명이 섞인 구역은 칸마다 '몇 턴 만에 닿는지'(한 턴 최대 2칸, 다른 사람 말은 통과 불가)로 가장 빠른 사람 몫, 동률은 나눔
//  · 3인은 1등이 중요해서 (내 땅 − 가장 많은 상대), 2인은 (내 땅 − 상대)
function landEstimate(s){const np=s.np,land=Array(np).fill(0),sec=Array(np).fill(0);
  const regs=regions(s),regionOf=new Int16Array(N*N);regs.forEach((g,i)=>{for(const[a,b]of g.cells)regionOf[a*N+b]=i;});
  const occ=new Int8Array(N*N).fill(-1);for(const t of s.tk)occ[t.r*N+t.c]=t.o;
  const contested=regs.map(g=>g.own.length>1);
  for(const g of regs)if(g.own.length===1){land[g.own[0]]+=g.cells.length;sec[g.own[0]]+=g.cells.length;}
  if(contested.some(Boolean)){const dist=[];
    for(let p=0;p<np;p++){const d=new Int16Array(N*N).fill(999),q=[];
      for(const t of s.tk)if(t.o===p&&contested[regionOf[t.r*N+t.c]]){d[t.r*N+t.c]=0;q.push(t.r*N+t.c);}
      for(let i=0;i<q.length;i++){const k=q[i],r=(k/N)|0,c=k%N;
        for(const x of DIRS){if(blocked(s,r,c,x))continue;const nk=(r+D[x][0])*N+c+D[x][1];if(occ[nk]>=0&&occ[nk]!==p)continue;
          if(d[nk]>d[k]+1){d[nk]=d[k]+1;q.push(nk);}}}
      dist.push(d);}
    for(let k=0;k<N*N;k++){if(!contested[regionOf[k]])continue;let best=999,who=[];
      for(let p=0;p<np;p++){const tt=Math.ceil(dist[p][k]/2);if(tt<best){best=tt;who=[p];}else if(tt===best)who.push(p);}
      if(best<999)for(const p of who)land[p]+=0.85/who.length;}}
  return{land,sec};}
const maxOther=(a,me)=>Math.max(...a.filter((_,p)=>p!==me));
function evaluate(s,me){
  if(s.phase==='over'){const sc=score(s);return(sc.tot[me]-maxOther(sc.tot,me))*1000+(sc.big[me]-maxOther(sc.big,me))+(sc.rank[me]===1?500:0);}
  const{land,sec}=landEstimate(s);
  let v=land[me]-maxOther(land,me)+0.15*(sec[me]-maxOther(sec,me));
  if(s.np===3){v+=0.25*(land[me]-(land.reduce((a,b)=>a+b,0)-land[me])/2);if(s.brk[me])v+=1.5;} // 3인: 혼자 뒤처지지 않게 + 뚫기 아껴두기
  // 갇힌 말(움직일 수 없는 말)은 손해
  for(const t of s.tk)if(t.o===me&&wallOpts(s,t.r,t.c).length===0)v-=0.5;
  return v;}
function allMoves(s,{breaks=true}={}){const out=[];
  for(const t of selectable(s)){
    for(const[r,c]of reach(s,t.id))for(const d of wallOpts(s,r,c))out.push({id:t.id,r,c,d});
    if(breaks)for(const b of breakable(s,t.id)){const n=withBreak(s,t.id,b);for(const[r,c]of reach(n,t.id))for(const d of wallOpts(n,r,c))out.push({id:t.id,r,c,d,b});}}
  return out;}
const movesOf=(s,opt)=>{const m=allMoves(s,opt);return m.length?m:allMoves(s);}; // 뚫기로만 움직일 수 있는 경우
/** 그 차례 플레이어 기준으로 평가한 상위 k개 수 (결과 상태 포함) */
function topFor(s,k,{breaks=false}={}){const p=s.turn;
  return movesOf(s,{breaks}).map(o=>{const n=apply(s,o.id,o.r,o.c,o.d,o.b);return{n,e:evaluate(n,p)};}).sort((a,b)=>b.e-a.e).slice(0,k);}
/** 내 차례가 다시 올 때까지 다른 사람들은 각자 최선(상위 w개 중 나에게 가장 불리한 것은 2인일 때만)으로 둔다고 보고, 그다음 내 최선의 수 가치 */
function lookahead(n,me){
  if(n.phase==='over')return evaluate(n,me);
  if(n.np===2){ // 상대 상위 8수 각각에 대해 내 최선 응수 → 그중 최소
    if(n.turn===me)return topFor(n,1,{breaks:false})[0]?evaluate(topFor(n,1)[0].n,me):evaluate(n,me);
    let worst=Infinity;
    for(const o of topFor(n,7)){const v=o.n.phase==='over'||o.n.turn!==me?evaluate(o.n,me):(()=>{const b=topFor(o.n,1)[0];return b?evaluate(b.n,me):evaluate(o.n,me);})();if(v<worst)worst=v;}
    return worst===Infinity?evaluate(n,me):worst;}
  // 3인: 다음 사람은 상위 3수 중 나에게 가장 불리한 것, 그다음 사람은 자기 최선, 그리고 내 최선
  let worst=Infinity;
  for(const o of n.turn===me?[{n}]:topFor(n,3)){let x=o.n;
    for(let k=0;k<2&&x.phase==='play'&&x.turn!==me;k++){const r=topFor(x,1)[0];if(!r)break;x=r.n;}
    let v;if(x.phase==='play'&&x.turn===me){const b=topFor(x,1,{breaks:false})[0];v=b?evaluate(b.n,me):evaluate(x,me);}else v=evaluate(x,me);
    if(v<worst)worst=v;}
  return worst;}
function aiChoose(s,lv){const me=s.turn;
  if(s.phase==='setup'){const cands=[];
    for(const k of new Set(s.left.filter(x=>x.o===me).map(x=>x.k)))
      for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!at(s,r,c))cands.push({k,r,c,e:evaluate(place(s,k,r,c),me)+Math.random()*.3});
    cands.sort((a,b)=>b.e-a.e);return lv==='easy'?cands[Math.floor(Math.random()*Math.min(8,cands.length))]:cands[0];}
  const ms=movesOf(s,{breaks:lv!=='easy'}).map(m=>{const n=apply(s,m.id,m.r,m.c,m.d,m.b);return{...m,n,e:evaluate(n,me)+Math.random()*.1};});
  ms.sort((a,b)=>b.e-a.e);
  if(lv==='easy')return ms[Math.floor(Math.random()*Math.min(6,ms.length))];
  if(lv==='normal')return ms[0];
  // 어려움: 상위 후보마다 몇 수 앞을 읽어서 판단
  let best=null,bestV=-Infinity;
  for(const m of ms.slice(0,s.np===2?10:8)){const v=lookahead(m.n,me)+m.e*0.05;if(v>bestV){bestV=v;best=m;}}
  return best||ms[0];}

window.WG={N,D,DIRS,newGame,inB,at,hasWall,blocked,reach,wallOpts,breakable,withBreak,selectable,regions,score,place,apply,aiChoose,allMoves};
})();
