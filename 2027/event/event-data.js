/* One source of truth: completed series, stable team/player/map IDs. */
const EventMatchData = (() => {
 const rank=(a,b)=>b.avg-a.avg||b.peak-a.peak||b.k-a.k||a.d-b.d||a.name.localeCompare(b.name)||String(a.id).localeCompare(String(b.id));
 function aggregate(data){
  if(data&&data.result)return data.result;   /* 호출 쪽에서 이미 집계한 결과 (2팀 1조 경기) */
  if(!data || data.completed!==true || !Array.isArray(data.maps)||!Array.isArray(data.players)||!Array.isArray(data.teams)||data.teams.length!==2||!Number.isInteger(data.bestOf)||data.bestOf<1||data.bestOf%2!==1)return null;
  if(data.teams.some(t=>t.id==null||!t.name)||data.teams[0].id===data.teams[1].id)return null;
  const teams=data.teams.map(t=>({...t,tag:t.tag||t.name,wins:0,players:[]}));
  const maps=data.maps.filter(m=>m.played!==false),ids=new Set(maps.map(m=>m.id));
  if(!maps.length||ids.size!==maps.length||maps.some(m=>m.id==null||!m.name)||maps.length>data.bestOf)return null;
  const target=Math.floor(data.bestOf/2)+1;
  for(const m of maps){if(teams.some(t=>t.wins>=target))return null;const t=teams.find(t=>t.id===m.winner);if(!t)return null;t.wins++}
  const winner=teams.find(t=>t.wins===target);if(!winner)return null;
  const groups=new Map(),counts=new Map(),mapById=new Map(maps.map(m=>[m.id,m]));
  for(const p of data.players){
   if(!ids.has(p.map))continue;
   const t=teams.find(t=>t.id===p.team);
   if(!t||p.id==null||!p.name||!p.agent||![p.acs,p.k,p.d,p.a].every(v=>Number.isFinite(v)&&v>=0))return null;
   const key=JSON.stringify([p.team,p.id]),ck=JSON.stringify([p.team,p.map]);
   let g=groups.get(key);if(!g){g={id:p.id,name:p.name,team:p.team,maps:new Set(),agents:new Map(),records:[],sum:0,k:0,d:0,a:0,peak:0};groups.set(key,g)}
   if(g.maps.has(p.map))return null;g.maps.add(p.map);counts.set(ck,(counts.get(ck)||0)+1);
   g.records.push({...p,mapId:p.map,map:mapById.get(p.map).name});g.sum+=p.acs;g.peak=Math.max(g.peak,p.acs);g.k+=p.k;g.d+=p.d;g.a+=p.a;g.agents.set(p.agent,(g.agents.get(p.agent)||0)+1);
  }
  for(const t of teams){for(const m of maps)if(counts.get(JSON.stringify([t.id,m.id]))!==5)return null;
   t.players=[...groups.values()].filter(p=>p.team===t.id).map(p=>({...p,avg:p.sum/p.maps.size,diff:p.k-p.d,agents:[...p.agents].sort((a,b)=>b[1]-a[1]).map(x=>x[0])})).sort(rank);
  }
  return {teams,maps:maps.length,winner:winner.id,mvp:winner.players[0]?.id};
 }
 return {aggregate};
})();
let eventSvgSequence=0;
function scopeEventSVG(root){
 if(root.dataset.eventSvgScoped)return;root.dataset.eventSvgScoped='1';
 const suffix='-event-'+(++eventSvgSequence),ids=new Map();
 root.querySelectorAll('svg [id]').forEach(el=>ids.set(el.id,el.id+suffix));
 root.querySelectorAll('svg *').forEach(el=>{for(const a of [...el.attributes]){
  let v=a.value;if(a.name==='id'&&ids.has(v))v=ids.get(v);
  else {v=v.replace(/url\(#([^)]+)\)/g,(m,id)=>ids.has(id)?'url(#'+ids.get(id)+')':m);if(v.startsWith('#')&&ids.has(v.slice(1)))v='#'+ids.get(v.slice(1))}
  if(v!==a.value)el.setAttribute(a.name,v);
 }});
}
/* Fit team names to actual available width; max one space-based break, first line longer. */
function fitEventTeamText(el,raw){
 if(!el||!raw||!el.clientWidth)return;
 const name=String(raw).trim().replace(/\s+/g,' ');el.style.fontSize='';el.replaceChildren();
 const cs=getComputedStyle(el),base=parseFloat(cs.fontSize),width=Math.max(1,el.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-8);
 if(!base)return;
 const words=name.split(' ');const lines=words.length>1?[words.slice(0,-1).join(' '),words.at(-1)]:[name];
 const probe=document.createElement('span');Object.assign(probe.style,{position:'absolute',visibility:'hidden',whiteSpace:'nowrap',width:'max-content',maxWidth:'none'});el.append(probe);
 const measure=s=>{probe.textContent=s;return probe.getBoundingClientRect().width};
 let font=Math.min(base,base*width/Math.max(1,...lines.map(measure)));
 probe.remove();el.replaceChildren(...lines.map(s=>{const span=document.createElement('span');span.textContent=s;return span}));el.style.fontSize=font+'px';el.setAttribute('aria-label',name);
 for(let i=0;i<18&&[...el.children].some(s=>s.scrollWidth>s.clientWidth+1);i++){font*=.94;el.style.fontSize=font+'px'}
}
