/**
 * emea-series-summary.js — EMEA Series Summary
 * initEMEASummary(rootEl) 호출로 적용
 */
(function () {
  'use strict';

  /* ── 1. CSS 주입 */
  if (!document.getElementById('emss-style')) {
    var _css = document.createElement('style');
    _css.id = 'emss-style';
    _css.textContent = "/* Scoped independent companion to EMEA MVP Wave V5. */ .emss{--a:#508cff;--b:#e7aa58;position:relative;isolation:isolate;overflow:hidden;container-type:inline-size;box-sizing:border-box;background:radial-gradient(ellipse at 3% 5%,#2c4a1b 0,transparent 37%),radial-gradient(ellipse at 98% 100%,#34451a 0,transparent 40%),linear-gradient(110deg,#101c11,#101910 54%,#202b10);border:1px solid #628d32;color:#f4ffe9;font-family:system-ui,-apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif;font-variant-numeric:tabular-nums}.emss *{box-sizing:border-box}.emss[hidden]{display:none!important}.emss-art{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}.emss-header{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(190px,.65fr) minmax(0,1fr);align-items:center;min-height:140px;padding:14px 2.5cqw 16px;border-bottom:1px solid #638d3b66}.emss-team{display:flex;align-items:center;gap:1.1cqw;min-width:0;--team:var(--a)}.emss-team-b{flex-direction:row-reverse;text-align:right;--team:var(--b)}.emss-logo{position:relative;overflow:hidden;display:grid;place-items:center;width:clamp(74px,8.5cqw,126px);aspect-ratio:1;flex:none}.emss-logo svg{position:absolute;inset:0;width:100%;height:100%}.emss-logo img{width:clamp(42px,4.85cqw,72px);height:clamp(42px,4.85cqw,72px);object-fit:contain;z-index:1;position:relative}.emss-logo strong{font-size:clamp(25px,3cqw,44px);font-weight:950;font-style:italic;letter-spacing:-.07em;color:var(--team);z-index:1}.emss-radar{transform-origin:60px 60px;animation:emss-spin 10s linear infinite}.emss-pulse{transform-origin:60px 60px;animation:emss-pulse 4s ease-out infinite}.emss-teamname{font-weight:900;font-size:clamp(17px,2.5cqw,36px);line-height:1.05;letter-spacing:-.04em;overflow-wrap:anywhere;max-width:100%}.emss-teamname small{display:block;margin-bottom:6px;color:var(--team);font-size:10px;font-weight:800;letter-spacing:.19em}.emss-center{text-align:center;display:grid;justify-items:center;gap:3px}.emss-title{display:flex;align-items:center;gap:7px;font-size:clamp(10px,1.25cqw,17px);font-weight:850;letter-spacing:.16em;white-space:nowrap}.emss-title svg{width:22px;height:22px;color:#b5f45c}.emss-score{display:flex;align-items:center;gap:20px;line-height:1;font-size:clamp(35px,5.2cqw,74px);font-weight:950;letter-spacing:-.06em;font-style:italic}.emss-score i{font-style:normal;font-size:.55em;color:#839a73}.emss-score b[data-win=\"true\"]{color:#b5f45c}.emss-meta{font-size:10px;letter-spacing:.16em;color:#b1c39e;font-weight:700}.emss-tables{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;padding:15px 2.5cqw 6px}.emss-side{min-width:0;--team:var(--a)}.emss-side[data-side=\"1\"]{--team:var(--b)}.emss-cols,.emss-player{display:grid;grid-template-columns:minmax(0,1fr) 76px 116px 48px;gap:9px;align-items:center}.emss-side[data-side=\"1\"] .emss-cols,.emss-side[data-side=\"1\"] .emss-player{grid-template-columns:48px 116px 76px minmax(0,1fr)}.emss-cols{padding:0 12px 8px;font-size:10px;font-weight:750;color:#a9be98;letter-spacing:.1em;text-align:center;white-space:nowrap}.emss-cols span:first-child{text-align:left}.emss-side[data-side=\"1\"] .emss-cols span:first-child{text-align:center}.emss-side[data-side=\"1\"] .emss-cols span:last-child{text-align:right}.emss-player{position:relative;min-height:58px;margin-bottom:4px;padding:8px 12px;background:linear-gradient(90deg,color-mix(in srgb,var(--team) 12%,#172717),#111d11ee 65%);border:1px solid #527b3788;border-left:3px solid color-mix(in srgb,var(--team) 75%,#3b5926);font-size:clamp(12px,1.23cqw,18px);font-weight:800;text-align:center}.emss-side[data-side=\"1\"] .emss-player{background:linear-gradient(270deg,color-mix(in srgb,var(--team) 12%,#172717),#111d11ee 65%);border-left:1px solid #527b3788;border-right:3px solid color-mix(in srgb,var(--team) 75%,#3b5926)}.emss-player[data-mvp=\"true\"]{border-color:#c4f97b;box-shadow:inset 0 0 20px #b5f45c13}.emss-person{text-align:left;min-width:0}.emss-side[data-side=\"1\"] .emss-person{text-align:right}.emss-name{font-size:clamp(14px,1.55cqw,22px);font-weight:900;line-height:1.15;overflow-wrap:anywhere}.emss-agents{display:flex;gap:3px;flex-wrap:wrap;margin-top:4px}.emss-side[data-side=\"1\"] .emss-agents{justify-content:flex-end}.emss-agent{font-size:9px;font-weight:650;color:#d2e5be;background:#3c542499;padding:1px 5px;border-radius:2px;white-space:nowrap;text-transform:capitalize;display:inline-flex;align-items:center;gap:3px}.emss-agent img{height:18px;width:18px;object-fit:contain}.emss-side[data-side=\"1\"] .emss-agent img{transform:scaleX(-1)}.emss-mvp{font-size:9px;font-weight:900;letter-spacing:.1em;color:#ceff90;margin-inline:4px}.emss-acs{font-size:clamp(16px,1.65cqw,23px);color:#c1fa72;font-weight:900}.emss-kda{white-space:nowrap;letter-spacing:-.045em}.emss-kda i{color:#7b926d;font-style:normal;font-weight:500;padding:0 2px}.emss-diff{font-weight:800;color:#a7b49b}.emss-diff.pos{color:#67e9bb}.emss-diff.neg{color:#f48b9a}.emss-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:37px;padding:6px 2.5cqw 11px;font-size:10px;letter-spacing:.13em;color:#a9be98;font-weight:700}.emss-foot i{display:inline-block;width:6px;height:6px;background:#b5f45c;margin-right:7px;vertical-align:1px}.emss-replay{border:1px solid #4e7131;color:#c8fa88;background:#1b2914;font-size:18px;line-height:1;padding:2px 8px;border-radius:3px;cursor:pointer}.emss-signals path{stroke-dasharray:12 490;animation:emss-signal 5s linear infinite}.emss-signals path:nth-child(even){animation-delay:-2.3s}.emss-enter .emss-player{animation:emss-enter .55s cubic-bezier(.2,.75,.2,1) both;animation-delay:calc(var(--i)*70ms + 100ms)}.emss-enter .emss-score{animation:emss-enter .55s ease-out both}.emss-off *{animation:none!important}@keyframes emss-spin{to{transform:rotate(360deg)}}@keyframes emss-pulse{0%{transform:scale(.76);opacity:.55}85%,100%{transform:scale(1.08);opacity:0}}@keyframes emss-signal{from{stroke-dashoffset:502}to{stroke-dashoffset:0}}@keyframes emss-enter{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}@container(max-width:980px){.emss-cols,.emss-player{grid-template-columns:minmax(0,1fr) 55px 88px 33px;gap:5px;padding-inline:7px}.emss-side[data-side=\"1\"] .emss-cols,.emss-side[data-side=\"1\"] .emss-player{grid-template-columns:33px 88px 55px minmax(0,1fr)}.emss-tables{gap:10px}.emss-header{min-height:115px}.emss-player{min-height:56px}}@container(max-width:700px){.emss-header{grid-template-columns:1fr 1fr;gap:8px;padding:12px}.emss-center{grid-column:1/-1;grid-row:1}.emss-logo{width:67px}.emss-teamname{font-size:17px}.emss-tables{grid-template-columns:1fr;padding:10px 12px;gap:15px}.emss-side[data-side=\"1\"] .emss-cols,.emss-side[data-side=\"1\"] .emss-player{grid-template-columns:minmax(0,1fr) 55px 88px 33px}.emss-side[data-side=\"1\"] .emss-person,.emss-side[data-side=\"1\"] .emss-cols span:first-child{text-align:left}.emss-side[data-side=\"1\"] .emss-cols span:last-child{text-align:center}.emss-side[data-side=\"1\"] .emss-agents{justify-content:flex-start}.emss-foot{font-size:9px;letter-spacing:.04em;padding-inline:12px}.emss-art{opacity:.7}}@media(prefers-reduced-motion:reduce){.emss *{animation:none!important}} /* Official VCT EMEA logo (site asset) */ .emss-title img[data-official-emea]{width:38px;height:38px;object-fit:contain;flex:none} .emss{border-radius:10px}.emss-league-fallback{font-size:9px;color:#c8fa88;letter-spacing:.08em;border-right:1px solid #68983c;padding-right:8px}.emss-agent.emss-agent-image{padding:0;background:transparent}.emss-agent.emss-agent-image img{width:clamp(24px,2.65cqw,42px);height:clamp(24px,2.65cqw,42px);object-fit:contain}.emss [hidden]{display:none!important} ";
    document.head.appendChild(_css);
  }

  /* ── 2. 컴포넌트 HTML 템플릿 */
  var COMPONENT_HTML = "<svg class=\"emss-art\" viewBox=\"0 0 1400 490\" preserveAspectRatio=\"none\" aria-hidden=\"true\"><defs><linearGradient id=\"emss-sea\"><stop stop-color=\"#9add42\" stop-opacity=\".12\"/><stop offset=\".29\" stop-color=\"#c6fa7e\"/><stop offset=\".55\" stop-color=\"#7ab441\" stop-opacity=\".2\"/><stop offset=\"1\" stop-color=\"#92bd46\"/></linearGradient><linearGradient id=\"emss-fade\"><stop stop-color=\"white\"/><stop offset=\".42\" stop-color=\"black\"/><stop offset=\".58\" stop-color=\"black\"/><stop offset=\"1\" stop-color=\"white\"/></linearGradient><mask id=\"emss-edge\"><rect width=\"1400\" height=\"490\" fill=\"url(#emss-fade)\"/></mask><pattern id=\"emss-dots\" width=\"13\" height=\"13\" patternUnits=\"userSpaceOnUse\"><circle cx=\"2\" cy=\"2\" r=\".85\" fill=\"#b5ed6a\" opacity=\".24\"/></pattern></defs><path d=\"M0 0H430V120H0ZM1100 360H1400V490H1100Z\" fill=\"url(#emss-dots)\"/><g mask=\"url(#emss-edge)\" fill=\"none\" stroke=\"url(#emss-sea)\" stroke-width=\".9\" data-waves></g><g fill=\"none\" stroke=\"#76ad3d\" stroke-width=\".85\" opacity=\".62\"><path d=\"M0 32H92L111 14H282L303 35H390 M1010 35H1097L1118 14H1289L1308 32H1400 M0 462H114L136 440H300L319 459H420 M980 459H1081L1100 440H1264L1286 462H1400\"/><path d=\"M0 75H25L45 95H150M1250 95H1355L1375 75H1400M0 421H54L74 400H152M1248 400H1326L1346 421H1400\" opacity=\".5\"/><path d=\"M697 142V205L704 212V365L697 372V420\" stroke-dasharray=\"2 6\"/></g><g fill=\"none\" stroke=\"#d8ffa0\" stroke-width=\"2.2\" class=\"emss-signals\"><path d=\"M0 32H92L111 14H282L303 35H390\"/><path d=\"M1010 35H1097L1118 14H1289L1308 32H1400\"/><path d=\"M0 462H114L136 440H300L319 459H420\"/><path d=\"M980 459H1081L1100 440H1264L1286 462H1400\"/></g></svg><header class=\"emss-header\"><div class=\"emss-team emss-team-a\" data-team=\"0\"></div><div class=\"emss-center\"><div class=\"emss-title\"><span class=\"emss-league-fallback\" aria-label=\"VCT EMEA\">EMEA</span><span>SERIES SUMMARY</span></div><div class=\"emss-score\"><b data-score=\"0\"></b><i>:</i><b data-score=\"1\"></b></div><span class=\"emss-meta\" data-meta></span></div><div class=\"emss-team emss-team-b\" data-team=\"1\"></div></header><div class=\"emss-tables\" data-tables></div><footer class=\"emss-foot\"><span><i></i> ALL MAPS COMBINED</span><span data-foot></span><button type=\"button\" class=\"emss-replay\" aria-label=\"Replay animation\" title=\"Replay animation\">\u21bb</button></footer>";

  /* ── 3. EMEA 컴포넌트 함수 */
/* Data adapter: map id, player id, team id, ACS, K/D/A and agent. No DOM scraping. */
function calculateEMEASeriesSummary(data){
 if(!data||data.completed===false||!Array.isArray(data.maps)||!Array.isArray(data.players)||data.teams?.length!==2)return null;
 const maps=data.maps.filter(m=>m.played!==false), ids=new Set(maps.map(m=>m.id)), teams=data.teams.map(t=>({...t,wins:0,players:[]}));
 if(!maps.length||ids.size!==maps.length||!Number.isInteger(data.bestOf))return null;
 const groups=new Map();
 for(const m of maps){const team=teams.find(t=>t.id===m.winner);if(!team)return null;team.wins++;}
 if(Math.max(...teams.map(t=>t.wins))<Math.floor(data.bestOf/2)+1||teams[0].wins===teams[1].wins)return null;
 for(const p of data.players){if(!ids.has(p.map))continue;const t=teams.find(t=>t.id===p.team);if(!t||p.id==null||!p.name||![p.acs,p.k,p.d,p.a].every(v=>Number.isFinite(v)&&v>=0))return null;const key=JSON.stringify([p.team,p.id]);let g=groups.get(key);if(!g){g={id:p.id,name:p.name,team:p.team,maps:new Set(),agents:new Map(),sum:0,k:0,d:0,a:0,peak:0};groups.set(key,g);}if(g.maps.has(p.map))return null;g.maps.add(p.map);g.sum+=p.acs;g.peak=Math.max(g.peak,p.acs);g.k+=p.k;g.d+=p.d;g.a+=p.a;if(p.agent)g.agents.set(p.agent,(g.agents.get(p.agent)||0)+1);}
 for(const t of teams){for(const m of maps)if(data.players.filter(p=>p.team===t.id&&p.map===m.id).length!==5)return null;t.players=[...groups.values()].filter(g=>g.team===t.id).map(g=>({...g,avg:g.sum/g.maps.size,diff:g.k-g.d,agents:[...g.agents].sort((a,b)=>b[1]-a[1]).map(x=>x[0])})).sort((a,b)=>b.avg-a.avg||b.peak-a.peak||b.k-a.k||a.d-b.d||a.name.localeCompare(b.name));}
 const winner=teams.reduce((a,b)=>a.wins>b.wins?a:b);return{teams,maps:maps.length,winner:winner.id,mvp:winner.players[0]?.id};
}
function mountEMEASeriesSummary(root,data,options={}){
 const result=calculateEMEASeriesSummary(data);root.hidden=!result;if(!result){root._emssCleanup?.();return null;}const $=s=>root.querySelector(s);const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const radar=`<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#82b94a"><circle cx="60" cy="60" r="56" opacity=".4"/><circle cx="60" cy="60" r="49" stroke-dasharray="1 3" opacity=".8"/><circle cx="60" cy="60" r="42" opacity=".34"/><circle class="emss-pulse" cx="60" cy="60" r="48" stroke="#a7ef43"/><g class="emss-radar" stroke="#c8fa88" stroke-width="1.7"><circle cx="60" cy="60" r="55" stroke-dasharray="55 290"/><path d="M60 5V14M60 106V115M5 60H14M106 60H115"/></g><path d="M5 24V12H17M103 12H115V24M115 96V108H103M17 108H5V96" stroke="#a2df5b" opacity=".65"/></g></svg>`;
 root.style.setProperty('--a',result.teams[0].color||'#508cff');root.style.setProperty('--b',result.teams[1].color||'#e7aa58');
 const titleLogo=$('.emss-title');const fallbackMark=titleLogo.querySelector('.emss-league-fallback');titleLogo.querySelector('[data-official-emea]')?.remove();if(fallbackMark)fallbackMark.hidden=false;if(options.emeaLogo){const mark=el('img');mark.dataset.officialEMEA='true';mark.alt='VCT EMEA';mark.style.cssText='width:38px;height:38px;object-fit:contain;flex-shrink:0;display:block';mark.onload=()=>{if(fallbackMark)fallbackMark.style.display='none'};mark.onerror=()=>{mark.remove();if(fallbackMark)fallbackMark.style.display=''};mark.src=options.emeaLogo;titleLogo.prepend(mark)}else if(fallbackMark)fallbackMark.style.display='';
 const tables=$('[data-tables]');tables.replaceChildren();const small=()=>root.clientWidth<=700;
 result.teams.forEach((t,i)=>{const team=$(`[data-team="${i}"]`);team.replaceChildren();const logo=el('div','emss-logo');logo.innerHTML=radar;const fallback=el('strong','',t.tag);logo.append(fallback);if(t.logo){const img=el('img');img.alt=t.name;img.onload=()=>fallback.hidden=true;img.onerror=()=>{img.remove();fallback.hidden=false};img.src=t.logo;logo.append(img)}const title=el('div','emss-teamname');title.append(el('small','',t.tag),el('div','',t.name));team.append(logo,title);const score=$(`[data-score="${i}"]`);score.textContent=t.wins;score.dataset.win=String(t.id===result.winner);
 const side=el('div','emss-side');side.dataset.side=i;side.setAttribute('aria-label',t.name+' players');const head=el('div','emss-cols');const labels=['PLAYER','AVG ACS','K / D / A','+/−'];const mirror=i===1&&!small();(mirror?[...labels].reverse():labels).forEach(s=>head.append(el('span','',s)));side.append(head);
 t.players.forEach((p,j)=>{const row=el('div','emss-player');row.style.setProperty('--i',j);row.dataset.mvp=String(t.id===result.winner&&p.id===result.mvp);const person=el('div','emss-person'), name=el('div','emss-name',p.name);if(row.dataset.mvp==='true'){if(mirror)name.prepend(el('span','emss-mvp','MVP'));else name.append(el('span','emss-mvp','MVP'));}const agents=el('div','emss-agents');(mirror?[...p.agents].reverse():p.agents).forEach(a=>{let chip=el('span','emss-agent',a);const url=options.agentImage?.(a);if(url){const img=el('img');img.alt=a;img.title=a;img.onload=()=>{chip.classList.add('emss-agent-image');chip.replaceChildren(img)};img.onerror=()=>{chip.classList.remove('emss-agent-image');chip.textContent=a};chip.prepend(img);img.src=url}agents.append(chip)});person.append(name,agents);const acs=el('span','emss-acs',String(Math.round(p.avg)));const kda=el('span','emss-kda');kda.append(document.createTextNode(p.k),el('i','','/'),document.createTextNode(p.d),el('i','','/'),document.createTextNode(p.a));const diff=el('span','emss-diff '+(p.diff>0?'pos':p.diff<0?'neg':''),(p.diff>0?'+':'')+p.diff);const cells=[person,acs,kda,diff];row.append(...(mirror?cells.reverse():cells));side.append(row)});tables.append(side)});
 $('[data-meta]').textContent=`${result.maps} ${result.maps===1?"MAP":"MAPS"} · BO${data.bestOf}`;$('[data-foot]').textContent='AVG ACS / TOTAL KDA';
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;const motion=options.motion!==false&&!reduced;root.classList.toggle('emss-off',!motion);const replay=()=>{root.classList.remove('emss-enter');void root.offsetWidth;root.classList.add('emss-enter')};$('.emss-replay').onclick=replay;replay();
 root._emssCleanup?.();const group=$('[data-waves]');group.replaceChildren();const ns='http://www.w3.org/2000/svg';const paths=[];for(let side=0;side<2;side++)for(let j=0;j<29;j++){const p=document.createElementNS(ns,'path');p.setAttribute('opacity',String(.25+.5*Math.sin(Math.PI*(j+1)/30)));group.append(p);paths.push({p,side,j})}
 const draw=t=>{for(const {p,side,j} of paths){let d='';for(let x=-30;x<=1440;x+=20){const f=x/1400,q=j-14;const env=Math.pow(Math.abs(f-.5)*2,1.15);const y=(side?470:24)+(side?-1:1)*(15*Math.sin(f*10+t*.65)+q*(1.1+1.4*Math.sin(f*7+t*.22)))*env;d+=(d?'L':'M')+x+' '+y.toFixed(1)}p.setAttribute('d',d)}};draw(0);
 let raf=0,last=0,visible=true;const start=performance.now();function tick(now){if(!root.isConnected){cleanup();return}if(now-last>45){draw((now-start)/1000);last=now}raf=requestAnimationFrame(tick)}function sync(){if(motion&&visible&&!document.hidden){if(!raf)raf=requestAnimationFrame(tick)}else if(raf){cancelAnimationFrame(raf);raf=0}}const obs=new IntersectionObserver(e=>{visible=e[0].isIntersecting;sync()});obs.observe(root);document.addEventListener('visibilitychange',sync);let oldSmall=small();const resize=new ResizeObserver(()=>{if(small()!==oldSmall){mountEMEASeriesSummary(root,data,options)}});resize.observe(root);function cleanup(){cancelAnimationFrame(raf);raf=0;obs.disconnect();resize.disconnect();document.removeEventListener('visibilitychange',sync)}root._emssCleanup=cleanup;sync();return result;
}


  /* ── 4. 데이터 어댑터 */
  function buildSummaryInput() {
    if (!window.maps || !window.scoreState || !window.MATCH_TEAM_A || !window.MATCH_TEAM_B) return null;

    var bo = window.currentBo;
    if (!Number.isInteger(bo)) bo = parseInt(bo) || 3;

    var ssMaps = [];
    var ssPlayers = [];

    for (var i = 0; i < window.maps.length; i++) {
      var m = window.maps[i];
      var sid = 'm' + (i + 1);
      var ss = window.scoreState[sid];
      var aScore = ss ? parseInt(ss.l) : NaN;
      var bScore = ss ? parseInt(ss.r) : NaN;
      if ((isNaN(aScore) || isNaN(bScore)) && m.rtState && m.rtState.stats) {
        aScore = parseInt(m.rtState.stats.aScore);
        bScore = parseInt(m.rtState.stats.bScore);
      }
      if (isNaN(aScore) || isNaN(bScore) || aScore + bScore === 0) continue;

      var mapWinner = aScore > bScore ? window.MATCH_TEAM_A : (bScore > aScore ? window.MATCH_TEAM_B : null);
      if (!mapWinner) continue;

      var nameEl = document.getElementById('m' + (i + 1) + '-sb-map-name');
      var mapName = (nameEl && nameEl.textContent && nameEl.textContent.trim() !== '-' && nameEl.textContent.trim() !== '')
        ? nameEl.textContent.trim() : ('Map ' + (i + 1));

      var mapId = 'm' + (i + 1);
      ssMaps.push({ id: mapId, name: mapName, winner: mapWinner, played: true });

      m.players.forEach(function(p) {
        ssPlayers.push({
          map: mapId,
          id: p.name || '',
          name: p.name || '',
          team: p.side === 'a' ? window.MATCH_TEAM_A : window.MATCH_TEAM_B,
          agent: p.agent || '',
          acs: parseFloat(p.acs),
          k: parseFloat(p.k),
          d: parseFloat(p.d),
          a: parseFloat(p.a),
        });
      });
    }

    if (!ssMaps.length) return null;

    return {
      completed: true,
      bestOf: bo,
      teams: [
        {
          id: window.MATCH_TEAM_A,
          name: window.MATCH_TEAM_A,
          tag: window.TEAM_A_CODE || window.MATCH_TEAM_A.substring(0, 4).toUpperCase(),
          color: window.TEAM_A_COLOR || '#1a6bff',
          logo: window.TEAM_A_LOGO || '',
        },
        {
          id: window.MATCH_TEAM_B,
          name: window.MATCH_TEAM_B,
          tag: window.TEAM_B_CODE || window.MATCH_TEAM_B.substring(0, 4).toUpperCase(),
          color: window.TEAM_B_COLOR || '#ff4444',
          logo: window.TEAM_B_LOGO || '',
        },
      ],
      maps: ssMaps,
      players: ssPlayers,
    };
  }

  /* ── 5. 갱신 로직 */
  var _root = null;
  var _timerId = 0;

  function _getAgentImage(agentName) {
    try {
      var _map = (typeof agentImages !== 'undefined') ? agentImages : null;
      return _map && _map[agentName];
    } catch (e) { return null; }
  }

  function _doRefresh() {
    _timerId = 0;
    if (!_root) return;
    var data = buildSummaryInput();
    mountEMEASeriesSummary(_root, data, {
      emeaLogo: '../assets/vct-emea2027.svg',
      agentImage: _getAgentImage,
      motion: true,
    });
  }

  function _schedule() {
    if (_timerId) clearTimeout(_timerId);
    _timerId = setTimeout(_doRefresh, 80);
  }

  /* ── 6. 공개 API */
  window.initEMEASummary = function(rootEl) {
    if (!rootEl) return;
    _root = rootEl;

    if (!rootEl.querySelector('[data-tables]')) {
      rootEl.innerHTML = COMPONENT_HTML;
    }

    if (typeof window.renderMap === 'function' && !window.renderMap._emssPatched) {
      var orig = window.renderMap;
      window.renderMap = function() {
        orig.apply(this, arguments);
        _schedule();
      };
      window.renderMap._emssPatched = true;
    }

    ['score-a', 'score-b'].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener('change', _schedule);
        el.addEventListener('input', _schedule);
      }
    });

    _schedule();
  };

  window.refreshEMEASummary = _schedule;

})();
