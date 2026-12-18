// 벽바둑 화면 · 입력 · 컴퓨터 · 온라인(Supabase Realtime) — 2인/3인
(()=>{
const W=window.WG,{N,at,reach,wallOpts,breakable,withBreak,selectable,regions,score,place,apply,aiChoose,newGame}=W;
const CS=60,PAD=10,TURN_MS=90000;
const DNAME={N:'위',E:'오른쪽',S:'아래',W:'왼쪽'},KNAME={sq:'사각말',ci:'원형말'},PNAME=['흑','백','청'],LVNAME={easy:'쉬움',normal:'보통',hard:'어려움'};
const STONE=['b','w','u'];
const $=id=>document.getElementById(id);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const X=c=>PAD+c*CS,Y=r=>PAD+r*CS;
const st=p=>`<i class="st ${STONE[p]}"></i>`;

// ---------- 설정 ----------
const CFG={mode:'ai',np:2,color:0,lv:'normal',timer:1};
try{Object.assign(CFG,JSON.parse(localStorage.getItem('wallgo-cfg')||'{}'));}catch(e){}
if(CFG.np!==3)CFG.np=2;if(!(CFG.color>=0&&CFG.color<CFG.np))CFG.color=0;
const saveCfg=()=>{try{localStorage.setItem('wallgo-cfg',JSON.stringify(CFG));}catch(e){}};

// ---------- 상태 ----------
let S=newGame(2),hist=[],ui={},deadline=0,hideResult=false,aiBusy=false;
let G={kind:'ai',me:0,lv:'normal',timer:true};
const freshOn=()=>({kind:null,role:null,color:null,code:'',st:'idle',err:'',wait:0,since:0,np:2,seats:{},members:[],hello:{}});
let on=freshOn();
const me=()=>G.kind==='ai'?G.me:on.color;
const canAct=()=>S.phase!=='over'&&S.turn===me()&&(G.kind!=='online'||on.st==='connected');
const resetUi=()=>{ui={sel:null,dest:null,kind:null,brk:null,brkMode:false};};resetUi();
const V=()=>ui.sel&&ui.brk?withBreak(S,ui.sel,ui.brk):S; // 뚫기 미리보기 상태
const startTurn=()=>{deadline=Date.now()+TURN_MS;};
const screen=()=>document.querySelector('.screen.on').id;
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));closeOv();
  if(id==='home')paintHome();if(id==='lobby')paintLobby();if(id==='game')render();document.querySelector('main').scrollTo(0,0);}
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),2200);}

// ---------- 판 그리기 ----------
const STROKE=['#000','#9b958a','#0d2457'],DOTC=['#fff','#222','#fff'];
function tokenSvg(t,r,c,o={},P='g'){const cx=X(c)+CS/2,cy=Y(r)+CS/2,fill=`url(#${P}${STONE[t.o]})`,str=STROKE[t.o];
  const shape=(p,extra)=>t.k==='sq'?`<rect x="${cx-p}" y="${cy-p}" width="${p*2}" height="${p*2}" rx="10" ${extra}/>`:`<circle cx="${cx}" cy="${cy}" r="${p+1}" ${extra}/>`;
  const ring=o.sel?shape(26,'fill="none" stroke="#c4413a" stroke-width="4"'):o.can?shape(25,`fill="none" stroke="${t.o===1?'#fff':'#000'}" stroke-opacity=".5" stroke-width="2" stroke-dasharray="4 4"`):'';
  const body=t.k==='sq'?`<rect x="${cx-20}" y="${cy-20}" width="40" height="40" rx="7" fill="${fill}" stroke="${str}"/>`:`<circle cx="${cx}" cy="${cy}" r="21" fill="${fill}" stroke="${str}"/>`;
  const fx=t.fixed?`<circle cx="${cx}" cy="${cy}" r="3.5" fill="${DOTC[t.o]}" opacity=".7"/>`:'';
  return`<g opacity="${o.ghost?.3:1}" filter="${o.ghost?'':`url(#${P}sh)`}" pointer-events="none">${ring}${body}${fx}</g>`;}
const edge=(r,c,d,pad=3)=>d==='N'?[X(c)+pad,Y(r),X(c+1)-pad,Y(r)]:d==='S'?[X(c)+pad,Y(r+1),X(c+1)-pad,Y(r+1)]:d==='W'?[X(c),Y(r)+pad,X(c),Y(r+1)-pad]:[X(c+1),Y(r)+pad,X(c+1),Y(r+1)-pad];
const edgeBox=(r,c,d)=>{const x=X(c),y=Y(r);return d==='N'?[x+6,y-10,48,20]:d==='S'?[x+6,y+CS-10,48,20]:d==='W'?[x-10,y+6,20,48]:[x+CS-10,y+6,20,48];};
const TINT=[['#000',.16],['#fff',.32],['#2b5fd9',.26]];
function boardSvg(s,o={}){const P=o.idp||'g';
  let g=`<defs><radialGradient id="${P}b" cx=".35" cy=".3"><stop offset="0" stop-color="#6b6b6b"/><stop offset=".6" stop-color="#151515"/></radialGradient>
  <radialGradient id="${P}w" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".75" stop-color="#dcd7cd"/></radialGradient>
  <radialGradient id="${P}u" cx=".35" cy=".3"><stop offset="0" stop-color="#8fb4ff"/><stop offset=".65" stop-color="#2148a8"/></radialGradient>
  <filter id="${P}sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="1.6" flood-opacity=".35"/></filter></defs>`;
  for(const r of regions(s))if(r.own.length===1){const[f,op]=TINT[r.own[0]];for(const[a,b]of r.cells)g+=`<rect x="${X(b)}" y="${Y(a)}" width="${CS}" height="${CS}" fill="${f}" opacity="${op}"/>`;}
  for(let i=0;i<=N;i++)g+=`<line x1="${X(0)}" y1="${Y(i)}" x2="${X(N)}" y2="${Y(i)}" stroke="#7d5a2c" stroke-width="${i%N?1:2}" opacity=".7"/><line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(N)}" stroke="#7d5a2c" stroke-width="${i%N?1:2}" opacity=".7"/>`;
  if(o.interactive)for(let r=0;r<N;r++)for(let c=0;c<N;c++)g+=`<rect x="${X(c)}" y="${Y(r)}" width="${CS}" height="${CS}" fill="transparent" data-r="${r}" data-c="${c}"/>`;
  const selT=o.sel&&s.tk.find(t=>t.id===o.sel);
  for(const[r,c]of o.reach||[])if(!(r===selT.r&&c===selT.c))g+=`<circle cx="${X(c)+CS/2}" cy="${Y(r)+CS/2}" r="9" fill="#c4413a" opacity=".8" pointer-events="none"/>`;
  const wl=(e,col)=>`<line x1="${e[0]}" y1="${e[1]}" x2="${e[2]}" y2="${e[3]}" stroke="${col}" stroke-width="8" stroke-linecap="round" pointer-events="none"/>`;
  const L=s.last,isLast=(r,c,d)=>L&&((L.r===r&&L.c===c&&L.d===d)||(d==='S'&&L.d==='N'&&L.r===r+1&&L.c===c)||(d==='E'&&L.d==='W'&&L.r===r&&L.c===c+1));
  for(let r=0;r<N-1;r++)for(let c=0;c<N;c++)if(s.h[r][c])g+=wl(edge(r,c,'S'),isLast(r,c,'S')?'#c4413a':'#3a2414');
  for(let r=0;r<N;r++)for(let c=0;c<N-1;c++)if(s.v[r][c])g+=wl(edge(r,c,'E'),isLast(r,c,'E')?'#c4413a':'#3a2414');
  // 뚫린 벽 자국 (마지막 뚫기 / 지금 미리보기)
  for(const B of[s.lastBrk,o.brkPreview].filter(Boolean)){const e=edge(B.r,B.c,B.d,6);g+=`<line x1="${e[0]}" y1="${e[1]}" x2="${e[2]}" y2="${e[3]}" stroke="#d9b45b" stroke-width="5" stroke-dasharray="5 6" stroke-linecap="round" pointer-events="none"/>`;}
  for(const t of s.tk){
    if(selT&&t.id===selT.id&&o.dest){g+=tokenSvg(t,t.r,t.c,{ghost:1},P)+tokenSvg(t,o.dest[0],o.dest[1],{sel:1},P);}
    else g+=tokenSvg(t,t.r,t.c,{sel:selT&&t.id===selT.id,can:!selT&&(o.sels||[]).includes(t)},P);}
  for(const d of o.walls||[]){const R=edgeBox(o.dest[0],o.dest[1],d);
    g+=`<rect x="${R[0]}" y="${R[1]}" width="${R[2]}" height="${R[3]}" rx="6" fill="#c4413a" opacity=".6" stroke="#fff" stroke-width="2" data-wall="${d}" style="cursor:pointer"/>`;}
  for(const d of o.brks||[]){const R=edgeBox(selT.r,selT.c,d);
    g+=`<rect x="${R[0]}" y="${R[1]}" width="${R[2]}" height="${R[3]}" rx="6" fill="#d9b45b" opacity=".75" stroke="#1a1408" stroke-width="2" stroke-dasharray="4 3" data-brk="${d}" style="cursor:pointer"/>`;}
  return g;}

// ---------- 홈 ----------
function paintHome(){
  $('colorOpts').className='opts '+(CFG.np===3?'three':'two');
  $('colorOpts').innerHTML=(CFG.np===3?['흑 · 첫째','백 · 둘째','청 · 셋째']:['흑 · 먼저','백 · 나중']).map((l,i)=>`<button class="opt" data-v="${i}">${l}</button>`).join('');
  for(const[id,key]of[['modeOpts','mode'],['npOpts','np'],['colorOpts','color'],['lvOpts','lv'],['timerOpts','timer']])
    $(id).querySelectorAll('.opt').forEach(b=>b.classList.toggle('sel',String(CFG[key])===b.dataset.v));
  $('modeOpts').querySelector('[data-v=ai] small').textContent=CFG.np===3?'컴퓨터 2명과 대결 · 난이도 선택':'컴퓨터와 1:1 · 난이도 선택';
  $('modeOpts').querySelector('[data-v=match] small').textContent=CFG.np===3?'3명이 모이면 시작 · 순서 랜덤':'대기 중인 상대와 바로 연결 · 흑백 랜덤';
  $('modeOpts').querySelector('[data-v=friend] small').textContent=CFG.np===3?'방 코드로 친구 2명 초대 · 만든 사람이 흑':'방 코드로 친구 초대 · 만든 사람이 흑';
  $('aiSecs').hidden=CFG.mode!=='ai';$('joinSec').hidden=CFG.mode!=='friend';
  $('startBtn').textContent={ai:'시작하기',match:'상대 찾기',friend:'방 만들기'}[CFG.mode];
  $('homeErr').hidden=!on.err||on.kind!=='code';$('homeErr').textContent=on.err;}
function demoBoard(){let s=newGame(2);for(const[r,c]of[[3,2],[2,4],[4,3],[0,0]])s=place(s,s.left.find(x=>x.o===s.turn).k,r,c);
  const moves=[['p4',3,2,'E'],['f2',1,5,'W'],['f0',1,1,'S'],['p5',2,4,'N'],['p7',0,0,'E'],['f3',5,1,'E'],['f1',5,5,'N'],['p6',4,3,'S']];
  for(const[id,r,c,d]of moves){try{s=apply(s,id,r,c,d);}catch(e){}}
  $('demo').innerHTML=`<svg viewBox="0 0 440 440" aria-hidden="true">${boardSvg(s,{idp:'d'})}</svg>`;}

// ---------- 게임 화면 ----------
function render(){if(screen()!=='game')return;
  const sc=score(S),act=canAct(),sels=act?selectable(S):[],m=me(),v=V();
  const brks=act&&ui.sel&&!ui.brk&&!ui.dest?breakable(S,ui.sel):[];
  $('svg').innerHTML=boardSvg(v,{interactive:1,sels,sel:ui.sel,dest:ui.dest,
    reach:ui.sel&&!ui.dest&&!ui.brkMode?reach(v,ui.sel):[],walls:ui.dest?wallOpts(v,ui.dest[0],ui.dest[1]):[],
    brks:ui.brkMode?brks:[],brkPreview:ui.brk?{...S.tk.find(t=>t.id===ui.sel),d:ui.brk}:null});
  const who=p=>p===m?'나':S.np===3?'':G.kind==='ai'?'컴퓨터':'상대';
  $('status').innerHTML=[...Array(S.np).keys()].map(p=>`<span class="pill ${S.phase!=='over'&&S.turn===p?'on':''}">${st(p)}${PNAME[p]} <b>${sc.tot[p]}</b>${who(p)?`<small>${who(p)}</small>`:''}${S.np===3&&S.brk[p]?'<i class="bk" title="벽 뚫기 남음"></i>':''}</span>`).join('')+
    (S.np===3?'':G.kind==='ai'?`<span class="pill">${LVNAME[G.lv]}</span>`:on.code?`<span class="pill">방 ${esc(on.code.toUpperCase())}</span>`:'');
  let turn,sub;
  if(S.phase==='over'){turn='게임 종료';sub=[...Array(S.np).keys()].map(p=>`${PNAME[p]} ${sc.tot[p]}칸`).join(' · ');}
  else if(G.kind==='online'&&on.st==='lost'){turn=S.np===3?'참가자가 나갔어요':'상대가 나갔어요';sub='';}
  else if(!act){turn=`${G.kind==='ai'?'컴퓨터':'상대'} 차례 · ${PNAME[S.turn]}`;sub=`<i></i>${G.kind==='ai'?'생각하는 중':'기다리는 중'}`;}
  else{turn=`내 차례 · ${PNAME[S.turn]}`;
    if(S.phase==='setup'){const ks=S.left.filter(x=>x.o===S.turn);if(!ui.kind||!ks.some(x=>x.k===ui.kind))ui.kind=ks[0].k;sub=`${KNAME[ui.kind]}을 놓을 빈 칸을 누르세요`;}
    else sub=!ui.sel?'움직일 말을 고르세요':ui.brkMode?'뚫을 벽을 고르세요 (금색 표시)':!ui.dest?(ui.brk?'벽을 뚫었어요 · 도착 칸을 고르세요':'도착 칸을 고르세요 · 말을 다시 누르면 제자리'):'벽을 세울 변을 고르세요';}
  $('turn').textContent=turn;$('sub').innerHTML=sub;
  const kinds=act&&S.phase==='setup'?[...new Set(S.left.filter(x=>x.o===S.turn).map(x=>x.k))]:[];
  let pick='';
  if(kinds.length>1)pick=kinds.map(k=>`<button data-kind="${k}" class="${ui.kind===k?'on':''}">${KNAME[k]}</button>`).join('');
  else if(ui.dest)pick=wallOpts(v,ui.dest[0],ui.dest[1]).map(d=>`<button class="wall" data-wall="${d}">${DNAME[d]} 벽</button>`).join('');
  else if(ui.brkMode)pick=brks.map(d=>`<button class="brk" data-brk="${d}">${DNAME[d]} 벽 뚫기</button>`).join('')+'<button data-act="brkOff">뚫기 취소</button>';
  else if(ui.brk)pick='<button data-act="brkUndo">뚫기 되돌리기</button>';
  else if(brks.length)pick='<button class="brk" data-act="brkOn">벽 뚫기 · 1회</button>';
  $('pick').innerHTML=pick;
  $('tools').innerHTML=(G.kind==='ai'?`<button id="undoBtn" ${!hist.length||aiBusy?'disabled':''}>무르기</button>`:'')+
    `<button id="cancelBtn" ${ui.sel?'':'disabled'}>선택 취소</button>`+(G.kind==='ai'?`<button id="newBtn">새 게임</button>`:`<button id="leaveBtn">나가기</button>`);
  if(S.phase==='over'&&!hideResult)showResult();
  else if(G.kind==='online'&&on.st==='lost'&&!hideResult)showLost();
  tick();}

function showResult(){const sc=score(S),m=me(),np=S.np;
  const myRank=sc.rank[m],tied=sc.rank.filter(r=>r===myRank).length>1;
  const t=np===2?(sc.w===null?'무승부':sc.w===m?'승리!':'패배'):myRank===1?(tied?'공동 1위':'승리!'):`${myRank}위`;
  const order=[...Array(np).keys()].sort((a,b)=>sc.rank[a]-sc.rank[b]);
  const big=np===2?`<div class="big">${st(0)}${sc.tot[0]} : ${sc.tot[1]}${st(1)}</div>`:
    `<div class="ranks">${order.map(p=>`<div class="${p===m?'me':''}"><span>${sc.rank[p]}위</span>${st(p)}<b>${PNAME[p]}</b><small>${p===m?'나':G.kind==='ai'?'컴퓨터':''}</small><em>${sc.tot[p]}칸</em></div>`).join('')}</div>`;
  const tieNote=sc.w===null?`동점이면 가장 큰 구역 비교 · ${[...Array(np).keys()].map(p=>`${PNAME[p]} ${sc.big[p]}`).join(' : ')}`:G.kind==='ai'?`컴퓨터(${LVNAME[G.lv]})와의 대결`:'';
  openOv(`<h2 style="text-align:center">${t}</h2>${big}<p style="text-align:center">${tieNote}</p>
    ${G.kind==='online'&&on.st!=='connected'?'':`<button class="cta" data-act="again">${G.kind==='ai'?'다시 하기':'재대결'}</button>`}
    ${G.kind==='online'&&on.kind==='match'?'<button class="ghost" data-act="rematchNew">새 상대 찾기</button>':''}
    <button class="ghost" data-act="look">판 보기</button><button class="ghost" data-act="home">처음으로</button>`);}
function showLost(){openOv(`<h2>${S.np===3?'참가자가 나갔어요':'상대가 나갔어요'}</h2><p>연결이 끊겼어요. 이 판은 여기서 끝나요.</p>
  ${on.kind==='match'?'<button class="cta" data-act="rematchNew">새 상대 찾기</button>':''}<button class="ghost" data-act="look">판 보기</button><button class="ghost" data-act="home">처음으로</button>`);}
function showHelp(){openOv(`<h2>규칙</h2><ul>
  <li>내 차례에는 말 하나를 움직이고(제자리 가능), 그 말 칸의 네 변 중 한 곳에 벽을 꼭 세워요. 흑부터 차례로 둬요.</li>
  <li>사각말은 한 방향으로 1~2칸 직진, 원형말은 1칸 이동 후 옆으로 꺾어 1칸 더 갈 수 있어요. 벽과 다른 말은 넘을 수 없어요.</li>
  <li>네 면이 모두 막힌 말은 고를 수 없어요.</li>
  <li>모든 구역에 한 사람의 말만 남으면 끝나요. 내 말이 있는 구역의 칸 수가 많은 쪽이 이겨요. 동점이면 가장 큰 구역을 비교해요.</li>
  <li>한 차례 90초. 넘기면 고른 말(없으면 아무 말) 자리에 벽이 자동으로 세워져요.</li></ul>
  <h3 style="margin:12px 0 4px;font-size:16px">2인</h3><ul><li>각자 사각말 2개, 원형말 2개. 1개씩은 정해진 자리에서 시작하고, 나머지 2개는 흑 → 백 → 백 → 흑 순서로 놓아요.</li></ul>
  <h3 style="margin:12px 0 4px;font-size:16px">3인</h3><ul><li>각자 사각말 1개, 원형말 1개를 흑 → 백 → 청 → 청 → 백 → 흑 순서로 원하는 칸에 놓아요.</li>
  <li><b>벽 뚫기</b> 1인 1회: 이동하기 전에 내 말 칸에 붙은 벽 하나를 없애고, 이어서 평소처럼 이동하고 벽을 세워요. 벽 건너편 칸에 말이 있으면 뚫을 수 없어요.</li>
  <li>움직일 수 있는 말이 없는 사람은 차례를 건너뛰어요.</li></ul>
  <p style="font-size:14px">점수는 이미 확보된(내 말만 있는) 구역 기준이에요. 말 가운데 작은 점은 정해진 자리에서 시작한 말이에요.</p>
  <button class="ghost" data-act="close">닫기</button>`);}
function openOv(h){$('ovCard').innerHTML=h;$('ov').classList.add('on');}
function closeOv(){$('ov').classList.remove('on');}

function tick(){const t=$('timer');
  if(screen()==='lobby'&&on.st==='searching'){const q=$('qSec');if(q)q.textContent=Math.floor((Date.now()-on.since)/1000)+'초';}
  if(screen()!=='game'||S.phase!=='play'||!G.timer||(G.kind==='ai'&&S.turn!==G.me)||(G.kind==='online'&&on.st!=='connected')){t.style.visibility='hidden';return;}
  t.style.visibility='visible';const left=Math.max(0,deadline-Date.now()),sec=Math.ceil(left/1000);
  t.querySelector('i').style.width=(left/TURN_MS*100)+'%';t.querySelector('span').textContent=sec+'초';t.classList.toggle('low',sec<=10);
  if(left<=0&&canAct())autoResolve();}
function autoResolve(){const pick=a=>a[Math.floor(Math.random()*a.length)],sels=selectable(S);if(!sels.length)return;
  // 고른 수가 있으면 살리고, 없으면 아무 말 제자리. 뚫기로만 움직일 수 있는 말은 뚫기를 써요.
  let t=ui.sel&&sels.find(x=>x.id===ui.sel),b=t?ui.brk:null;
  if(!t){const plain=sels.filter(x=>wallOpts(S,x.r,x.c).length);t=plain.length?pick(plain):pick(sels);b=plain.length?null:pick(breakable(S,t.id));}
  const v=b?withBreak(S,t.id,b):S,[r,c]=ui.dest&&ui.sel===t.id?ui.dest:[t.r,t.c];
  push(apply(S,t.id,r,c,pick(wallOpts(v,r,c)),b));toast('시간 초과 · 벽이 자동으로 세워졌어요');}

function push(n,{remote=false}={}){const was=S.phase;hist.push(S);S=n;resetUi();hideResult=false;if(S.phase==='play')startTurn();
  if(G.kind==='online'&&S.phase==='over'&&was!=='over')logM('finished',on.room);
  if(G.kind==='online'&&!remote)send({t:'state',s:S});
  if(S.skipped&&S.skipped.length&&S.phase==='play')toast(`${S.skipped.map(p=>PNAME[p]).join(', ')}은 움직일 말이 없어 차례를 건너뛰어요`);
  render();scheduleAi();}
function scheduleAi(){if(G.kind!=='ai'||S.phase==='over'||S.turn===G.me||aiBusy)return;aiBusy=true;const snap=S;render();
  setTimeout(()=>{aiBusy=false;if(S!==snap||G.kind!=='ai')return;const m=aiChoose(S,G.lv);
    push(S.phase==='setup'?place(S,m.k,m.r,m.c):(m.n||apply(S,m.id,m.r,m.c,m.d,m.b)));},S.np===3?380:450);}
function startAi(){G={kind:'ai',me:CFG.color,lv:CFG.lv,timer:!!+CFG.timer};S=newGame(CFG.np);hist=[];resetUi();hideResult=false;aiBusy=false;startTurn();show('game');scheduleAi();}

// ---------- 입력 ----------
$('svg').addEventListener('click',e=>{const el=e.target;if(!canAct())return;
  if(el.dataset.wall){onWall(el.dataset.wall);return;}
  if(el.dataset.brk){ui.brk=el.dataset.brk;ui.brkMode=false;render();return;}
  if(el.dataset.r===undefined)return;const r=+el.dataset.r,c=+el.dataset.c;
  if(S.phase==='setup'){if(!at(S,r,c))push(place(S,ui.kind,r,c));return;}
  const t=at(S,r,c),sels=selectable(S),v=V();
  const choose=id=>{const t=S.tk.find(x=>x.id===id);ui.sel=id;ui.dest=null;ui.brk=null;ui.brkMode=!wallOpts(S,t.r,t.c).length;}; // 사방이 막힌 말은 바로 뚫기 모드
  if(ui.brkMode){ui.brkMode=false;if(t&&sels.includes(t)&&t.id!==ui.sel)choose(t.id);render();return;}
  if(ui.dest){if(t&&sels.includes(t)&&t.id!==ui.sel)choose(t.id);
    else ui.dest=reach(v,ui.sel).some(p=>p[0]===r&&p[1]===c)?[r,c]:null;render();return;}
  if(ui.sel){if(reach(v,ui.sel).some(p=>p[0]===r&&p[1]===c)&&wallOpts(v,r,c).length){ui.dest=[r,c];render();return;}
    if(t&&sels.includes(t)&&t.id!==ui.sel)choose(t.id);else if(!ui.brk)ui.sel=null;render();return;}
  if(t&&sels.includes(t)){choose(t.id);render();}});
function onWall(d){if(!ui.dest||!canAct())return;push(apply(S,ui.sel,ui.dest[0],ui.dest[1],d,ui.brk));}
function goHome(){if(on.kind){logLeave();closeNet();}show('home');}
function undo(){if(!hist.length||aiBusy)return;S=hist.pop();while(hist.length&&S.turn!==G.me&&S.phase!=='over')S=hist.pop();
  resetUi();hideResult=false;if(S.phase==='play')startTurn();render();scheduleAi();}
function again(){if(G.kind==='ai'){startAi();return;}
  if(on.st!=='connected')return;S=newGame(S.np);hist=[];resetUi();hideResult=false;send({t:'state',s:S,reset:1});closeOv();render();}

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  const opt=b.closest('.opts');
  if(opt&&b.dataset.v!==undefined){const key={modeOpts:'mode',npOpts:'np',colorOpts:'color',lvOpts:'lv',timerOpts:'timer'}[opt.id];
    CFG[key]=['color','timer','np'].includes(key)?+b.dataset.v:b.dataset.v;if(CFG.color>=CFG.np)CFG.color=0;on.err='';saveCfg();paintHome();return;}
  if(b.dataset.kind){ui.kind=b.dataset.kind;render();return;}
  if(b.dataset.wall&&b.closest('#pick')){onWall(b.dataset.wall);return;}
  if(b.dataset.brk&&b.closest('#pick')){ui.brk=b.dataset.brk;ui.brkMode=false;render();return;}
  const act=b.dataset.act;
  if(act==='again')again();else if(act==='look'){hideResult=true;closeOv();}else if(act==='home')goHome();else if(act==='close')closeOv();
  else if(act==='rematchNew'){closeOv();findMatch(on.np||S.np);}else if(act==='cancel'){logLeave();closeNet();show('home');}
  else if(act==='share')shareInvite();
  else if(act==='brkOn'){ui.brkMode=true;render();}else if(act==='brkOff'){ui.brkMode=false;render();}else if(act==='brkUndo'){ui.brk=null;ui.dest=null;render();}
  switch(b.id){
    case'homeBtn':goHome();break;case'helpBtn':showHelp();break;
    case'startBtn':CFG.mode==='ai'?startAi():CFG.mode==='match'?findMatch(CFG.np):host(CFG.np);break;
    case'joinBtn':join($('codeIn').value);break;
    case'undoBtn':undo();break;case'cancelBtn':resetUi();render();break;case'newBtn':startAi();break;
    case'leaveBtn':goHome();break;}});
$('codeIn').addEventListener('keydown',e=>{if(e.key==='Enter')join(e.target.value);});
$('ov').addEventListener('click',e=>{if(e.target.id==='ov'&&(S.phase!=='over'||screen()!=='game'))closeOv();});

// ---------- 온라인 ----------
// 방(채널) 하나에 2~3명. 방장이 좌석(seats: 접속ID→색)을 정해 시작 상태를 보내고, 이후 수는 둔 사람이 전체 상태를 방송해요.
const SB_URL='https://jftjdzrhuxvqbxsnuxky.supabase.co',SB_KEY='sb_publishable_nvYsR8i-ONL2Mhdk9sbF-w_iziMiSvd';
const CID=Math.random().toString(36).slice(2,10);
let sb=null,lobby=null,room=null,helloT=null,matchT=null;
function loadSb(){if(sb)return Promise.resolve(sb);
  if(window.__WALLGO_SB){sb=window.__WALLGO_SB(SB_URL,SB_KEY);return Promise.resolve(sb);}
  return new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js';
    sc.onload=()=>{try{sb=window.supabase.createClient(SB_URL,SB_KEY);ok(sb);}catch(e){no(e);}};sc.onerror=()=>no(new Error('load'));document.head.appendChild(sc);});}
const send=m=>{try{room&&room.send({type:'broadcast',event:'m',payload:{...m,from:CID}});}catch(e){}};
const seated=id=>Object.prototype.hasOwnProperty.call(on.seats,id);
// 빠른 매칭 기록(wallgo_matches): 대기·매칭·종료·이탈을 한 줄씩 남겨요. 실패해도 게임에는 영향 없어요
function logM(event,room,wait){if(on.kind!=='match')return;
  try{fetch(SB_URL+'/rest/v1/wallgo_matches',{method:'POST',keepalive:true,headers:{apikey:SB_KEY,'Content-Type':'application/json',Prefer:'return=minimal'},
    body:JSON.stringify({game:on.np===3?'wallgo3':'wallgo',event,room:room||null,wait_secs:wait==null?null:Math.min(3600,Math.max(0,Math.round(wait)))})}).catch(()=>{});}catch(e){}}
const waited=()=>on.q0?(Date.now()-on.q0)/1000:null;
function logLeave(){const w=['searching','joining','gathering'].includes(on.st);
  if(w||(on.st==='connected'&&S.phase!=='over'))logM('left',on.room,w?waited():null);}
function netChanged(){
  if(on.st==='connected')leaveLobby();
  if(on.st==='connected'&&screen()!=='game'){G={kind:'online',timer:true};startTurn();show('game');return;}
  if(screen()==='lobby')paintLobby();else if(screen()==='game')render();else paintHome();}
function fail(msg){const k=on.kind;closeNet();on.kind=k;on.st='error';on.err=msg;netChanged();}
function lost(){if(on.st==='connected'){on.st='lost';hideResult=false;netChanged();}}
function hostStart(){S=newGame(on.np);hist=[];resetUi();hideResult=false;on.st='connected';clearTimeout(matchT);logM('matched',on.room,waited());
  send({t:'state',s:S,seats:on.seats,full:1});netChanged();}
function onMsg(m){
  if(m.to&&m.to!==CID)return;
  if(m.t==='hello'&&on.role==='host'){
    if(on.st==='connected'){if(seated(m.from))send({t:'state',s:S,seats:on.seats,full:1,to:m.from});return;}
    if(on.kind==='code'){if(!seated(m.from)){const n=Object.keys(on.seats).length;if(n>=on.np)return;on.seats[m.from]=n;}}
    else if(!on.members.includes(m.from))return;
    on.hello[m.from]=1;
    const need=on.kind==='code'?on.np-1:on.members.length-1;
    if(Object.keys(on.hello).length>=need)hostStart();
    else{send({t:'wait',n:Object.keys(on.hello).length+1,np:on.np});paintLobby();}
    return;}
  if(m.t==='wait'&&on.role==='guest'&&on.st!=='connected'){on.st='gathering';on.wait=m.n;on.np=m.np;paintLobby();return;}
  if(m.t==='bye'){if(seated(m.from)&&m.from!==CID)lost();return;}
  if(m.t==='state'){
    if(m.seats){if(on.role==='guest'){if(!Object.prototype.hasOwnProperty.call(m.seats,CID)){if(on.st!=='connected')fail('방이 이미 찼어요');return;}
        on.seats=m.seats;on.color=m.seats[CID];on.np=m.s.np;if(on.st!=='connected'){on.st='connected';clearInterval(helloT);clearTimeout(matchT);logM('matched',on.room,waited());}}}
    else if(!seated(m.from)||on.st!=='connected')return;
    if(m.full||m.reset){hist=[];S=m.s;resetUi();hideResult=false;closeOv();if(S.phase==='play')startTurn();netChanged();return;}
    push(m.s,{remote:true});}}
function joinRoom(name){
  room=sb.channel('wallgo:'+name,{config:{broadcast:{self:false},presence:{key:CID,enabled:true}}});
  room.on('broadcast',{event:'m'},({payload})=>onMsg(payload));
  room.on('presence',{event:'leave'},({key})=>{if(key!==CID&&seated(key))lost();});
  room.subscribe(s=>{
    if(s==='SUBSCRIBED'){room.track({t:Date.now()});
      if(on.role==='host'&&on.st==='opening'){on.st='waiting';netChanged();}
      if(on.role==='guest'){let n=0;helloT=setInterval(()=>{if(on.st==='connected'){clearInterval(helloT);return;}
        if(on.st!=='gathering'&&++n>8){clearInterval(helloT);if(on.kind==='code')fail('방을 찾을 수 없거나 이미 찼어요');return;}send({t:'hello'});},1000);send({t:'hello'});}}
    else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT')fail('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요');});}
function leaveRoom(){clearInterval(helloT);clearTimeout(matchT);
  if(room){try{if(on.st==='connected'||on.st==='waiting'||on.st==='gathering')send({t:'bye'});room.untrack();sb.removeChannel(room);}catch(e){}room=null;}}
function closeNet(){leaveRoom();leaveLobby();on=freshOn();}
const makeCode=()=>Array.from({length:5},()=>'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random()*31)]).join('');
async function begin(kind,role,extra){closeNet();Object.assign(on,{kind,role,...extra});show('lobby');
  try{await loadSb();return true;}catch(e){fail('온라인 기능을 불러오지 못했어요. 인터넷 연결을 확인해 주세요');return false;}}
async function host(np){if(!await begin('code','host',{np,color:0,code:makeCode(),st:'opening',seats:{[CID]:0}}))return;joinRoom('c-'+on.code);}
async function join(code){code=(code||'').trim().toLowerCase();
  if(!/^[a-z0-9]{5}$/.test(code)){on.kind='code';on.err='코드 5자리를 입력하세요';paintHome();return;}
  if(!await begin('code','guest',{code,st:'joining'}))return;joinRoom('c-'+code);}
// 빠른 매칭: 인원별 대기실. 가장 먼저 온 사람이 앞에서부터 np명을 묶어 초대를 보내고, 묶인 사람은 연결될 때까지 '매칭 중'으로 표시돼요
async function findMatch(np,q0){if(!await begin('match',null,{np,st:'searching',since:Date.now(),q0:q0||Date.now()}))return;
  on.t0=Date.now();if(!q0)logM('queued');
  lobby=sb.channel(np===3?'wallgo:lobby3':'wallgo:lobby',{config:{broadcast:{self:false},presence:{key:CID,enabled:true}}});
  lobby.on('presence',{event:'sync'},onLobby);
  lobby.on('broadcast',{event:'match'},({payload:m})=>{if(on.st==='searching'&&m.members.includes(CID))startGroup(m.members);});
  lobby.subscribe(s=>{if(s==='SUBSCRIBED')lobby.track({t:on.t0});else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT')fail('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요');});}
function onLobby(){if(on.st!=='searching'||!lobby)return;const np=on.np;
  const list=Object.entries(lobby.presenceState()).map(([k,v])=>({k,t:Math.min(...v.map(x=>x.t||0)),busy:v.some(x=>x.busy)}))
    .filter(x=>!x.busy).sort((a,b)=>a.t-b.t||(a.k<b.k?-1:1));
  on.wait=list.length;
  if(list.length>=np&&list[0].k===CID){const members=list.slice(0,np).map(x=>x.k);
    try{lobby.send({type:'broadcast',event:'match',payload:{members}});}catch(e){}startGroup(members);return;}
  paintLobby();}
function startGroup(members){const np=on.np;
  on.members=members;on.role=members[0]===CID?'host':'guest';on.st='joining';on.hello={};on.room='m-'+members.join('-');
  try{lobby.track({t:on.t0,busy:1});}catch(e){} // 연결될 때까지 대기실에는 '매칭 중'으로 남아요
  if(on.role==='host'){const colors=[...Array(np).keys()].sort(()=>Math.random()-.5);on.seats={};members.forEach((k,j)=>on.seats[k]=colors[j]);on.color=on.seats[CID];}
  joinRoom('m-'+members.join('-'));
  const q0=on.q0;matchT=setTimeout(()=>{if(on.st!=='connected')findMatch(np,q0);},12000); // 다 모이지 않으면 다시 대기
  paintLobby();}
function leaveLobby(){if(lobby){try{lobby.untrack();sb.removeChannel(lobby);}catch(e){}lobby=null;}}
function paintLobby(){if(screen()!=='lobby')return;
  const cancel='<button class="ghost" data-act="cancel" style="margin-top:16px">취소</button>',np=on.np;
  $('lobbyTitle').textContent=(on.kind==='match'?'빠른 매칭':'친구와 대결')+(np===3?' · 3인':'');
  $('lobbySub').textContent=on.kind==='match'?(np===3?'3명이 모이면 바로 시작해요':'대기 중인 상대와 들어온 순서대로 연결해요'):(np===3?'방 코드로 친구 2명과 대결':'방 코드로 친구와 1:1 대결');
  const joined=on.role==='host'?Object.keys(on.kind==='code'?on.seats:on.hello).length+(on.kind==='code'?0:1):on.wait;
  let h='';
  if(on.st==='error')h=`<p class="err">${esc(on.err)}</p><button class="ghost" data-act="cancel" style="margin-top:16px">돌아가기</button>`;
  else if(on.st==='searching')h=`<p class="wait" style="font-size:18px;margin:20px 0 6px"><i></i>상대를 찾는 중 <b id="qSec">0초</b></p><p class="note">지금 대기 ${Math.max(1,on.wait)}명${np===3?' · 3명이 모이면 시작':''}</p>${cancel}`;
  else if(on.st==='opening')h=`<p class="wait"><i></i>방을 여는 중</p>${cancel}`;
  else if(on.st==='waiting')h=`<div class="roomcode">${[...on.code].map(c=>`<div>${esc(c)}</div>`).join('')}</div>
    <button class="ghost" data-act="share">초대 링크 보내기</button><p class="wait" style="margin-top:14px"><i></i>${np===3?`참가자를 기다리는 중 <b>${joined}/3</b>`:'상대를 기다리는 중'}</p><p class="note">나는 흑이에요. ${np===3?'친구 2명이':'친구가'} 코드를 입력하거나 링크를 열면 시작돼요.</p>${cancel}`;
  else if(on.st==='gathering')h=`<p class="wait" style="font-size:18px;margin:20px 0 6px"><i></i>다른 참가자를 기다리는 중 <b>${on.wait}/${np}</b></p>${cancel}`;
  else if(on.st==='joining')h=`<p class="wait" style="font-size:18px;margin:20px 0 6px"><i></i>${on.kind==='code'?`방 ${esc(on.code.toUpperCase())}에 `:np===3?'참가자들과 ':'상대와 '}연결하는 중</p>${cancel}`;
  $('lobbyBody').innerHTML=h;tick();}
async function shareInvite(){const url=location.origin+location.pathname+'#'+on.code,text=`벽바둑${on.np===3?' 3인':''} 한 판 해요! 방 코드 ${on.code.toUpperCase()}`;
  if(matchMedia('(pointer:coarse)').matches&&navigator.share){try{await navigator.share({text,url});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(`${text}\n${url}`);toast('초대 링크를 복사했어요');}catch(e){toast(url);}}
window.addEventListener('pagehide',()=>{logLeave();if(on.st==='connected')send({t:'bye'});});
function hashJoin(){const x=location.hash.slice(1).toLowerCase();if(/^[a-z0-9]{5}$/.test(x)&&on.code!==x){try{history.replaceState(null,'',location.pathname);}catch(e){}CFG.mode='friend';join(x);}}
window.addEventListener('hashchange',hashJoin);

// ---------- 시작 ----------
setInterval(tick,250);
demoBoard();paintHome();hashJoin();

if('serviceWorker' in navigator&&/github\.io$|^localhost$/.test(location.hostname)){
  const had=!!navigator.serviceWorker.controller;let done=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!done&&screen()==='home'){done=true;location.reload();}});
  navigator.serviceWorker.register('./sw.js').then(r=>{r.update?.();}).catch(()=>{});}
})();
