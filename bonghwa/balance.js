// node balance.js : 탐욕적인 봇이 처음부터 플레이해 성장 속도를 재고, 영웅끼리의 균형을 잰다
const G=require('./engine.js');const T=G.T;Object.assign(T,JSON.parse(process.env.K||'{}'));const NS=+process.env.N||15;
function play(seed,hours,sess){const R=G.rng(seed);let now=0,S=G.newState(0),at={},fails=0,cas={},tries=0,aw={},tw={},NC=!process.env.OLD,stuck=0,look=0,hb=[];
 while(now<hours*3600e3){
  // sess: 접속 20분 / 휴식 100분 반복
  now+=20e3; if(sess&&(now%7200e3)>1200e3){now=Math.ceil(now/7200e3)*7200e3}
  G.settle(S,now);while(G.claim(S));if(!G.quest(S)){while(G.claimGoals(S));G.claimAch(S)}
  if(NC){G.claimDaily(S,now);for(const p in G.PLACES){G.collect(S,p,now);if(!S.exp[p]){const l=Object.keys(S.h).filter(i=>!S.team.includes(i)&&!G.away(S,i)).sort((a,b)=>(G.HEROES[b].c===G.PLACES[p].c)-(G.HEROES[a].c===G.PLACES[p].c));if(l[0]&&G.send(S,p,l[0],sess?1:4,now))G.count(S,now,'send')}}}
  if(G.autoEquip&&now%6e5<2e4){G.mergeAll(S);G.autoEquip(S,S.team.filter(Boolean))}
  if(G.hunt&&S.stage>=G.HUNT_AT&&G.hunt(S,now).left>0){const Q=G.huntGo(S,now),b=G.battle(G.units(S,G.lineup(S,S.team.filter(Boolean))),Q.foes,(R()*1e9)|0,true,true).run();G.huntEnd(S,G.huntBars(b),R);hb.push(G.huntBars(b))}
  if(now>=S.freeAt){S.token++;S.freeAt=now+T.free;G.count(S,now,'free')}
  while(S.token>0){S.token--;G.pull(S,R);G.count(S,now,'pull')}
  for(const id in S.h)while(G.starUp(S,id));
  for(const id of ['dan','hani','seori','muso','yeon'])if(S.h[id])while(S.h[id].star<5&&G.buyDup(S,id))G.starUp(S,id);
  for(const id of S.team)if(id&&S.h[id].star>4)while(G.awaken(S,id))aw[id]??=now/3600e3;
  for(let k=0;k<2;k++){const o=['castle','camp','school','field','lumber','mine'].filter(i=>!G.block(S,i)).sort((a,b)=>(a=='castle'?-9:0)-(b=='castle'?-9:0)||S.b[a]-S.b[b]);if(o[0]){G.build(S,o[0],now);G.count(S,now,'grow')}}
  const st=G.stage(S.stage+1);
  // SMART: 막히면 10분마다 가진 영웅의 모든 조합을 견줘 가장 나은 편성을 쓴다. 아니면 전투력 순
  if(process.env.SMART&&stuck>2){if(now-look>6e5){look=now;const l=Object.keys(S.h).filter(i=>!G.away(S,i)),c=[];(function f(i,a){if(a.length==Math.min(5,l.length)){c.push(G.lineup(S,a));return}for(;i<l.length;i++)f(i+1,[...a,l[i]])})(0,[]);S.team=c.map(t=>[G.odds(G.units(S,t),st.foes,4),t]).sort((a,b)=>b[0]-a[0]).slice(0,8).map(([,t])=>[G.odds(G.units(S,t),st.foes,20),t]).sort((a,b)=>b[0]-a[0])[0][1];while(S.team.length<5)S.team.push(null)}}else G.autoTeam(S);
  for(let g=1;g;){g=0;const l=Object.keys(S.h).sort((a,b)=>S.h[b].lv-S.h[a].lv).slice(0,5).reverse();if(l[0]&&G.levelUp(S,l[0])){g=1;G.count(S,now,'grow')}}
  // 주력이 최고 레벨이면 남는 병서로 나머지를 키우고 탑에 오른다
  if(NC&&S.stage>=G.TOWER_AT){
   const fl=G.floor(S.tower+1),t=G.lineup(S,G.towerTeam(S,fl));if(t.length&&now%60e3<20e3&&G.odds(G.units(S,t),fl.foes,5)>.3){G.count(S,now,'fight');if(G.battle(G.units(S,t),fl.foes,(R()*1e9)|0).run().win){G.winTower(S,fl);tw[S.tower]=now/60e3}}}
  if(G.teamPower(S)>st.power*.7){tries++;G.count(S,now,'fight');const b=G.battle(G.army(S),st.foes,(R()*1e9)|0).run();if(b.win){G.win(S,st);at[S.stage]=now/60e3;stuck=0}else{fails++;stuck++}}
  cas[S.b.castle]??=now/60e3;
 }return{hb,tw,aw,at,S,fails,cas,tries}}
const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const sess of[0,1]){const rs=[...Array(NS)].map((_,i)=>play(i+1,72,sess));
 console.log(sess?'20분 접속/2시간':'계속 접속',[1,3,5,10,15,20,30,40,50,60,70,80].map(s=>s+':'+(Math.round(med(rs.map(r=>r.at[s]??NaN))))+'분').join(' '));
 console.log(' 첫 각성(시간)',med(rs.map(r=>Math.min(...Object.values(r.aw)))).toFixed(1),'각성 합',med(rs.map(r=>Object.values(r.S.h).reduce((a,h)=>a+(h.aw||0),0))),'영입',med(rs.map(r=>r.S.pulls)));console.log(' 72h 단계',med(rs.map(r=>r.S.stage)),'본성',JSON.stringify(Object.fromEntries(Object.entries(rs[0].cas).map(([k,v])=>[k,Math.round(v)]))),'탑',med(rs.map(r=>r.S.tower)),'탑10/20/30층(분)',[10,20,30,40].map(f=>Math.round(med(rs.map(r=>r.tw[f]??NaN)))).join('/'),'토벌 겹',med(rs.map(r=>r.hb.at(-1)||0)).toFixed(1),'장비 등급',med(rs.map(r=>Math.max(0,...Object.values(r.S.h).flatMap(h=>Object.values(h.eq||{}).map(i=>i.g))))),'패배',med(rs.map(r=>r.fails)),'/',med(rs.map(r=>r.tries)))}
// 영웅 균형: 같은 레벨 무작위 5명 팀끼리 붙여 팀에 있을 때의 승률
const ids=Object.keys(G.HEROES),w={},n={},R=G.rng(7);const pick=()=>{const a=[...ids].sort(()=>R()-.5).slice(0,5);return a.sort((x,y)=>G.HEROES[y].hp-G.HEROES[x].hp)};
for(let i=0;i<12000;i++){const a=pick(),b=pick(),r=G.battle(a.map(x=>G.HEROES[x]),b.map(x=>G.HEROES[x]),i).run();for(const x of a){n[x]=(n[x]||0)+1;w[x]=(w[x]||0)+r.win}for(const x of b){n[x]=(n[x]||0)+1;w[x]=(w[x]||0)+!r.win}}
console.log(ids.map(i=>`${G.HEROES[i].n}(${G.HEROES[i].r}) ${(w[i]/n[i]*100).toFixed(1)}`).join('  '));
// 상성: 같은 단계의 적 상대로
