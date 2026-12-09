const N=19,ME=1,OP=2;
const DIRS=[[1,0],[0,1],[1,1],[1,-1]];
const DIR8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];
const $=id=>document.getElementById(id);
const idx=(x,y)=>y*N+x,X=i=>i%N,Y=i=>(i/N)|0;
const inb=(x,y)=>x>=0&&y>=0&&x<N&&y<N;
const sum=a=>a.reduce((s,v)=>s+v,0);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let mode='ai',S;
const NET={on:null,state:'idle',opp:null,g:null,P:{},oppC:null,myBids:null,salt:null,seen:false,lost:null,verifying:false,ticket:0,err:''};
const opName=()=>mode==='ai'?'AI':'상대';
const who=p=>p===ME?'당신':opName();

function fresh(chooser,black){
  return {b:new Int8Array(N*N),round:1,chooser,black,bal:{1:10,2:10},phase:'choose',tri:null,anchor:null,bids:[1,1,1],
          hist:[],lo:10,hi:10,last:[],win:[],result:null,flash:'',fresh:[]};
}

/* ---------- 판 규칙 ---------- */
function empty(x,y){return inb(x,y)&&S.b[idx(x,y)]===0}
function anyTriple(){
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(const[dx,dy]of DIRS)
    if(empty(x,y)&&empty(x+dx,y+dy)&&empty(x+2*dx,y+2*dy))return true;
  return false;
}
function ends(a){
  const ax=X(a),ay=Y(a),out=[];
  for(const[dx,dy]of DIR8)if(empty(ax+dx,ay+dy)&&empty(ax+2*dx,ay+2*dy))out.push(idx(ax+2*dx,ay+2*dy));
  return out;
}
function validTri(t){
  if(!Array.isArray(t)||t.length!==3||!t.every(i=>Number.isInteger(i)&&i>=0&&i<N*N&&S.b[i]===0))return false;
  const dx=X(t[1])-X(t[0]),dy=Y(t[1])-Y(t[0]);
  return Math.abs(dx)<=1&&Math.abs(dy)<=1&&(dx||dy)&&X(t[2])-X(t[1])===dx&&Y(t[2])-Y(t[1])===dy;
}
const validBids=(b,bal)=>Array.isArray(b)&&b.length===3&&b.every(v=>Number.isInteger(v)&&v>=1)&&sum(b)<=bal;
function runOf(i,dx,dy){
  const p=S.b[i],out=[i];let x=X(i)+dx,y=Y(i)+dy;
  while(inb(x,y)&&S.b[idx(x,y)]===p){out.push(idx(x,y));x+=dx;y+=dy}
  x=X(i)-dx;y=Y(i)-dy;
  while(inb(x,y)&&S.b[idx(x,y)]===p){out.push(idx(x,y));x-=dx;y-=dy}
  return out;
}
function fiveFor(t,w,p){
  for(let k=0;k<3;k++)if(w[k]===p)for(const[dx,dy]of DIRS){const r=runOf(t[k],dx,dy);if(r.length===5)return r}
  return null;
}

/* 두 사람의 배팅으로 한 라운드를 끝낸다. 게임이 끝나면 true */
function applyRound(mb,ob){
  const t=S.tri,c=S.chooser;
  const w=t.map((_,k)=>mb[k]>ob[k]?ME:ob[k]>mb[k]?OP:(c===ME?OP:ME));
  t.forEach((i,k)=>S.b[i]=w[k]);
  if(mode==='ai')updateBounds(w,ob,c);
  S.hist.push({r:S.round,c,mb,ob,w,bal:S.bal[ME]});
  S.bal[ME]=Math.floor((S.bal[ME]-sum(mb))/2)+10;
  S.bal[OP]=Math.floor((S.bal[OP]-sum(ob))/2)+10;
  S.last=t.slice();S.fresh=t.slice();
  const n=w.filter(v=>v===ME).length;
  S.flash=`${S.round}라운드 결과: 당신 ${n}칸, ${opName()} ${3-n}칸`;
  const hw=fiveFor(t,w,ME),aw=fiveFor(t,w,OP);
  S.tri=null;S.anchor=null;S.bids=[1,1,1];
  if(hw||aw){S.phase='over';S.result=hw&&aw?'draw':hw?'win':'lose';S.win=[...(hw||[]),...(aw||[])];return true}
  S.round++;S.chooser=c===ME?OP:ME;
  if(!anyTriple()){S.phase='over';S.result='draw';return true}
  return false;
}

/* ---------- AI ---------- */
/* 한 칸에 p의 돌이 놓였을 때의 가치: 5칸 창(window) 단위로 세서 띈 모양도 잡는다 */
function cellVal(i,p){
  const x=X(i),y=Y(i),q=p===ME?OP:ME;let s=0;
  for(const[dx,dy]of DIRS){
    let run=1,nx=x+dx,ny=y+dy;
    while(inb(nx,ny)&&S.b[idx(nx,ny)]===p){run++;nx+=dx;ny+=dy}
    nx=x-dx;ny=y-dy;
    while(inb(nx,ny)&&S.b[idx(nx,ny)]===p){run++;nx-=dx;ny-=dy}
    if(run===5){s+=1e6;continue}
    if(run>5)continue;
    for(let o=-4;o<=0;o++){
      let k=0,ok=true;
      for(let j=0;j<5;j++){
        const xx=x+(o+j)*dx,yy=y+(o+j)*dy;
        if(!inb(xx,yy)){ok=false;break}
        const v=o+j===0?p:S.b[idx(xx,yy)];
        if(v===q){ok=false;break}
        if(v===p)k++;
      }
      if(ok)s+=[0,1,12,120,2000,0][k];
    }
  }
  return s+(9-Math.max(Math.abs(x-9),Math.abs(y-9)))*.5;
}
function allTriples(){
  const near=new Uint8Array(N*N);let stones=0;
  for(let i=0;i<N*N;i++)if(S.b[i]){stones++;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const x=X(i)+dx,y=Y(i)+dy;if(inb(x,y))near[idx(x,y)]=1}}
  const ts=[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(const[dx,dy]of DIRS){
    if(!(empty(x,y)&&empty(x+dx,y+dy)&&empty(x+2*dx,y+2*dy)))continue;
    const t=[idx(x,y),idx(x+dx,y+dy),idx(x+2*dx,y+2*dy)];
    if(stones?t.some(i=>near[i]):t.every(i=>Math.abs(X(i)-9)<=3&&Math.abs(Y(i)-9)<=3))ts.push(t);
  }
  return ts;
}
function aiChoose(){
  const canSecure=S.bal[OP]-2>=S.hi-1;
  const vc=new Map(),v=(i,p)=>{const k=i*3+p;if(!vc.has(k))vc.set(k,cellVal(i,p));return vc.get(k)};
  const sc=allTriples().map(t=>{
    let s=sum(t.map(i=>v(i,OP)+.4*v(i,ME)));
    if(t.some(i=>v(i,OP)>=1e5))s+=canSecure?1e7:0;
    if(t.some(i=>v(i,ME)>=1e5)&&!canSecure)s-=5e5;
    return{t,s:s*(.85+Math.random()*.3)};
  });
  sc.sort((a,b)=>b.s-a.s);
  return sc[0].t;
}
/* AI는 공개 정보(누가 칸을 가져갔는지)만으로 상대 잔고 범위를 추정해서 건다 */
function aiBid(){
  const B=S.bal[OP],t=S.tri,tieMine=S.chooser===ME;
  const imp=t.map(i=>Math.max(cellVal(i,OP),cellVal(i,ME)*.9));
  const need=Math.max(1,tieMine?S.hi-2:S.hi-1);
  const bid=[1,1,1];let pool=B-3;
  const order=[0,1,2].sort((a,b)=>imp[b]-imp[a]);
  for(const k of order)if(imp[k]>=1e5&&pool>0){const add=Math.min(pool,need-bid[k]);if(add>0){bid[k]+=add;pool-=add}}
  const f=.35+.6*Math.min(1,Math.max(...imp)/3000)+(Math.random()-.5)*.2;
  const target=Math.round(B*Math.min(1,Math.max(0,f)));
  const extra=Math.min(pool,Math.max(0,target-(B-pool)));
  const w=imp.map(v=>Math.pow(v+1,.6)*(.7+Math.random()*.6)),ws=sum(w);
  let given=0;
  w.forEach((x,k)=>{const a=Math.floor(extra*x/ws);bid[k]+=a;given+=a});
  for(let r=0;given<extra;r++,given++)bid[order[r%3]]++;
  return bid;
}
function updateBounds(w,ob,c){
  let minS=0,maxS=0;
  w.forEach((p,k)=>{
    if(p===ME){minS+=c===OP?ob[k]:ob[k]+1;maxS+=S.hi}
    else{minS+=1;maxS+=Math.max(1,c===ME?ob[k]:ob[k]-1)}
  });
  S.hi=Math.floor(Math.max(0,S.hi-minS)/2)+10;
  S.lo=Math.min(S.hi,Math.floor(Math.max(0,S.lo-Math.min(maxS,S.lo))/2)+10);
}
function aiStart(){mode='ai';S=fresh(Math.random()<.5?ME:OP,ME);aiNext()}
function aiNext(){
  if(S.phase==='over')return render();
  if(S.chooser===OP){
    S.phase='opChoose';render();
    setTimeout(()=>{if(mode!=='ai'||S.phase!=='opChoose')return;S.tri=aiChoose();S.phase='bid';S.fresh=[];render()},800);
  }else{S.phase='choose';render()}
}

/* ---------- 온라인 빠른 대전 (Supabase Realtime) ---------- */
/* 배팅은 해시로 먼저 약속(commit)하고, 둘 다 약속한 뒤에 공개(reveal)한다 */
async function digest(b,s){
  const txt=JSON.stringify([b,s]);
  if(crypto&&crypto.subtle){
    const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(txt));
    return [...new Uint8Array(buf)].map(v=>v.toString(16).padStart(2,'0')).join('');
  }
  let h=2166136261;for(const ch of txt){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return 'f'+h.toString(16);
}
const salt=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(v=>v.toString(16).padStart(2,'0')).join('');
function strHash(s){let h=7;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;return h}
function pushP(){if(NET.on)NET.on.update(NET.P)}
async function getOnline(){
  if(!NET.on){try{const m=await import('./online.js');NET.on=new m.Online()}catch(_){NET.on=null}}
  return NET.on;
}

function onlineEnter(){mode='online';NET.state='idle';NET.err='';S=fresh(ME,ME);S.phase='lobby';render()}
function queue(){
  leaveOnline();
  mode='online';NET.state='queue';NET.err='';
  S=fresh(ME,ME);S.phase='lobby';render();
  const ticket=++NET.ticket;
  const fail=msg=>{if(ticket!==NET.ticket)return;NET.state='idle';NET.err=msg;render()};
  getOnline().then(on=>{
    if(ticket!==NET.ticket)return;
    if(!on)return fail('온라인 서버에 연결할 수 없어요.');
    return on.findMatch().then(({gameId,myColor})=>{
      if(ticket!==NET.ticket||NET.state!=='queue'||mode!=='online')return;
      startOnline(gameId,myColor);
    });
  }).catch(()=>fail('서버 연결에 실패했어요. 잠시 후 다시 시도해 주세요.'));
}
function leaveOnline(){
  NET.ticket++;NET.state='idle';clearTimeout(NET.lost);NET.lost=null;NET.opp=null;
  if(NET.on)NET.on.leave();
}
function startOnline(gameId,myColor){
  NET.state='game';NET.g=gameId;NET.opp=null;NET.seen=false;NET.oppC=null;NET.myBids=null;NET.verifying=false;
  const firstColor=strHash(gameId)%2?1:2;
  S=fresh(myColor===firstColor?ME:OP,myColor===1?ME:OP);
  S.phase=S.chooser===ME?'choose':'opChoose';
  NET.P={g:gameId,r:1,pk:null,c:null,rv:null,pv:null};
  NET.on.joinGame(gameId,st=>{NET.opp=st;gameTick()});
  pushP();render();
  NET.lost=setTimeout(oppGone,15000);
}

function gameTick(){
  if(mode!=='online'||NET.state!=='game')return;
  const op=NET.opp;
  if(!(op&&op.g===NET.g)){
    if(NET.seen&&!NET.lost&&S.phase!=='over')NET.lost=setTimeout(oppGone,8000);
    return;
  }
  NET.seen=true;clearTimeout(NET.lost);NET.lost=null;
  if(S.phase==='opChoose'&&op.pk&&op.pk.r===S.round&&validTri(op.pk.t)){S.tri=op.pk.t.slice();S.phase='bid';S.fresh=[];render()}
  if(S.phase!=='waitOp')return;
  if(!NET.oppC&&op.c&&op.c.r===S.round&&typeof op.c.h==='string')NET.oppC=op.c.h;
  if(NET.oppC&&NET.P.c&&!NET.P.rv){NET.P.rv={r:S.round,b:NET.myBids,s:NET.salt};pushP()}
  const rv=op.rv&&op.rv.r===S.round?op.rv:op.pv&&op.pv.r===S.round?op.pv:null;
  if(!NET.oppC||!rv||NET.verifying)return;
  NET.verifying=true;
  const round=S.round;
  digest(rv.b,rv.s).then(h=>{
    NET.verifying=false;
    if(mode!=='online'||NET.state!=='game'||S.round!==round||S.phase!=='waitOp')return;
    if(h!==NET.oppC||!validBids(rv.b,S.bal[OP])){S.phase='over';S.result='bad';return render()}
    const mb=NET.myBids,ms=NET.salt;
    const over=applyRound(mb,rv.b.slice());
    NET.P={...NET.P,r:S.round,pk:null,c:null,rv:null,pv:{r:round,b:mb,s:ms}};
    NET.oppC=null;NET.myBids=null;
    if(!over)S.phase=S.chooser===ME?'choose':'opChoose';
    pushP();render();gameTick();
  });
}
function oppGone(){
  NET.lost=null;
  if(mode!=='online'||NET.state!=='game'||S.phase==='over')return;
  if(!NET.seen){queue();NET.err='상대가 들어오지 않아서 다시 찾았어요.';return render()}
  S.phase='over';S.result='left';render();
}

/* ---------- 그리기 ---------- */
const stoneId=p=>p===S.black?'gb':'gw';
function boardSVG(){
  let s=`<defs><radialGradient id="gb" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#5a5a60"/><stop offset="1" stop-color="#0b0b0d"/></radialGradient>
  <radialGradient id="gw" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfc9bd"/></radialGradient></defs>
  <g stroke="#3b2a14" stroke-width=".045">`;
  for(let k=1;k<=N;k++)s+=`<line x1="1" y1="${k}" x2="19" y2="${k}"/><line x1="${k}" y1="1" x2="${k}" y2="19"/>`;
  s+='</g><g fill="#3b2a14">';
  for(const a of[4,10,16])for(const b of[4,10,16])s+=`<circle cx="${a}" cy="${b}" r=".13"/>`;
  s+='</g>';
  if(S.tri)S.tri.forEach((i,k)=>{
    s+=`<rect x="${X(i)+.5}" y="${Y(i)+.5}" width="1" height="1" rx=".25" fill="#e5493a33" stroke="#e5493a" stroke-width=".08"/>
    <text x="${X(i)+1}" y="${Y(i)+1.2}" font-size=".6" text-anchor="middle" fill="#7a1a10" font-weight="700">${k+1}</text>`;
  });
  if(S.phase==='choose'&&S.anchor!==null){
    s+=`<circle cx="${X(S.anchor)+1}" cy="${Y(S.anchor)+1}" r=".42" fill="#e5493a99"/>`;
    for(const e of ends(S.anchor))s+=`<circle cx="${X(e)+1}" cy="${Y(e)+1}" r=".22" fill="#7a1a10"/>`;
  }
  for(let i=0;i<N*N;i++)if(S.b[i]){
    const cx=X(i)+1,cy=Y(i)+1,cls=S.fresh.includes(i)?` class="pop" style="transform-origin:${cx}px ${cy}px"`:'';
    s+=`<circle${cls} cx="${cx}" cy="${cy}" r=".46" fill="url(#${stoneId(S.b[i])})" stroke="#0005" stroke-width=".03"/>`;
  }
  for(const i of S.last)if(S.b[i])s+=`<circle cx="${X(i)+1}" cy="${Y(i)+1}" r=".12" fill="#e5493a"/>`;
  for(const i of S.win)s+=`<circle cx="${X(i)+1}" cy="${Y(i)+1}" r=".5" fill="none" stroke="#e5493a" stroke-width=".12"/>`;
  return s;
}
function bidCtrl(){
  const B=S.bal[ME],used=sum(S.bids),left=B-used,tie=S.chooser===ME?esc(opName()):'당신';
  return S.bids.map((v,k)=>`<div class="bidrow"><span class="tag">${k+1}</span>
   <button data-k="${k}" data-d="-1" ${v<=1?'disabled':''} aria-label="${k+1}번 칸 1 줄이기">−</button>
   <span class="val">${v}</span>
   <button data-k="${k}" data-d="1" ${left<1?'disabled':''} aria-label="${k+1}번 칸 1 늘리기">+</button>
   <button data-k="${k}" data-d="5" ${left<1?'disabled':''} aria-label="${k+1}번 칸 5 늘리기">+5</button></div>`).join('')+
   `<p class="note">걸 포인트 ${used} / ${B} · 남김 ${left} → 다음 라운드 ${Math.floor(left/2)+10}점 · 동점이면 ${tie} 차지</p>
   <div class="row" style="margin-top:8px"><button class="primary" id="go">몰래 걸기</button></div>`;
}
function lobbyCtrl(){
  const err=NET.err?`<p class="note" style="color:var(--gold)">${esc(NET.err)}</p>`:'';
  if(NET.state==='queue')return['<span class="dots">상대 찾는 중</span>',err+'<div class="row"><button id="cancelQ">취소</button></div><p class="note">다른 사람이 빠른 대전을 누르면 바로 시작돼요. 첫 선택권과 흑백은 무작위예요.</p>'];
  return['온라인 빠른 대전',err+'<div class="row"><button class="primary" id="queue">빠른 대전 찾기</button></div><p class="note">대기 중인 사람과 자동으로 1:1 대국을 시작해요.</p>'];
}
function render(){
  for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.m===mode);
  $('board').innerHTML=boardSVG();
  $('sRound').textContent=S.round;
  $('sMe').textContent=S.bal[ME];
  $('sOpL').textContent=opName()+' 포인트';
  $('sCh').textContent=S.phase==='over'||S.phase==='lobby'?'-':who(S.chooser);
  $('flash').textContent=S.flash;
  let st='',ctrl='';const on=mode==='online',nm=esc(opName());
  if(S.phase==='lobby')[st,ctrl]=lobbyCtrl();
  else if(S.phase==='choose'){
    if(S.tri){st='이 세 칸으로 할까요?';ctrl='<div class="row"><button class="primary" id="ok">확정</button><button id="cancel">다시 고르기</button></div>'}
    else if(S.anchor!==null){st='끝 칸을 누르세요';ctrl='<p class="note">빨간 점 중 하나를 누르면 세 칸이 정해집니다. 다른 빈칸을 누르면 시작점이 바뀝니다.</p>'}
    else{st='당신이 세 칸을 고를 차례';ctrl='<p class="note">세 칸 줄의 한쪽 끝이 될 빈칸을 누르세요.</p>'}
  }else if(S.phase==='opChoose')st=`<span class="dots">${nm}가 세 칸을 고르는 중</span>`;
  else if(S.phase==='bid'){st=`${S.chooser===ME?'당신':nm}가 고른 세 칸에 걸기`;ctrl=bidCtrl()}
  else if(S.phase==='wait')st=`<span class="dots">${nm}가 거는 중</span>`;
  else if(S.phase==='waitOp')st=`<span class="dots">${nm}의 배팅을 기다리는 중</span>`;
  else if(S.phase==='over'){
    st={win:'승리! 정확히 5목 완성',lose:`패배. ${nm}가 5목 완성`,draw:'무승부',left:'상대가 나갔어요',bad:'상대 배팅을 확인할 수 없어 대국을 멈췄어요'}[S.result];
    ctrl=(S.hist.length?`<p class="note">게임이 끝나서 아래 기록에 ${nm}의 배팅도 공개됩니다.</p>`:'')+
      `<div class="row" style="margin-top:8px"><button class="primary" id="again">${on?'새 상대 찾기':'다시 하기'}</button></div>`;
  }
  if(on&&S.phase!=='lobby'&&S.phase!=='over')ctrl+='<div class="row" style="margin-top:10px"><button id="quit">대국 나가기</button></div>';
  $('status').innerHTML=st;
  $('ctrl').innerHTML=ctrl;
  const over=S.phase==='over',cls=p=>p===S.black?'k':'w';
  $('log').innerHTML=S.hist.slice().reverse().map(h=>`<div><b>R${h.r}</b> · ${h.c===ME?'당신':nm} 선택 · ${h.w.map(p=>`<span class="st ${cls(p)}"></span>`).join('')}
    · 나 ${h.mb.join('·')} <span class="note">(잔고 ${h.bal})</span>${over?` · ${nm} ${h.ob.join('·')}`:''}</div>`).join('')||
    `<div class="note">${S.phase==='lobby'?'상대를 찾으면 여기에 라운드 기록이 쌓여요.':'아직 기록이 없습니다.'}${on?'':' 당신은 흑, AI는 백.'}</div>`;
}

/* ---------- 입력 ---------- */
$('board').addEventListener('click',e=>{
  if(S.phase!=='choose'||S.tri)return;
  const r=$('board').getBoundingClientRect();
  const x=Math.round((e.clientX-r.left)/r.width*20-1),y=Math.round((e.clientY-r.top)/r.height*20-1);
  if(!inb(x,y)||S.b[idx(x,y)])return;
  const i=idx(x,y);
  if(S.anchor!==null&&ends(S.anchor).includes(i))S.tri=[S.anchor,idx((X(S.anchor)+x)/2,(Y(S.anchor)+y)/2),i];
  else S.anchor=S.anchor===i?null:i;
  S.fresh=[];render();
});
$('ctrl').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.k){
    const k=+b.dataset.k,d=+b.dataset.d,left=S.bal[ME]-sum(S.bids);
    S.bids[k]=Math.max(1,S.bids[k]+(d>0?Math.min(d,left):d));
    S.fresh=[];return render();
  }
  const id=b.id;
  if(id==='ok'){
    S.phase='bid';S.fresh=[];
    if(mode==='online'){NET.P.pk={r:S.round,t:S.tri.slice()};pushP()}
    render();
  }else if(id==='cancel'){S.tri=null;S.anchor=null;render()}
  else if(id==='go'){
    if(mode==='ai'){S.phase='wait';render();setTimeout(()=>{if(mode!=='ai')return;applyRound(S.bids.slice(),aiBid());aiNext()},600)}
    else{
      NET.myBids=S.bids.slice();NET.salt=salt();S.phase='waitOp';render();
      const round=S.round;
      digest(NET.myBids,NET.salt).then(h=>{if(S.round!==round||NET.state!=='game')return;NET.P.c={r:round,h};pushP();gameTick()});
    }
  }else if(id==='again')mode==='ai'?aiStart():queue();
  else if(id==='queue')queue();
  else if(id==='cancelQ'){leaveOnline();onlineEnter()}
  else if(id==='quit'){leaveOnline();onlineEnter()}
});
$('tabs').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.dataset.m===mode)return;
  if(mode==='online')leaveOnline();
  b.dataset.m==='ai'?aiStart():onlineEnter();
});

aiStart();

if('serviceWorker' in navigator&&/github\.io$|^localhost$/.test(location.hostname)){
  navigator.serviceWorker.register('./sw.js').then(r=>{r.update?.()}).catch(()=>{});
}
