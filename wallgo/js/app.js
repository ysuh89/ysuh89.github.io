// 벽바둑 화면 · 입력 · 컴퓨터 · 온라인(Supabase Realtime)
(()=>{
const W=window.WG,{N,D,at,reach,wallOpts,selectable,regions,score,place,apply,aiChoose,newGame}=W;
const CS=60,PAD=10,TURN_MS=90000;
const DNAME={N:'위',E:'오른쪽',S:'아래',W:'왼쪽'},KNAME={sq:'사각말',ci:'원형말'},PNAME=['흑','백'],LVNAME={easy:'쉬움',normal:'보통',hard:'어려움'};
const $=id=>document.getElementById(id);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const X=c=>PAD+c*CS,Y=r=>PAD+r*CS;
const st=p=>`<i class="st ${p===0?'b':'w'}"></i>`;

// ---------- 설정 ----------
const CFG={mode:'ai',color:0,lv:'normal',timer:1};
try{Object.assign(CFG,JSON.parse(localStorage.getItem('wallgo-cfg')||'{}'));}catch(e){}
const saveCfg=()=>{try{localStorage.setItem('wallgo-cfg',JSON.stringify(CFG));}catch(e){}};

// ---------- 상태 ----------
let S=newGame(),hist=[],ui={sel:null,dest:null,kind:null},deadline=0,hideResult=false,aiBusy=false;
let G={kind:'ai',aiColor:1,lv:'normal',timer:true};
let on={kind:null,role:null,color:null,code:'',st:'idle',err:'',wait:0,since:0};
const me=()=>G.kind==='ai'?1-G.aiColor:on.color;
const canAct=()=>S.phase!=='over'&&S.turn===me()&&(G.kind!=='online'||on.st==='connected');
const resetUi=()=>{ui={sel:null,dest:null,kind:null};};
const startTurn=()=>{deadline=Date.now()+TURN_MS;};
const screen=()=>document.querySelector('.screen.on').id;
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));closeOv();
  if(id==='home')paintHome();if(id==='lobby')paintLobby();if(id==='game')render();document.querySelector('main').scrollTo(0,0);}
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),1800);}

// ---------- 판 그리기 ----------
function tokenSvg(t,r,c,o={},P='g'){const cx=X(c)+CS/2,cy=Y(r)+CS/2,fill=`url(#${P}${t.o===0?'b':'w'})`,str=t.o===0?'#000':'#9b958a';
  const shape=(p,extra)=>t.k==='sq'?`<rect x="${cx-p}" y="${cy-p}" width="${p*2}" height="${p*2}" rx="10" ${extra}/>`:`<circle cx="${cx}" cy="${cy}" r="${p+1}" ${extra}/>`;
  const ring=o.sel?shape(26,'fill="none" stroke="#c4413a" stroke-width="4"'):o.can?shape(25,`fill="none" stroke="${t.o===0?'#000':'#fff'}" stroke-opacity=".5" stroke-width="2" stroke-dasharray="4 4"`):'';
  const body=t.k==='sq'?`<rect x="${cx-20}" y="${cy-20}" width="40" height="40" rx="7" fill="${fill}" stroke="${str}"/>`:`<circle cx="${cx}" cy="${cy}" r="21" fill="${fill}" stroke="${str}"/>`;
  const fx=t.fixed?`<circle cx="${cx}" cy="${cy}" r="3.5" fill="${t.o===0?'#fff':'#222'}" opacity=".7"/>`:'';
  return`<g opacity="${o.ghost?.3:1}" filter="${o.ghost?'':`url(#${P}sh)`}" pointer-events="none">${ring}${body}${fx}</g>`;}
function boardSvg(s,o={}){const P=o.idp||'g';
  let g=`<defs><radialGradient id="${P}b" cx=".35" cy=".3"><stop offset="0" stop-color="#6b6b6b"/><stop offset=".6" stop-color="#151515"/></radialGradient>
  <radialGradient id="${P}w" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".75" stop-color="#dcd7cd"/></radialGradient>
  <filter id="${P}sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="1.6" flood-opacity=".35"/></filter></defs>`;
  for(const r of regions(s))if(r.own.length===1)for(const[a,b]of r.cells)g+=`<rect x="${X(b)}" y="${Y(a)}" width="${CS}" height="${CS}" fill="${r.own[0]===0?'#000':'#fff'}" opacity="${r.own[0]===0?.16:.32}"/>`;
  for(let i=0;i<=N;i++)g+=`<line x1="${X(0)}" y1="${Y(i)}" x2="${X(N)}" y2="${Y(i)}" stroke="#7d5a2c" stroke-width="${i%N?1:2}" opacity=".7"/><line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(N)}" stroke="#7d5a2c" stroke-width="${i%N?1:2}" opacity=".7"/>`;
  if(o.interactive)for(let r=0;r<N;r++)for(let c=0;c<N;c++)g+=`<rect x="${X(c)}" y="${Y(r)}" width="${CS}" height="${CS}" fill="transparent" data-r="${r}" data-c="${c}"/>`;
  const selT=o.sel&&s.tk.find(t=>t.id===o.sel);
  for(const[r,c]of o.reach||[])if(!(r===selT.r&&c===selT.c))g+=`<circle cx="${X(c)+CS/2}" cy="${Y(r)+CS/2}" r="9" fill="#c4413a" opacity=".8" pointer-events="none"/>`;
  const wl=(x1,y1,x2,y2,last)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${last?'#c4413a':'#3a2414'}" stroke-width="8" stroke-linecap="round" pointer-events="none"/>`;
  const L=s.last,isLast=(t,r,c)=>L&&((t==='h'&&((L.d==='S'&&L.r===r&&L.c===c)||(L.d==='N'&&L.r-1===r&&L.c===c)))||(t==='v'&&((L.d==='E'&&L.r===r&&L.c===c)||(L.d==='W'&&L.r===r&&L.c-1===c))));
  for(let r=0;r<N-1;r++)for(let c=0;c<N;c++)if(s.h[r][c])g+=wl(X(c)+3,Y(r+1),X(c+1)-3,Y(r+1),isLast('h',r,c));
  for(let r=0;r<N;r++)for(let c=0;c<N-1;c++)if(s.v[r][c])g+=wl(X(c+1),Y(r)+3,X(c+1),Y(r+1)-3,isLast('v',r,c));
  for(const t of s.tk){
    if(selT&&t.id===selT.id&&o.dest){g+=tokenSvg(t,t.r,t.c,{ghost:1},P)+tokenSvg(t,o.dest[0],o.dest[1],{sel:1},P);}
    else g+=tokenSvg(t,t.r,t.c,{sel:selT&&t.id===selT.id,can:!selT&&(o.sels||[]).includes(t)},P);}
  for(const d of o.walls||[]){const[r,c]=o.dest,x=X(c),y=Y(r);const R=d==='N'?[x+6,y-10,48,20]:d==='S'?[x+6,y+CS-10,48,20]:d==='W'?[x-10,y+6,20,48]:[x+CS-10,y+6,20,48];
    g+=`<rect x="${R[0]}" y="${R[1]}" width="${R[2]}" height="${R[3]}" rx="6" fill="#c4413a" opacity=".6" stroke="#fff" stroke-width="2" data-wall="${d}" style="cursor:pointer"/>`;}
  return g;}

// ---------- 홈 ----------
function paintHome(){
  for(const[id,key]of[['modeOpts','mode'],['colorOpts','color'],['lvOpts','lv'],['timerOpts','timer']])
    $(id).querySelectorAll('.opt').forEach(b=>b.classList.toggle('sel',String(CFG[key])===b.dataset.v));
  $('aiSecs').hidden=CFG.mode!=='ai';$('joinSec').hidden=CFG.mode!=='friend';
  $('startBtn').textContent={ai:'시작하기',match:'상대 찾기',friend:'방 만들기'}[CFG.mode];
  $('homeErr').hidden=!on.err||on.kind!=='code';$('homeErr').textContent=on.err;}
function demoBoard(){let s=newGame();for(const[r,c]of[[3,2],[2,4],[4,3],[0,0]])s=place(s,s.left.find(x=>x.o===s.turn).k,r,c);
  const moves=[['p4',3,2,'E'],['f2',1,5,'W'],['f0',1,1,'S'],['p5',2,4,'N'],['p7',0,0,'E'],['f3',5,1,'E'],['f1',5,5,'N'],['p6',4,3,'S']];
  for(const[id,r,c,d]of moves){try{s=apply(s,id,r,c,d);}catch(e){}}
  $('demo').innerHTML=`<svg viewBox="0 0 440 440" aria-hidden="true">${boardSvg(s,{idp:'d'})}</svg>`;}

// ---------- 게임 화면 ----------
function render(){if(screen()!=='game')return;
  const sc=score(S),act=canAct(),sels=act?selectable(S):[],m=me();
  $('svg').innerHTML=boardSvg(S,{interactive:1,sels,sel:ui.sel,dest:ui.dest,reach:ui.sel&&!ui.dest?reach(S,ui.sel):[],walls:ui.dest?wallOpts(S,ui.dest[0],ui.dest[1]):[]});
  const who=p=>p===m?'나':G.kind==='ai'?'컴퓨터':'상대';
  $('status').innerHTML=[0,1].map(p=>`<span class="pill ${S.phase!=='over'&&S.turn===p?'on':''}">${st(p)}${PNAME[p]} <b>${sc.tot[p]}</b><small>${who(p)}</small></span>`).join('')+
    (G.kind==='ai'?`<span class="pill">${LVNAME[G.lv]}</span>`:on.code?`<span class="pill">방 ${esc(on.code.toUpperCase())}</span>`:'');
  let turn,sub;
  if(S.phase==='over'){turn='게임 종료';sub=`흑 ${sc.tot[0]}칸 · 백 ${sc.tot[1]}칸`;}
  else if(G.kind==='online'&&on.st==='lost'){turn='상대가 나갔어요';sub='';}
  else if(!act){turn=G.kind==='ai'?`컴퓨터 차례 · ${PNAME[S.turn]}`:`상대 차례 · ${PNAME[S.turn]}`;sub=`<i></i>${G.kind==='ai'?'생각하는 중':'기다리는 중'}`;}
  else{turn=`내 차례 · ${PNAME[S.turn]}`;
    if(S.phase==='setup'){const ks=S.left.filter(x=>x.o===S.turn);if(!ui.kind||!ks.some(x=>x.k===ui.kind))ui.kind=ks[0].k;sub=`${KNAME[ui.kind]}을 놓을 빈 칸을 누르세요`;}
    else sub=!ui.sel?'움직일 말을 고르세요':!ui.dest?'도착 칸을 고르세요 · 말을 다시 누르면 제자리':'벽을 세울 변을 고르세요';}
  $('turn').textContent=turn;$('sub').innerHTML=sub;
  const kinds=act&&S.phase==='setup'?[...new Set(S.left.filter(x=>x.o===S.turn).map(x=>x.k))]:[];
  $('pick').innerHTML=kinds.length>1?kinds.map(k=>`<button data-kind="${k}" class="${ui.kind===k?'on':''}">${KNAME[k]}</button>`).join('')
    :ui.dest?wallOpts(S,ui.dest[0],ui.dest[1]).map(d=>`<button class="wall" data-wall="${d}">${DNAME[d]} 벽</button>`).join(''):'';
  $('tools').innerHTML=(G.kind==='ai'?`<button id="undoBtn" ${!hist.length||aiBusy?'disabled':''}>무르기</button>`:'')+
    `<button id="cancelBtn" ${ui.sel?'':'disabled'}>선택 취소</button>`+(G.kind==='ai'?`<button id="newBtn">새 게임</button>`:`<button id="leaveBtn">나가기</button>`);
  if(S.phase==='over'&&!hideResult)showResult();
  else if(G.kind==='online'&&on.st==='lost'&&!hideResult)showLost();
  tick();}

function showResult(){const sc=score(S),m=me();
  const t=sc.w===null?'무승부':sc.w===m?'승리!':'패배';
  const detail=sc.tot[0]===sc.tot[1]?`동점 · 가장 큰 구역 ${sc.big[0]} : ${sc.big[1]}`:G.kind==='ai'?`컴퓨터(${LVNAME[G.lv]})와의 대결`:'';
  openOv(`<h2 style="text-align:center">${t}</h2><div class="big">${st(0)}${sc.tot[0]} : ${sc.tot[1]}${st(1)}</div><p style="text-align:center">${detail}</p>
    ${G.kind==='online'&&on.st!=='connected'?'':`<button class="cta" data-act="again">${G.kind==='ai'?'다시 하기':'재대결'}</button>`}
    ${G.kind==='online'&&on.kind==='match'?'<button class="ghost" data-act="rematchNew">새 상대 찾기</button>':''}
    <button class="ghost" data-act="look">판 보기</button><button class="ghost" data-act="home">처음으로</button>`);}
function showLost(){openOv(`<h2>상대가 나갔어요</h2><p>연결이 끊겼어요. 이 판은 여기서 끝나요.</p>
  ${on.kind==='match'?'<button class="cta" data-act="rematchNew">새 상대 찾기</button>':''}<button class="ghost" data-act="look">판 보기</button><button class="ghost" data-act="home">처음으로</button>`);}
function showHelp(){openOv(`<h2>규칙</h2><ul>
  <li>각자 사각말 2개, 원형말 2개. 1개씩은 정해진 자리에서 시작하고, 나머지 2개는 흑 → 백 → 백 → 흑 순서로 원하는 칸에 놓아요.</li>
  <li>흑부터 번갈아 둬요. 내 차례에는 말 하나를 움직이고(제자리 가능), 그 말 칸의 네 변 중 한 곳에 벽을 꼭 세워요.</li>
  <li>사각말은 한 방향으로 1~2칸 직진, 원형말은 1칸 이동 후 옆으로 꺾어 1칸 더 갈 수 있어요. 벽과 다른 말은 넘을 수 없어요.</li>
  <li>네 면이 모두 막힌 말은 고를 수 없어요.</li>
  <li>모든 구역에 한 사람의 말만 남으면 끝나요. 내 말이 있는 구역의 칸 수가 많은 쪽이 이겨요. 동점이면 가장 큰 구역을 비교해요.</li>
  <li>한 차례 90초. 넘기면 고른 말(없으면 아무 말) 자리에 벽이 자동으로 세워져요.</li></ul>
  <p style="font-size:14px">점수는 이미 확보된(내 말만 있는) 구역 기준이에요. 말 가운데 작은 점은 정해진 자리에서 시작한 말이에요.</p>
  <button class="ghost" data-act="close">닫기</button>`);}
function openOv(h){$('ovCard').innerHTML=h;$('ov').classList.add('on');}
function closeOv(){$('ov').classList.remove('on');}

function tick(){const t=$('timer');
  if(screen()==='lobby'&&on.st==='searching'){const q=$('qSec');if(q)q.textContent=Math.floor((Date.now()-on.since)/1000)+'초';}
  if(screen()!=='game'||S.phase!=='play'||!G.timer||(G.kind==='ai'&&S.turn===G.aiColor)||(G.kind==='online'&&on.st!=='connected')){t.style.visibility='hidden';return;}
  t.style.visibility='visible';const left=Math.max(0,deadline-Date.now()),sec=Math.ceil(left/1000);
  t.querySelector('i').style.width=(left/TURN_MS*100)+'%';t.querySelector('span').textContent=sec+'초';t.classList.toggle('low',sec<=10);
  if(left<=0&&canAct())autoResolve();}
function autoResolve(){const pick=a=>a[Math.floor(Math.random()*a.length)],sels=selectable(S);if(!sels.length)return;
  const t=ui.sel&&sels.find(x=>x.id===ui.sel)||pick(sels),[r,c]=ui.dest&&ui.sel===t.id?ui.dest:[t.r,t.c];
  push(apply(S,t.id,r,c,pick(wallOpts(S,r,c))));toast('시간 초과 · 벽이 자동으로 세워졌어요');}

function push(n,{remote=false}={}){hist.push(S);S=n;resetUi();hideResult=false;if(S.phase==='play')startTurn();
  if(G.kind==='online'&&!remote)send({t:'state',s:S});render();scheduleAi();}
function scheduleAi(){if(G.kind!=='ai'||S.phase==='over'||S.turn!==G.aiColor||aiBusy)return;aiBusy=true;const snap=S;render();
  setTimeout(()=>{aiBusy=false;if(S!==snap||G.kind!=='ai')return;const m=aiChoose(S,G.lv);
    push(S.phase==='setup'?place(S,m.k,m.r,m.c):(m.n||apply(S,m.id,m.r,m.c,m.d)));},450);}
function startAi(){G={kind:'ai',aiColor:1-CFG.color,lv:CFG.lv,timer:!!+CFG.timer};S=newGame();hist=[];resetUi();hideResult=false;aiBusy=false;startTurn();show('game');scheduleAi();}

// ---------- 입력 ----------
$('svg').addEventListener('click',e=>{const el=e.target;if(!canAct())return;
  if(el.dataset.wall){onWall(el.dataset.wall);return;}
  if(el.dataset.r===undefined)return;const r=+el.dataset.r,c=+el.dataset.c;
  if(S.phase==='setup'){if(!at(S,r,c))push(place(S,ui.kind,r,c));return;}
  const t=at(S,r,c),sels=selectable(S);
  if(ui.dest){if(t&&sels.includes(t)&&t.id!==ui.sel){ui.sel=t.id;ui.dest=null;}
    else ui.dest=reach(S,ui.sel).some(p=>p[0]===r&&p[1]===c)?[r,c]:null;render();return;}
  if(ui.sel){if(reach(S,ui.sel).some(p=>p[0]===r&&p[1]===c)){ui.dest=[r,c];render();return;}
    ui.sel=t&&sels.includes(t)?t.id:null;render();return;}
  if(t&&sels.includes(t)){ui.sel=t.id;render();}});
function onWall(d){if(!ui.dest||!canAct())return;push(apply(S,ui.sel,ui.dest[0],ui.dest[1],d));}
function goHome(){if(on.kind)closeNet();show('home');}
function undo(){if(!hist.length||aiBusy)return;S=hist.pop();while(hist.length&&S.turn===G.aiColor&&S.phase!=='over')S=hist.pop();
  resetUi();hideResult=false;if(S.phase==='play')startTurn();render();scheduleAi();}
function again(){if(G.kind==='ai'){startAi();return;}
  if(on.st!=='connected')return;S=newGame();hist=[];resetUi();hideResult=false;send({t:'state',s:S,reset:1});closeOv();render();}

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  const opt=b.closest('.opts');
  if(opt&&b.dataset.v!==undefined){const key={modeOpts:'mode',colorOpts:'color',lvOpts:'lv',timerOpts:'timer'}[opt.id];
    CFG[key]=key==='color'||key==='timer'?+b.dataset.v:b.dataset.v;on.err='';saveCfg();paintHome();return;}
  if(b.dataset.kind){ui.kind=b.dataset.kind;render();return;}
  if(b.dataset.wall&&b.closest('#pick')){onWall(b.dataset.wall);return;}
  const act=b.dataset.act;
  if(act==='again')again();else if(act==='look'){hideResult=true;closeOv();}else if(act==='home')goHome();else if(act==='close')closeOv();
  else if(act==='rematchNew'){closeOv();findMatch();}else if(act==='cancel'){closeNet();show('home');}
  else if(act==='share')shareInvite();
  switch(b.id){
    case'homeBtn':goHome();break;case'helpBtn':showHelp();break;
    case'startBtn':CFG.mode==='ai'?startAi():CFG.mode==='match'?findMatch():host();break;
    case'joinBtn':join($('codeIn').value);break;
    case'undoBtn':undo();break;case'cancelBtn':resetUi();render();break;case'newBtn':startAi();break;
    case'leaveBtn':goHome();break;}});
$('codeIn').addEventListener('keydown',e=>{if(e.key==='Enter')join(e.target.value);});
$('ov').addEventListener('click',e=>{if(e.target.id==='ov'&&(S.phase!=='over'||screen()!=='game'))closeOv();});

// ---------- 온라인 ----------
const SB_URL='https://jftjdzrhuxvqbxsnuxky.supabase.co',SB_KEY='sb_publishable_nvYsR8i-ONL2Mhdk9sbF-w_iziMiSvd';
const CID=Math.random().toString(36).slice(2,10);
let sb=null,lobby=null,room=null,peerId=null,helloT=null,matchT=null;
function loadSb(){if(sb)return Promise.resolve(sb);
  if(window.__WALLGO_SB){sb=window.__WALLGO_SB(SB_URL,SB_KEY);return Promise.resolve(sb);}
  return new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js';
    sc.onload=()=>{try{sb=window.supabase.createClient(SB_URL,SB_KEY);ok(sb);}catch(e){no(e);}};sc.onerror=()=>no(new Error('load'));document.head.appendChild(sc);});}
const send=m=>{try{room&&room.send({type:'broadcast',event:'m',payload:{...m,from:CID,to:peerId}});}catch(e){}};
function netChanged(){
  if(on.st==='connected'&&screen()!=='game'){G={kind:'online',timer:true};startTurn();show('game');return;}
  if(screen()==='lobby')paintLobby();else if(screen()==='game')render();else paintHome();}
function fail(msg){const k=on.kind;closeNet();on.kind=k;on.st='error';on.err=msg;netChanged();}
function onMsg(m){
  if(m.to&&m.to!==CID)return;
  if(m.t==='hello'&&on.role==='host'){if(peerId&&peerId!==m.from)return;
    const first=!peerId;peerId=m.from;on.st='connected';clearTimeout(matchT);
    if(first){S=newGame();hist=[];resetUi();hideResult=false;}
    send({t:'state',s:S,you:1-on.color,full:1});netChanged();return;}
  if(m.t==='bye'){if(m.from===peerId&&on.st==='connected'){on.st='lost';hideResult=false;netChanged();}return;}
  if(m.t==='state'){
    if(on.role==='host'&&m.from!==peerId)return;
    if(on.role==='guest'){if(peerId&&peerId!==m.from)return;peerId=m.from;if(on.st!=='connected'){on.st='connected';clearInterval(helloT);clearTimeout(matchT);}}
    if(m.you!==undefined)on.color=m.you;
    if(m.full||m.reset){hist=[];S=m.s;resetUi();hideResult=false;closeOv();if(S.phase==='play')startTurn();netChanged();return;}
    push(m.s,{remote:true});}}
function joinRoom(name){
  room=sb.channel('wallgo:'+name,{config:{broadcast:{self:false},presence:{key:CID,enabled:true}}});
  room.on('broadcast',{event:'m'},({payload})=>onMsg(payload));
  room.on('presence',{event:'leave'},({key})=>{if(key===peerId&&on.st==='connected'){on.st='lost';hideResult=false;netChanged();}});
  room.subscribe(s=>{
    if(s==='SUBSCRIBED'){room.track({t:Date.now()});
      if(on.role==='host'&&on.st==='opening'){on.st='waiting';netChanged();}
      if(on.role==='guest'){let n=0;helloT=setInterval(()=>{if(on.st==='connected'){clearInterval(helloT);return;}
        if(++n>8){clearInterval(helloT);if(on.kind==='code')fail('방을 찾을 수 없거나 이미 찼어요');return;}send({t:'hello'});},1000);send({t:'hello'});}}
    else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT')fail('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요');});}
function leaveRoom(){clearInterval(helloT);clearTimeout(matchT);
  if(room){try{if(peerId)send({t:'bye'});room.untrack();sb.removeChannel(room);}catch(e){}room=null;}peerId=null;}
function closeNet(){leaveRoom();if(lobby){try{lobby.untrack();sb.removeChannel(lobby);}catch(e){}lobby=null;}
  on={kind:null,role:null,color:null,code:'',st:'idle',err:'',wait:0,since:0};}
const makeCode=()=>Array.from({length:5},()=>'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random()*31)]).join('');
async function begin(kind,role,extra){closeNet();Object.assign(on,{kind,role,...extra});show('lobby');
  try{await loadSb();return true;}catch(e){fail('온라인 기능을 불러오지 못했어요. 인터넷 연결을 확인해 주세요');return false;}}
async function host(){if(!await begin('code','host',{color:0,code:makeCode(),st:'opening'}))return;joinRoom('c-'+on.code);}
async function join(code){code=(code||'').trim().toLowerCase();
  if(!/^[a-z0-9]{5}$/.test(code)){on.kind='code';on.err='코드 5자리를 입력하세요';paintHome();return;}
  if(!await begin('code','guest',{code,st:'joining'}))return;joinRoom('c-'+code);}
async function findMatch(){if(!await begin('match',null,{st:'searching',since:Date.now()}))return;
  lobby=sb.channel('wallgo:lobby',{config:{presence:{key:CID,enabled:true}}});
  lobby.on('presence',{event:'sync'},onLobby);
  lobby.subscribe(s=>{if(s==='SUBSCRIBED')lobby.track({t:Date.now()});else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT')fail('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요');});}
function onLobby(){if(on.st!=='searching'||!lobby)return;
  const list=Object.entries(lobby.presenceState()).map(([k,v])=>({k,t:Math.min(...v.map(x=>x.t||0))})).sort((a,b)=>a.t-b.t||(a.k<b.k?-1:1));
  on.wait=list.length;const i=list.findIndex(x=>x.k===CID),j=i%2?i-1:i+1;
  if(i<0||j>=list.length){paintLobby();return;}
  const a=list[Math.min(i,j)].k,b=list[Math.max(i,j)].k;
  try{lobby.untrack();sb.removeChannel(lobby);}catch(e){}lobby=null;
  on.role=a===CID?'host':'guest';on.st='joining';if(on.role==='host')on.color=Math.random()<.5?0:1;
  joinRoom('m-'+a+'-'+b);
  matchT=setTimeout(()=>{if(on.st!=='connected')findMatch();},10000); // 짝이 안 맞으면 다시 대기
  paintLobby();}
function paintLobby(){if(screen()!=='lobby')return;
  const cancel='<button class="ghost" data-act="cancel" style="margin-top:16px">취소</button>';
  $('lobbyTitle').textContent=on.kind==='match'?'빠른 매칭':'친구와 대결';
  $('lobbySub').textContent=on.kind==='match'?'대기 중인 상대와 들어온 순서대로 연결해요':'방 코드로 친구와 1:1 대결';
  let h='';
  if(on.st==='error')h=`<p class="err">${esc(on.err)}</p><button class="ghost" data-act="cancel" style="margin-top:16px">돌아가기</button>`;
  else if(on.st==='searching')h=`<p class="wait" style="font-size:18px;margin:20px 0 6px"><i></i>상대를 찾는 중 <b id="qSec">0초</b></p><p class="note">지금 대기 ${Math.max(1,on.wait)}명</p>${cancel}`;
  else if(on.st==='opening')h=`<p class="wait"><i></i>방을 여는 중</p>${cancel}`;
  else if(on.st==='waiting')h=`<div class="roomcode">${[...on.code].map(c=>`<div>${esc(c)}</div>`).join('')}</div>
    <button class="ghost" data-act="share">초대 링크 보내기</button><p class="wait" style="margin-top:14px"><i></i>상대를 기다리는 중</p><p class="note">나는 흑이에요. 친구가 코드를 입력하거나 링크를 열면 시작돼요.</p>${cancel}`;
  else if(on.st==='joining')h=`<p class="wait" style="font-size:18px;margin:20px 0 6px"><i></i>${on.kind==='code'?`방 ${esc(on.code.toUpperCase())}에 `:'상대와 '}연결하는 중</p>${cancel}`;
  $('lobbyBody').innerHTML=h;tick();}
async function shareInvite(){const url=location.origin+location.pathname+'#'+on.code,text=`벽바둑 한 판 해요! 방 코드 ${on.code.toUpperCase()}`;
  if(matchMedia('(pointer:coarse)').matches&&navigator.share){try{await navigator.share({text,url});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(`${text}\n${url}`);toast('초대 링크를 복사했어요');}catch(e){toast(url);}}
window.addEventListener('pagehide',()=>{if(peerId)send({t:'bye'});});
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
