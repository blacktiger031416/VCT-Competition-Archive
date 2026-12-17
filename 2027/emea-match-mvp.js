/**
 * emea-match-mvp.js — EMEA Match MVP
 * initEMEAMatchMVP(rootEl) 호출로 적용
 */
(function () {
  'use strict';

  /* ── 1. CSS 주입 */
  if (!document.getElementById('emvp-style')) {
    var _css = document.createElement('style');
    _css.id = 'emvp-style';
    _css.textContent = "/* Scoped Match MVP only. All artwork is live SVG, not a flattened banner. */ .emvp{--team:#c8fa88;--accent:#b5f45c;position:relative;isolation:isolate;overflow:hidden;color:#f4ffe9;background:radial-gradient(ellipse at 18% 30%,#2c4a1b 0,transparent 45%),linear-gradient(110deg,#101c11 0%,#101910 45%,#202b10 100%);border:1px solid #628d32;font:14px system-ui,-apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif;container-type:inline-size;box-sizing:border-box}.emvp *{box-sizing:border-box}.emvp[hidden],.emvp [hidden]{display:none!important}.emvp-back{position:absolute;inset:0;pointer-events:none;z-index:-1}.emvp-back svg{width:100%;height:100%;display:block}.emvp-header{position:absolute;top:3.1%;left:2%;display:flex;align-items:center;gap:1.15cqw;z-index:1}.emvp-header svg{width:2.7cqw;height:2.7cqw;min-width:23px;min-height:23px}.emvp-header span{font-size:clamp(11px,1.34cqw,29px);font-weight:850;letter-spacing:.23em;white-space:nowrap}.emvp-body{min-height:clamp(174px,16.28cqw,360px);display:grid;grid-template-columns:33% 18% 22% 15% 12%;align-items:center;padding:4.15cqw 2.1cqw 1.65cqw .95cqw}.emvp-winner{display:flex;align-items:center;gap:.65cqw;min-width:0}.emvp-logo{position:relative;overflow:hidden;flex:0 0 12.2cqw;aspect-ratio:1;display:grid;place-items:center;font-size:2.5cqw;color:var(--team);font-weight:900}.emvp-radar{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.emvp-logo img{position:absolute;width:57%;height:57%;top:50%;left:50%;transform:translate(-50%,-50%);object-fit:contain;z-index:1}.emvp-ident{min-width:0;display:flex;flex-direction:column;align-items:flex-start}.emvp-name{font-size:clamp(34px,5.1cqw,108px);line-height:.98;letter-spacing:-.035em;font-weight:950;font-style:italic;text-transform:uppercase;overflow-wrap:anywhere;max-width:100%;text-shadow:0 2px 6px #081108}.emvp-team{margin-top:.65cqw;background:var(--team);color:#101b0d;clip-path:polygon(9% 0,100% 0,91% 100%,0 100%);padding:.12em 1.65em .14em;font-weight:900;letter-spacing:.2em;font-size:clamp(10px,1.03cqw,22px);max-width:100%;overflow-wrap:anywhere}.emvp-div{position:relative;min-width:0;min-height:8.7cqw;border-left:1px solid #78a945;display:flex;flex-direction:column;justify-content:center;padding-left:2.55cqw}.emvp-div:before{content:\"\";position:absolute;left:-.23cqw;top:50%;width:.55cqw;height:.55cqw;background:#c2ff75;transform:translateY(-50%);box-shadow:0 0 6px #b5f45c66}.emvp-label{color:#edf5df;font-size:clamp(10px,1.12cqw,25px);font-weight:800;letter-spacing:.025em;white-space:nowrap}.emvp-label i{color:#b5f45c;font-style:italic;font-weight:950;letter-spacing:-.06em;margin-left:.5cqw}.emvp-average strong{font-size:clamp(29px,4.9cqw,105px);letter-spacing:-.035em;line-height:1.12;font-weight:900;color:var(--accent);font-variant-numeric:tabular-nums}.emvp-sub{font-size:clamp(9px,.94cqw,21px);font-weight:700;letter-spacing:.11em;color:#d7e9c5;white-space:nowrap}.emvp-sub:before{content:\"|||\";color:#c3f97b;margin-right:.85cqw;letter-spacing:.04em}.emvp-agent{display:flex;flex-direction:row;justify-content:flex-start;align-items:center;gap:1.35cqw;padding-left:2cqw}.emvp-portrait{width:7.1cqw;height:7.8cqw;flex:none;display:grid;place-items:center;position:relative;background:#263b17;border:1px solid #a7e756;clip-path:polygon(0 0,100% 0,100% 100%,0 100%)}.emvp-portrait img{width:100%;height:100%;object-fit:cover;object-position:center}.emvp-portrait:after{content:\"\";position:absolute;inset:0;pointer-events:none;background:linear-gradient(135deg,#c3f97b 0 7%,transparent 7% 93%,#c3f97b 93%);}.emvp-portrait span{font-size:2.8cqw}.emvp-agent-info{min-width:0}.emvp-agent strong,.emvp-kda strong,.emvp-peak strong{display:block;font-size:clamp(19px,2.65cqw,56px);font-weight:900;line-height:1.2;white-space:nowrap;margin-top:.55cqw;letter-spacing:-.035em;font-variant-numeric:tabular-nums}.emvp-agent strong{white-space:normal;overflow-wrap:anywhere}.emvp-map{font-weight:650;color:#a9bf93;font-size:clamp(9px,.82cqw,18px);letter-spacing:.1em;display:block;margin-top:.25cqw}.emvp-kda{padding-left:1.7cqw}.emvp-kda strong{font-size:clamp(17px,2.5cqw,53px)}.emvp-peak{padding-left:1.7cqw}.emvp-peak strong{color:#c8fa88;font-size:clamp(24px,3.3cqw,70px)} .emvp-radar-spin{transform-origin:110px 110px;animation:emvp-spin 7s linear infinite}.emvp-radar-pulse{transform-origin:110px 110px;animation:emvp-pulse 4s ease-out infinite}.emvp-signal{stroke-dasharray:12 480;animation:emvp-flow 4.8s linear infinite}.emvp-signal.s2{animation-delay:-1.5s}.emvp-signal.s3{animation-delay:-3.1s}.emvp-signal.s4{animation-delay:-2.1s}.emvp-signal.s5{animation-delay:-.8s}.emvp.enter .emvp-ident,.emvp.enter .emvp-average,.emvp.enter .emvp-agent-info,.emvp.enter .emvp-kda,.emvp.enter .emvp-peak{animation:emvp-in .65s cubic-bezier(.2,.7,.2,1) both}.emvp.enter .emvp-average{animation-delay:.12s}.emvp.enter .emvp-agent-info{animation-delay:.2s}.emvp.enter .emvp-kda{animation-delay:.27s}.emvp.enter .emvp-peak{animation-delay:.34s}.emvp.fx-off *{animation:none!important} @keyframes emvp-spin{to{transform:rotate(360deg)}}@keyframes emvp-pulse{0%{transform:scale(1);opacity:.52}85%,100%{transform:scale(1.8);opacity:0}}@keyframes emvp-flow{from{stroke-dashoffset:492}to{stroke-dashoffset:0}}@keyframes emvp-in{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:none}} @container(max-width:850px){.emvp-body{min-height:155px;padding-top:38px;padding-bottom:14px}.emvp-name{font-size:clamp(26px,5.5cqw,48px)}.emvp-div{padding-left:1.5cqw}.emvp-label i{display:none}.emvp-agent{gap:1cqw}.emvp-header{top:9px}.emvp-kda strong{font-size:clamp(13px,2.5cqw,24px)}.emvp-average strong{font-size:clamp(24px,4.7cqw,44px)}.emvp-sub{letter-spacing:0}.emvp-sub:before{display:none}}@container(max-width:620px){.emvp-body{grid-template-columns:minmax(0,1fr) minmax(0,.64fr);gap:14px 8px;padding:42px 13px 15px}.emvp-winner{gap:7px}.emvp-logo{flex-basis:72px}.emvp-name{font-size:34px}.emvp-team{margin-top:5px}.emvp-average{padding-left:15px}.emvp-agent{grid-column:1/-1;border-top:1px solid #416a2a;border-left:0;padding:12px 0 0;min-height:0}.emvp-agent:before{display:none}.emvp-portrait{width:52px;height:55px}.emvp-agent-info strong{font-size:23px}.emvp-kda,.emvp-peak{padding:0 0 0 12px;min-height:46px}.emvp-kda strong{font-size:23px}.emvp-average strong{font-size:35px}.emvp-peak strong{font-size:28px}.emvp-back svg{opacity:.7}.emvp-header{left:14px}.emvp-label{font-size:10px}}@media(prefers-reduced-motion:reduce){.emvp *{animation:none!important}} /* Adaptive nickname: explicit lines, never wrap a second time. */ .emvp{border-radius:12px}.emvp-header img{width:auto;height:3.1cqw;min-height:24px;max-height:54px;object-fit:contain}.emvp-header .emvp-league-fallback{font-size:clamp(8px,.78cqw,15px);line-height:1.05;letter-spacing:.06em;color:var(--accent);font-weight:900}.emvp-ident{flex:1;min-width:0;width:0}.emvp-name{width:100%;max-width:100%;overflow-wrap:normal;word-break:normal;white-space:nowrap;line-height:1.02}.emvp-name>span{display:block;white-space:nowrap;word-break:normal;overflow-wrap:normal}.emvp-team{font-size:clamp(8px,.88cqw,19px);letter-spacing:.12em;white-space:normal;overflow-wrap:anywhere}.emvp-body{grid-template-columns:minmax(0,33fr) minmax(0,18fr) minmax(0,22fr) minmax(0,15fr) minmax(0,12fr)} @container(max-width:620px){.emvp-body{grid-template-columns:minmax(0,1fr) minmax(0,.64fr)}.emvp-name{font-size:34px}.emvp-team{font-size:9px;letter-spacing:.04em;padding:.15em .8em}.emvp-logo{flex-basis:64px}.emvp-header img{height:26px}} .emvp-portrait img[hidden]{display:none}.emvp-logo>span{position:relative;z-index:1}.emvp-portrait span{font-size:clamp(8px,1.05cqw,17px);font-weight:850;letter-spacing:.03em;text-align:center;padding:2px;overflow-wrap:anywhere}.emvp-team{color:var(--team-ink,#101b0d)} ";
    document.head.appendChild(_css);
  }

  /* ── 2. 컴포넌트 HTML 템플릿 */
  var COMPONENT_HTML = "<div class=\"emvp-back\" aria-hidden=\"true\"><svg viewBox=\"0 0 2074 338\" preserveAspectRatio=\"none\"><defs><linearGradient id=\"emvp-ocean\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop stop-color=\"#527b26\" stop-opacity=\".22\"/><stop offset=\".28\" stop-color=\"#a7ef43\"/><stop offset=\".62\" stop-color=\"#75ad37\" stop-opacity=\".65\"/><stop offset=\"1\" stop-color=\"#7b9b36\" stop-opacity=\".85\"/></linearGradient><linearGradient id=\"emvp-top\" x1=\"0\" y1=\"1\" x2=\"1\" y2=\"0\"><stop stop-color=\"#6d9e2a\" stop-opacity=\"0\"/><stop offset=\".31\" stop-color=\"#93d945\" stop-opacity=\".7\"/><stop offset=\".53\" stop-color=\"#d8ffa0\"/><stop offset=\"1\" stop-color=\"#83bb3e\" stop-opacity=\"0\"/></linearGradient><linearGradient id=\"emvp-fade-top\" gradientUnits=\"userSpaceOnUse\" x1=\"0\" x2=\"1500\" y1=\"0\" y2=\"0\"><stop stop-color=\"white\" stop-opacity=\".08\"/><stop offset=\".22\" stop-color=\"white\"/><stop offset=\".75\" stop-color=\"white\"/><stop offset=\"1\" stop-color=\"black\"/></linearGradient><linearGradient id=\"emvp-fade-left\" gradientUnits=\"userSpaceOnUse\" x1=\"0\" x2=\"1170\" y1=\"0\" y2=\"0\"><stop stop-color=\"white\"/><stop offset=\".69\" stop-color=\"white\"/><stop offset=\"1\" stop-color=\"black\"/></linearGradient><linearGradient id=\"emvp-fade-right\" gradientUnits=\"userSpaceOnUse\" x1=\"1180\" x2=\"2074\" y1=\"0\" y2=\"0\"><stop stop-color=\"black\"/><stop offset=\".35\" stop-color=\"white\"/><stop offset=\"1\" stop-color=\"white\"/></linearGradient><mask id=\"emvp-mask-top\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\" width=\"2074\" height=\"338\"><rect width=\"2074\" height=\"338\" fill=\"url(#emvp-fade-top)\"/></mask><mask id=\"emvp-mask-left\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\" width=\"2074\" height=\"338\"><rect width=\"2074\" height=\"338\" fill=\"url(#emvp-fade-left)\"/></mask><mask id=\"emvp-mask-right\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\" width=\"2074\" height=\"338\"><rect width=\"2074\" height=\"338\" fill=\"url(#emvp-fade-right)\"/></mask><pattern id=\"emvp-dots\" width=\"13\" height=\"13\" patternUnits=\"userSpaceOnUse\"><circle cx=\"2\" cy=\"2\" r=\"1.25\" fill=\"#a0d85e\" opacity=\".33\"/></pattern><pattern id=\"emvp-hex\" width=\"48\" height=\"42\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 21L12 0H36L48 21 36 42H12Z\" stroke=\"#629b38\" fill=\"none\" stroke-width=\".8\" opacity=\".28\"/></pattern></defs><g opacity=\".6\"><path d=\"M35 102H234V206H35ZM360 48H506V127H360ZM1370 275H1547V327H1370Z\" fill=\"url(#emvp-dots)\"/><path d=\"M1910 15H2074V137H1910Z\" fill=\"url(#emvp-hex)\"/></g><g class=\"emvp-wave\" data-wave=\"top\" mask=\"url(#emvp-mask-top)\" fill=\"none\" stroke=\"url(#emvp-top)\"></g><g class=\"emvp-wave\" data-wave=\"left\" mask=\"url(#emvp-mask-left)\" fill=\"none\" stroke=\"url(#emvp-ocean)\"></g><g class=\"emvp-wave\" data-wave=\"right\" mask=\"url(#emvp-mask-right)\" fill=\"none\" stroke=\"url(#emvp-ocean)\"></g><g fill=\"none\" stroke=\"#9cdd51\" stroke-width=\"1\" opacity=\".45\"><path d=\"M20 65H381L422 24H510M725 307H910L927 321H1072M1184 296H1352L1393 253H1510M1590 31H1669L1690 50H1794L1823 14H1954M1766 320H1865L1879 308H1985\"/><path d=\"M1490 56H1516L1544 29H1614M1250 309H1356L1400 268H1462M0 76H18\" opacity=\".6\"/></g><g fill=\"none\" stroke=\"#c8fa88\" stroke-width=\"2.2\" stroke-linecap=\"round\"><path class=\"emvp-signal\" d=\"M20 65H381L422 24H510\"/><path class=\"emvp-signal s2\" d=\"M725 307H910L927 321H1072\"/><path class=\"emvp-signal s3\" d=\"M1184 296H1352L1393 253H1510\"/><path class=\"emvp-signal s4\" d=\"M1590 31H1669L1690 50H1794L1823 14H1954\"/><path class=\"emvp-signal s5\" d=\"M1766 320H1865L1879 308H1985\"/></g><g fill=\"#b0ed64\" opacity=\".7\"><circle cx=\"20\" cy=\"65\" r=\"2\"/><circle cx=\"510\" cy=\"24\" r=\"2\"/><circle cx=\"910\" cy=\"307\" r=\"2.5\"/><circle cx=\"1393\" cy=\"253\" r=\"2\"/><circle cx=\"1510\" cy=\"253\" r=\"2\"/><circle cx=\"1669\" cy=\"31\" r=\"2\"/><circle cx=\"1954\" cy=\"14\" r=\"2\"/></g><g fill=\"#86c34d\" opacity=\".65\"><path d=\"M37 310h5v7h-5zM47 310h8v7h-8zM60 310h4v7h-4zM1998 313h7v6h-7zM2014 298h5v21h-5zM2032 289h7v30h-7zM1053 309h2v12h-2zM1063 300h2v21h-2zM1073 306h2v15h-2zM1083 294h2v27h-2z\"/></g></svg></div><div class=\"emvp-header\"><img data-field=\"leagueLogo\" alt=\"VCT EMEA\" hidden><span class=\"emvp-league-fallback\" data-field=\"leagueFallback\">VCT<br>EMEA</span><span>MATCH MVP</span></div><div class=\"emvp-body\"><div class=\"emvp-winner\"><div class=\"emvp-logo\"><svg class=\"emvp-radar\" viewBox=\"0 0 220 220\" aria-hidden=\"true\"><circle cx=\"110\" cy=\"110\" r=\"102\" fill=\"#101d10\" fill-opacity=\".45\" stroke=\"#598b2b\" stroke-width=\".9\"/><circle cx=\"110\" cy=\"110\" r=\"94\" stroke=\"#8dcc46\" stroke-width=\"1\" fill=\"none\" stroke-dasharray=\"2 4\"/><circle cx=\"110\" cy=\"110\" r=\"86\" stroke=\"#416b24\" stroke-width=\"1\" fill=\"none\"/><circle cx=\"110\" cy=\"110\" r=\"66\" stroke=\"#5d8a36\" stroke-dasharray=\"2 5\" fill=\"none\" opacity=\".7\"/><path d=\"M110 12V28M110 192V208M12 110H28M192 110H208\" stroke=\"#d8ffa0\" stroke-width=\"1.2\"/><path d=\"M10 37V25H22M198 25H210V37M210 183V195H198M22 195H10V183\" stroke=\"#b5f45c\" fill=\"none\" stroke-width=\"2\"/><g class=\"emvp-radar-spin\"><path d=\"M110 110L110 19A91 91 0 0 1 186 60Z\" fill=\"#9ce34b\" opacity=\".12\"/><path d=\"M110 110V19\" stroke=\"#c8fa88\" stroke-width=\"1\" opacity=\".6\"/><circle cx=\"110\" cy=\"110\" r=\"100\" stroke=\"#c3f97b\" fill=\"none\" stroke-width=\"2\" stroke-dasharray=\"46 120 15 447\"/><circle cx=\"110\" cy=\"110\" r=\"92\" fill=\"none\" stroke=\"#c3f97b\" stroke-width=\"2.6\" stroke-dasharray=\"60 518\"/></g><circle class=\"emvp-radar-pulse\" cx=\"110\" cy=\"110\" r=\"55\" fill=\"none\" stroke=\"#c8fa88\" stroke-width=\"1.3\"/></svg><img data-field=\"logo\" alt=\"\" hidden><span data-field=\"logoFallback\"></span></div><div class=\"emvp-ident\"><div class=\"emvp-name\" data-field=\"name\"></div><div class=\"emvp-team\" data-field=\"team\"></div></div></div><div class=\"emvp-average emvp-div\"><span class=\"emvp-label\">AVG ACS <i>///</i></span><strong data-field=\"avg\"></strong><span class=\"emvp-sub\" data-field=\"maps\"></span></div><div class=\"emvp-agent emvp-div\"><div class=\"emvp-portrait\"><img data-field=\"portrait\" alt=\"\" hidden><span data-field=\"portraitFallback\">\u2013</span></div><div class=\"emvp-agent-info\"><span class=\"emvp-label\">BEST AGENT <i>///</i></span><strong data-field=\"agent\"></strong><span class=\"emvp-map\" data-field=\"bestMap\"></span></div></div><div class=\"emvp-kda emvp-div\"><span class=\"emvp-label\">K / D / A</span><strong data-field=\"kda\"></strong></div><div class=\"emvp-peak emvp-div\"><span class=\"emvp-label\">PEAK ACS <i>///</i></span><strong data-field=\"peak\"></strong></div></div>";

  /* ── 3. EMEA 컴포넌트 함수 */
// Pure computation: finished series, winning team, arithmetic mean across maps played.
function calculateEMEAMatchMVP(data){
  if(!data || data.completed===false || !Array.isArray(data.maps) || !Array.isArray(data.players) || !Number.isInteger(data.bestOf))return null;
  const wins=new Map();for(const map of data.maps){if(!map.winner)return null;wins.set(map.winner,(wins.get(map.winner)||0)+1)}
  const teams=[...wins].sort((a,b)=>b[1]-a[1]);if(!teams.length||teams[0][1]<Math.floor(data.bestOf/2)+1||teams[0][1]===teams[1]?.[1])return null;
  const winner=teams[0][0], groups=new Map(), validMaps=new Set(data.maps.map(m=>m.name));
  for(const p of data.players){if(p.team!==winner||!validMaps.has(p.map))continue;if(!Number.isFinite(p.acs)||!p.agent||![p.k,p.d,p.a].every(Number.isFinite))return null;const key=p.id??p.name;if(!groups.has(key))groups.set(key,[]);const list=groups.get(key);if(list.some(r=>r.map===p.map))return null;list.push(p)}
  // Validate that each finished map has 5 winning-team player records.
  for(const map of validMaps){if([...groups.values()].flat().filter(p=>p.map===map).length!==5)return null}
  const ranking=[...groups.values()].map(records=>({name:records[0].name,team:winner,records,avg:records.reduce((sum,p)=>sum+p.acs,0)/records.length,best:[...records].sort((a,b)=>b.acs-a.acs)[0]})).sort((a,b)=>b.avg-a.avg||b.best.acs-a.best.acs||b.records.reduce((s,r)=>s+r.k,0)-a.records.reduce((s,r)=>s+r.k,0)||a.records.reduce((s,r)=>s+r.d,0)-b.records.reduce((s,r)=>s+r.d,0)||a.name.localeCompare(b.name));return ranking[0]||null;
}
function mountEMEAMatchMVP(root,data,options={}){
 if(root._emvpFrame)cancelAnimationFrame(root._emvpFrame);root._emvpFrame=0;const m=calculateEMEAMatchMVP(data);root.hidden=!m;if(root._nameObserver){root._nameObserver.disconnect();root._nameObserver=null;}if(!m){if(root._waveCleanup)root._waveCleanup();return null;}
 const field=n=>root.querySelector(`[data-field="${n}"]`), text=(n,v)=>field(n).textContent=v;
 text('team',m.team.toUpperCase());text('name',m.name);text('avg',m.avg.toFixed(1));text('maps',`${m.records.length} ${m.records.length===1?"MAP":"MAPS"} PLAYED`);text('bestMap',m.best.map.toUpperCase());text('agent',m.best.agent.toUpperCase());text('kda',`${m.best.k} / ${m.best.d} / ${m.best.a}`);text('peak',m.best.acs);
 if(options.teamColor)root.style.setProperty('--team',options.teamColor);else root.style.removeProperty('--team');
 const image=(key,fallback,url,alt)=>{let el=field(key),fb=field(fallback);el.onerror=()=>{el.hidden=true;fb.hidden=false};el.hidden=!url;fb.hidden=!!url;if(url){el.src=url;el.alt=alt}else el.removeAttribute('src')};
 text('logoFallback',m.team.slice(0,3).toUpperCase());text('portraitFallback',m.best.agent.toUpperCase());const c=document.createElement('canvas').getContext('2d');c.fillStyle='#c8fa88';c.fillStyle=options.teamColor||'#c8fa88';const rgb=c.fillStyle.match(/^#([0-9a-f]{6})$/i);if(rgb){const v=rgb[1].match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);root.style.setProperty('--team-ink',.2126*v[0]+.7152*v[1]+.0722*v[2]>.179?'#101b0d':'#ffffff')}else root.style.removeProperty('--team-ink');image('logo','logoFallback',options.teamLogo,m.team);image('portrait','portraitFallback',options.agentImage?.(m.best.agent),m.best.agent);image('leagueLogo','leagueFallback',options.leagueLogo,'VCT EMEA');
 fitEMEAName(root,m.name);root._nameObserver=new ResizeObserver(()=>fitEMEAName(root,m.name));root._nameObserver.observe(root);document.fonts?.ready.then(()=>{if(root.isConnected&&root._nameObserver)fitEMEAName(root,root._emvpName)});
 const animate=options.motion!==false&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 root.classList.toggle('fx-off',!animate); startEMEAWaves(root,animate);root.classList.remove('enter');void root.offsetWidth;root.classList.add('enter');
 if(root._emvpFrame)cancelAnimationFrame(root._emvpFrame);
 if(animate){const avg=field('avg'),peak=field('peak'),start=performance.now();avg.textContent='0.0';peak.textContent='0';const ease=t=>1-Math.pow(1-t,3);const tick=now=>{const progress=(delay,duration)=>ease(Math.max(0,Math.min(1,(now-start-delay)/duration)));avg.textContent=(m.avg*progress(720,850)).toFixed(1);peak.textContent=Math.round(m.best.acs*progress(940,750));if(now-start<1690)root._emvpFrame=requestAnimationFrame(tick);else root._emvpFrame=0;};root._emvpFrame=requestAnimationFrame(tick)}
 return m;
}

// Curves are drawn as editable vector paths, not an image or a video.
function startEMEAWaves(root,motion){
 if(root._waveCleanup)root._waveCleanup();
 const ns='http://www.w3.org/2000/svg'; const groups=[...root.querySelectorAll('[data-wave]')];
 const sets=groups.map(g=>{g.replaceChildren(); const kind=g.dataset.wave;const count=kind==='top'?34:32;return {kind,paths:Array.from({length:count},(_,i)=>{let path=document.createElementNS(ns,'path');path.setAttribute('stroke-width',i%7===0?'1.5':'.84');path.setAttribute('opacity',(.36+.54*Math.sin(Math.PI*(i+1)/(count+1))).toFixed(2));g.append(path);return path;})}});
 const gauss=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
 function draw(t){for(const {kind,paths} of sets){const phase=t*.65;for(let i=0;i<paths.length;i++){let q=(i/(paths.length-1)-.5),d='';let from=kind==='right'?1180:-80,to=kind==='top'?1500:kind==='left'?1170:2150;for(let x=from;x<=to;x+=20){let y;if(kind==='top'){y=108-99*gauss(x,740,340)+46*gauss(x,70,275)-65*gauss(x,1110,490)+11*Math.sin(x/142-phase)*gauss(x,680,480)+q*(12+61*gauss(x,510,270)+43*gauss(x,1050,390));}else if(kind==='left'){y=324-47*gauss(x,610,215)+46*gauss(x,260,185)+11*Math.sin(x/105-phase)*gauss(x,550,540)+q*(13+92*gauss(x,45,260)+52*gauss(x,625,235));}else{y=354-79*gauss(x,1640,215)-104*gauss(x,2140,245)+10*Math.sin(x/105+phase)*gauss(x,1850,490)+q*(12+87*gauss(x,1745,340)+64*gauss(x,2110,190));}d+=(d?'L':'M')+x+' '+y.toFixed(1);}paths[i].setAttribute('d',d);}}}
 draw(0);if(!motion)return;
 let raf=0,last=0,active=true,start=performance.now();const tick=now=>{if(!root.isConnected){cleanup();return;}if(now-last>=33){draw((now-start)/1000);last=now;}raf=requestAnimationFrame(tick);};
 function sync(){const run=active&&!document.hidden;if(run&&!raf)raf=requestAnimationFrame(tick);else if(!run&&raf){cancelAnimationFrame(raf);raf=0;}}
 const observer=new IntersectionObserver(entries=>{active=entries[0].isIntersecting;sync()});observer.observe(root);document.addEventListener('visibilitychange',sync);function cleanup(){cancelAnimationFrame(raf);raf=0;observer.disconnect();document.removeEventListener('visibilitychange',sync);}root._waveCleanup=cleanup;sync();
}

function fitEMEAName(root,name){
 root._emvpName=name;const el=root.querySelector('[data-field="name"]');if(!el||root.hidden||!name)return;
 const ident=el.parentElement;el.style.fontSize='';el.textContent=name;const style=getComputedStyle(el),base=parseFloat(style.fontSize),w=el.clientWidth*.94;if(!w||!base)return;
 const probe=document.createElement('span');Object.assign(probe.style,{position:'absolute',visibility:'hidden',whiteSpace:'nowrap',width:'max-content',maxWidth:'none',fontSize:base+'px',pointerEvents:'none'});el.append(probe);
 const measure=s=>{probe.textContent=s;return probe.getBoundingClientRect().width;};const full=measure(name);let lines=[name],font=Math.min(base,base*w/Math.max(1,full));
 if(full/w>1.4){const chars=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(name),x=>x.segment):Array.from(name);let candidates=[];for(let i=1;i<chars.length;i++){const a=chars.slice(0,i).join('').trim(),b=chars.slice(i).join('').trim();if(!a||!b)continue;const wa=measure(a),wb=measure(b);candidates.push({lines:[a,b],max:Math.max(wa,wb),diff:Math.abs(wa-wb),natural:/\s/.test(chars[i-1])||/\s/.test(chars[i])});}let natural=candidates.filter(c=>c.natural);const choose=arr=>arr.sort((a,b)=>a.max-b.max||a.diff-b.diff)[0];let best=choose(candidates),word=choose(natural);if(word&&best&&word.max<=best.max*1.18)best=word;if(best){lines=best.lines;font=Math.min(base,base*w/Math.max(1,best.max));}}
 probe.remove();el.replaceChildren(...lines.map(s=>{const span=document.createElement('span');span.textContent=s;return span;}));el.setAttribute('aria-label',name);el.style.fontSize=font+'px';
 // Reserve a fixed vertical budget aligned to the radar and team tag.
 const logo=root.querySelector('.emvp-logo'),tag=ident.querySelector('.emvp-team');const height=Math.max(24,logo.clientHeight-tag.offsetHeight-8);for(let i=0;i<14;i++){const overflow=[...el.children].some(s=>s.scrollWidth>el.clientWidth*.97)||el.offsetHeight>height;if(!overflow)break;font*=.95;el.style.fontSize=font+'px';}
}


  /* ── 4. 데이터 어댑터 */
  function buildMVPInput() {
    var _maps = window.maps;
    var _scoreState = window.scoreState;
    if (!_maps || !_scoreState || !window.MATCH_TEAM_A || !window.MATCH_TEAM_B) return null;

    var bo = window.currentBo || 3;

    var scoreAEl = document.getElementById('score-a');
    var scoreBEl = document.getElementById('score-b');
    var scoreA = parseInt(scoreAEl ? scoreAEl.value : '') || 0;
    var scoreB = parseInt(scoreBEl ? scoreBEl.value : '') || 0;

    if (bo === 1 && scoreA + scoreB === 0) {
      var ss1 = _scoreState.m1;
      var rA = ss1 ? (parseInt(ss1.l) || 0) : 0;
      var rB = ss1 ? (parseInt(ss1.r) || 0) : 0;
      if (rA + rB > 0) { scoreA = rA > rB ? 1 : 0; scoreB = rB > rA ? 1 : 0; }
    }

    var needed = Math.floor(bo / 2) + 1;
    if (scoreA < needed && scoreB < needed) return null;
    if (scoreA === scoreB) return null;

    var mvpMaps = [];
    var mvpPlayers = [];

    for (var i = 0; i < _maps.length; i++) {
      var m = _maps[i];
      var sid = 'm' + (i + 1);
      var ss = _scoreState[sid];
      var aScore = ss ? parseInt(ss.l) : NaN;
      var bScore = ss ? parseInt(ss.r) : NaN;
      if ((isNaN(aScore) || isNaN(bScore)) && m.rtState && m.rtState.stats) {
        aScore = parseInt(m.rtState.stats.aScore);
        bScore = parseInt(m.rtState.stats.bScore);
      }
      var roundOk = !isNaN(aScore) && !isNaN(bScore) && aScore + bScore > 0;
      var hasData = m.players && m.players.some(function(p) { return parseFloat(p.acs) > 0; });
      if (!roundOk && !hasData) continue;

      var mapWinner = roundOk
        ? (aScore > bScore ? window.MATCH_TEAM_A : (bScore > aScore ? window.MATCH_TEAM_B : null))
        : null;
      if (roundOk && !mapWinner) continue;

      var nameEl = document.getElementById('m' + (i + 1) + '-sb-map-name');
      var mapName = nameEl && nameEl.textContent && nameEl.textContent.trim() !== '-' && nameEl.textContent.trim() !== ''
        ? nameEl.textContent.trim() : ('Map ' + (i + 1));

      mvpMaps.push({ name: mapName, winner: mapWinner });

      var _mapN = i;
      m.players.forEach(function(p) {
        var teamName = p.side === 'a' ? window.MATCH_TEAM_A : window.MATCH_TEAM_B;
        mvpPlayers.push({
          id: teamName + '\x00' + (p.name || ''),
          name: p.name || '',
          team: teamName,
          map: mapName,
          agent: p.agent || '',
          k: parseFloat(p.k),
          d: parseFloat(p.d),
          a: parseFloat(p.a),
          acs: parseFloat(p.acs),
        });
      });
    }

    if (!mvpMaps.length) return null;
    return { completed: true, bestOf: bo, maps: mvpMaps, players: mvpPlayers };
  }

  /* ── 5. 갱신 로직 */
  var _root = null;
  var _lastMvpKey = '';
  var _timerId = 0;

  function _doRefresh() {
    _timerId = 0;
    if (!_root) return;

    var data = buildMVPInput();

    var winnerName = '';
    var winnerLogo = '';
    var winnerColor = '';
    if (data) {
      var wc = {};
      data.maps.forEach(function(m) { wc[m.winner] = (wc[m.winner] || 0) + 1; });
      var sorted = Object.keys(wc).sort(function(a, b) { return wc[b] - wc[a]; });
      winnerName = sorted[0] || '';
      if (winnerName === window.MATCH_TEAM_A) {
        winnerLogo = window.TEAM_A_LOGO || '';
        winnerColor = window.TEAM_A_COLOR || '';
      } else if (winnerName === window.MATCH_TEAM_B) {
        winnerLogo = window.TEAM_B_LOGO || '';
        winnerColor = window.TEAM_B_COLOR || '';
      }
    }

    var mvpKey = data ? JSON.stringify({ maps: data.maps, players: data.players.filter(function(p) { return p.team === winnerName; }) }) : '';
    var changed = mvpKey !== _lastMvpKey;
    _lastMvpKey = mvpKey;

    if (!changed && !_root.hidden) return;

    mountEMEAMatchMVP(_root, data, {
      teamLogo: winnerLogo,
      teamColor: winnerColor,
      leagueLogo: '../assets/vct-emea2027.svg',
      agentImage: function(agentName) {
        try {
          var _map = (typeof agentImages !== 'undefined') ? agentImages : null;
          return _map && _map[agentName];
        } catch (e) { return null; }
      },
      motion: changed,
    });
  }

  function _schedule() {
    if (_timerId) clearTimeout(_timerId);
    _timerId = setTimeout(_doRefresh, 80);
  }

  /* ── 6. 공개 API */
  window.initEMEAMatchMVP = function(rootEl) {
    if (!rootEl) return;
    _root = rootEl;

    if (!rootEl.querySelector('[data-field="name"]')) {
      rootEl.innerHTML = COMPONENT_HTML;
    }

    if (typeof window.renderMap === 'function' && !window.renderMap._emvpPatched) {
      var orig = window.renderMap;
      window.renderMap = function() {
        orig.apply(this, arguments);
        _schedule();
      };
      window.renderMap._emvpPatched = true;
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

  window.refreshEMEAMatchMVP = _schedule;

})();
