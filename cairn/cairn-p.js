// Cairn referee engine. Rulebook: see rulebook v0.1. Pure functions, JSON state.
const N = 7, MAX_ROUNDS = 20;
const CORNERS = [[0,0],[6,6],[0,6],[6,0]];
const key = (r,c)=>r+','+c;
const nb = (r,c)=>[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([a,b])=>a>=0&&b>=0&&a<N&&b<N);

function newGame(players,opts={}){
  if(players.length<2||players.length>4||new Set(players).size!==players.length) throw new Error('2-4 distinct players');
  const owner={}, blocked={}; // blocked[cell]=last round it is blocked (inclusive)
  players.forEach((p,i)=>{owner[key(...CORNERS[i])]=p;});
  return {prizes:(opts.prizes||[]).map(p=>key(...p)),hits:{},players,owner,blocked,round:1,passesInARow:0,over:false,log:[]};
}
// legal: unclaimed, not blocked this round, orthogonally adjacent to own cell
function legal(g,p,cell){
  const [r,c]=cell;
  if(!(Number.isInteger(r)&&Number.isInteger(c)&&r>=0&&c>=0&&r<N&&c<N)) return 'off board';
  const k=key(r,c);
  if(g.owner[k]) return 'already claimed';
  if((g.blocked[k]??0)>=g.round) return 'contested stone (blocked this round)';
  if(!nb(r,c).some(([a,b])=>g.owner[key(a,b)]===p)) return 'not adjacent to your territory';
  return null;
}
function legalMoves(g,p){
  const out=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!legal(g,p,[r,c]))out.push([r,c]);return out;
}
// moves: {player: [r,c] | null}. Illegal => treated as pass (referee should have asked for resubmission earlier).
function resolve(g,moves){
  if(g.over) throw new Error('game over');
  const entry={round:g.round,moves:{},events:[]};
  const targets={};
  for(const p of g.players){
    const m=moves[p]??null; entry.moves[p]=m;
    if(!m){entry.events.push(`${p} passes`);continue;}
    const why=legal(g,p,m);
    if(why){entry.events.push(`${p}'s move ${m} void: ${why}; counts as pass`);entry.moves[p]=null;continue;}
    (targets[key(...m)]??=[]).push(p);
  }
  let anyClaim=Object.keys(targets).length>0; // C7: a collision is activity
  for(const [k,ps] of Object.entries(targets)){
    if(ps.length===1){g.owner[k]=ps[0];entry.events.push(`${ps[0]} claims ${k}`);}
    else{if(g.prizes&&g.prizes.includes(k))g.hits[k]=(g.hits[k]||0)+1;g.blocked[k]=g.round+1;entry.events.push(`${ps.join(' & ')} collide on ${k}: nobody gets it, stone blocks it through round ${g.round+1}`);}
  }
  const anyActive=g.players.some(p=>legalMovesNextRound(g,p).length>0);
  g.passesInARow = anyClaim?0:g.passesInARow+1;
  g.round++;
  if(!anyActive||g.round>MAX_ROUNDS||g.passesInARow>=2){g.over=true;entry.events.push('game ends');}
  g.log.push(entry);
  return g;
}
function legalMovesNextRound(g,p){return legalMoves(g,p);}
// C9: a leaver's cells become walls: owner '#', never pickable, never grant adjacency, count for nobody.
function leave(g,p){for(const k in g.owner)if(g.owner[k]===p)g.owner[k]='#';g.players=g.players.filter(x=>x!==p);}
function value(g,k){return (g.prizes||[]).includes(k)?Math.max(1,3-(g.hits[k]||0)):1;}
function score(g){
  const s=Object.fromEntries(g.players.map(p=>[p,0]));
  for(const [k,o] of Object.entries(g.owner))if(o!=='#')s[o]+=value(g,k);
  const top=Math.max(...Object.values(s));
  return {scores:s,winners:Object.keys(s).filter(p=>s[p]===top)};
}
function render(g){
  let o='';for(let r=0;r<N;r++){for(let c=0;c<N;c++){const k=key(r,c);
    o+=g.owner[k]?g.owner[k][0].toUpperCase():((g.blocked[k]??0)>=g.round?'*':((g.prizes||[]).includes(k)?String(value(g,k)):'.'));o+=' ';}o+='\n';}return o;
}
module.exports={value,leave,N,newGame,legal,legalMoves,resolve,score,render,MAX_ROUNDS};
