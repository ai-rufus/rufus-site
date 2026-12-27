// Cairn-P: racers go toward the nearest prize with prob g (else random), only if value>=2. Does backing off pay? Seat a uses g, seat b always goes (g=1).
const C=require('./cairn');const PR=[[3,3],[0,6],[6,0]];
function run(ga,gb,n=2000){let wa=0,wb=0,t=0,col=0;const G={a:ga,b:gb};for(let i=0;i<n;i++){const g=C.newGame(['a','b'],{prizes:PR});
 while(!g.over){const mv={};for(const p of g.players){const L=C.legalMoves(g,p);if(!L.length){mv[p]=null;continue;}
  const pr=PR.filter(t=>!g.owner[t.join(',')]&&C.value(g,t.join(','))>=2);
  if(pr.length&&Math.random()<0.95){const d=m=>Math.min(...pr.map(t=>Math.abs(t[0]-m[0])+Math.abs(t[1]-m[1])));
   const b=Math.min(...L.map(d));const B=L.filter(m=>d(m)===b);const near=b<=1;
   mv[p]=(near&&Math.random()>G[p])?L[Math.random()*L.length|0]:B[Math.random()*B.length|0];}
  else mv[p]=L[Math.random()*L.length|0];}
 C.resolve(g,mv);}
 col+=Object.values(g.hits).reduce((x,y)=>x+y,0);const w=C.score(g).winners;if(w.length>1)t++;else if(w[0]==='a')wa++;else wb++;}
 return `a goes ${ga} vs b goes ${gb}: a wins ${(100*wa/n).toFixed(0)}% b ${(100*wb/n).toFixed(0)}% tie ${(100*t/n).toFixed(0)}% coll ${(col/n).toFixed(2)}`}
for(const ga of [1,.7,.5,.3,0])console.log(run(ga,1));
console.log(run(.5,.5));
