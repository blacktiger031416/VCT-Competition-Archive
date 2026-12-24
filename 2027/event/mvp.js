function calculateEventMatchMVP(data){const result=EventMatchData.aggregate(data);if(!result)return null;const team=result.teams.find(t=>t.id===result.winner),p=team.players[0];if(!p)return null;return {...p,team:team.name,teamId:team.id,teamTag:team.tag,teamColor:team.color,teamLogo:team.logo,best:[...p.records].sort((a,b)=>b.acs-a.acs)[0]};}
function mountEventMatchMVP(root,data,options={}){
 if(root._evmvpFrame)cancelAnimationFrame(root._evmvpFrame);root._evmvpFrame=0;const m=calculateEventMatchMVP(data);root.hidden=!m;if(root._nameObserver){root._nameObserver.disconnect();root._nameObserver=null;}if(!m){if(root._waveCleanup)root._waveCleanup();return null;}
 scopeEventSVG(root);
 const field=n=>root.querySelector(`[data-field="${n}"]`), text=(n,v)=>field(n).textContent=v;
 text('team',m.team.toUpperCase());text('name',m.name);text('avg',Math.round(m.avg));text('maps',`${m.records.length} ${m.records.length===1?"MAP":"MAPS"} PLAYED`);text('bestMap',m.best.map.toUpperCase());text('agent',m.best.agent.toUpperCase());text('kda',`${m.best.k} / ${m.best.d} / ${m.best.a}`);text('peak',m.best.acs);
 if((options.teamColor||m.teamColor))root.style.setProperty('--team',(options.teamColor||m.teamColor));else root.style.removeProperty('--team');
 const image=(key,fallback,url,alt)=>{let el=field(key),fb=field(fallback);el.onerror=()=>{el.hidden=true;fb.hidden=false};el.hidden=!url;fb.hidden=!!url;if(url){el.src=url;el.alt=alt}else el.removeAttribute('src')};
 text('logoFallback',m.teamTag.toUpperCase());text('portraitFallback',m.best.agent.toUpperCase());const c=document.createElement('canvas').getContext('2d');c.fillStyle='#f1f3f5';c.fillStyle=(options.teamColor||m.teamColor)||'#f1f3f5';const rgb=c.fillStyle.match(/^#([0-9a-f]{6})$/i);if(rgb){const v=rgb[1].match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);root.style.setProperty('--team-ink',.2126*v[0]+.7152*v[1]+.0722*v[2]>.179?'#101216':'#ffffff')}else root.style.removeProperty('--team-ink');image('logo','logoFallback',(options.teamLogo||m.teamLogo),m.team);image('portrait','portraitFallback',options.agentImage?.(m.best.agent),m.best.agent);image('eventLogo','eventFallback',options.eventLogo,'Event');
 text('team',m.team.toUpperCase());const fit=()=>window.MVPTextFit.fitAllFields(root,m.name,'evmvp');fit();root._nameObserver=new ResizeObserver(fit);root._nameObserver.observe(root);document.fonts?.ready.then(()=>{if(root.isConnected&&root._nameObserver)fit()});
 const animate=options.motion!==false&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 root.classList.toggle('fx-off',!animate); startEventWaves(root,animate);root.classList.remove('enter');void root.offsetWidth;root.classList.add('enter');
 if(root._evmvpFrame)cancelAnimationFrame(root._evmvpFrame);
 if(animate){const avg=field('avg'),peak=field('peak'),start=performance.now();avg.textContent='0';peak.textContent='0';const ease=t=>1-Math.pow(1-t,3);const tick=now=>{const progress=(delay,duration)=>ease(Math.max(0,Math.min(1,(now-start-delay)/duration)));avg.textContent=Math.round(m.avg*progress(720,850));peak.textContent=Math.round(m.best.acs*progress(940,750));if(now-start<1690)root._evmvpFrame=requestAnimationFrame(tick);else{root._evmvpFrame=0;fit();}};root._evmvpFrame=requestAnimationFrame(tick)}
 return m;
}

// Curves are drawn as editable vector paths, not an image or a video.
function startEventWaves(root,motion){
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

function fitEventName(root,name){
 root._evmvpName=name;const el=root.querySelector('[data-field="name"]');if(!el||root.hidden||!name)return;
 const ident=el.parentElement;el.style.fontSize='';el.textContent=name;const style=getComputedStyle(el),base=parseFloat(style.fontSize),w=el.clientWidth*.94;if(!w||!base)return;
 const probe=document.createElement('span');Object.assign(probe.style,{position:'absolute',visibility:'hidden',whiteSpace:'nowrap',width:'max-content',maxWidth:'none',fontSize:base+'px',pointerEvents:'none'});el.append(probe);
 const measure=s=>{probe.textContent=s;return probe.getBoundingClientRect().width;};const full=measure(name);let lines=[name],font=Math.min(base,base*w/Math.max(1,full));
 if(full/w>1.4){const chars=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(name),x=>x.segment):Array.from(name);let candidates=[];for(let i=1;i<chars.length;i++){const a=chars.slice(0,i).join('').trim(),b=chars.slice(i).join('').trim();if(!a||!b)continue;const wa=measure(a),wb=measure(b);candidates.push({lines:[a,b],max:Math.max(wa,wb),diff:Math.abs(wa-wb),natural:/\s/.test(chars[i-1])||/\s/.test(chars[i])});}let natural=candidates.filter(c=>c.natural);const choose=arr=>arr.sort((a,b)=>a.max-b.max||a.diff-b.diff)[0];let best=choose(candidates),word=choose(natural);if(word&&best&&word.max<=best.max*1.18)best=word;if(best){lines=best.lines;font=Math.min(base,base*w/Math.max(1,best.max));}}
 probe.remove();el.replaceChildren(...lines.map(s=>{const span=document.createElement('span');span.textContent=s;return span;}));el.setAttribute('aria-label',name);el.style.fontSize=font+'px';
 // Reserve a fixed vertical budget aligned to the radar and team tag.
 const logo=root.querySelector('.evmvp-logo'),tag=ident.querySelector('.evmvp-team');const height=Math.max(24,logo.clientHeight-tag.offsetHeight-8);for(let i=0;i<14;i++){const overflow=[...el.children].some(s=>s.scrollWidth>el.clientWidth*.97)||el.offsetHeight>height;if(!overflow)break;font*=.95;el.style.fontSize=font+'px';}
}
