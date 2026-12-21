// Self-playtest: random and greedy strategies; reports rule gaps (anomalies).
const C=require('./cairn');
let seed=1;const rnd=()=>(seed=(seed*1664525+1013904223)%4294967296)/4294967296;
const pick=a=>a[Math.floor(rnd()*a.length)];
const stats={games:0,rounds:0,collisions:0,ends:{},ties:0,maxCollideRun:0,uncapped:0,stalls:0,voids:0,sizes:{}};
for(let i=0;i<3000;i++){
  const n=2+i%3, ps=['A','B','C','D'].slice(0,n), g=C.newGame(ps);
  let left=false;while(!g.over){
    if(!left&&g.round===8&&ps.length>2&&i%2){C.leave(g,ps[1]);left=true;}
    const mv={};
    for(const p of g.players){const l=C.legalMoves(g,p);mv[p]=l.length?(rnd()<0.1?null:pick(l)):null;}
    C.resolve(g,mv);
  }
  const ps0=g.players;const e=g.log[g.log.length-1], s=C.score(g);
  stats.games++;stats.rounds+=g.log.length;
  for(const en of g.log)for(const ev of en.events){if(ev.includes('collide'))stats.collisions++;if(ev.includes('void'))stats.voids++;}
  const why=g.round>C.MAX_ROUNDS?'round cap':(g.passesInARow>=2?'two idle rounds':'no legal moves');
  stats.ends[why]=(stats.ends[why]||0)+1; if(s.winners.length>1)stats.ties++;
  const total=Object.values(s.scores).reduce((a,b)=>a+b,0); if(total<49-(left?0:0))stats.uncapped++;
}
console.log(stats, 'avg rounds', (stats.rounds/stats.games).toFixed(1));
