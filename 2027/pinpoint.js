/* VCT Archive — Pinpoint overlay. No dependencies. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.VCTPinpoint=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const palette={Americas:'#FFAA55',EMEA:'#B1E66D',Pacific:'#66D9F4',China:'#FF6673',Masters:'#B39BFF',Champions:'#E8CE85',Events:'#E9EFF7',Neutral:'#C6D2DF'};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const color=p=>/^#[0-9a-f]{6}$/i.test(p.color||'')?p.color:palette[p.region]||palette.Neutral;
function pointSegment(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)}
const orient=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
function intersects(a,b,c,d){return orient(a,b,c)*orient(a,b,d)<-1e-6&&orient(c,d,a)*orient(c,d,b)<-1e-6}
function rectHit(p,r,pad=0){return p.x>=r.x-pad&&p.x<=r.x+r.width+pad&&p.y>=r.y-pad&&p.y<=r.y+r.height+pad}
function segRect(a,b,r){let p={x:r.x,y:r.y},q={x:r.x+r.width,y:r.y},s={x:r.x+r.width,y:r.y+r.height},t={x:r.x,y:r.y+r.height};return rectHit(a,r)||rectHit(b,r)||[[p,q],[q,s],[s,t],[t,p]].some(([c,d])=>intersects(a,b,c,d))}
function circularRoute(anchor,center,r,kind='elbow',rx=r){
 const dx=center.x-anchor.x,dy=center.y-anchor.y,L=Math.hypot(dx,dy);
 if(Math.abs(dx)<=rx+6&&Math.abs(dy)<=r*.35+6)return null;   // anchor under the panel
 if(L<=r*.35+6)return null;
 if(kind==='straight'||Math.abs(dx)<5||Math.abs(dy)<5)return [anchor,{x:center.x,y:center.y}];
 // One bend; diagonal section and a short orthogonal terminal. Radius is subtracted from last segment.
 const ax=Math.abs(dx),ay=Math.abs(dy),signX=Math.sign(dx),signY=Math.sign(dy);
 let bend,end;
 if(ay>=ax+r+8){bend={x:center.x,y:anchor.y+signY*ax};end={x:center.x,y:center.y-signY*r}}
 else if(ax>=ay+rx+8){bend={x:anchor.x+signX*ay,y:center.y};end={x:center.x-signX*r,y:center.y}}
 else return circularRoute(anchor,center,r,'straight',rx);
 return [anchor,bend,end]
}
// The panel grows sideways with its text (half = half width in 120x42 panel units). The leader meets its actual polygon edge.
const MIN_HALF=57,MAX_HALF=150,TINY_PAD=45;
const tinyCode=(p,city)=>String(p.code||city.slice(0,3));
let ruler=null;
function textWidth(str,size,space,weight){
 if(ruler===null)ruler=typeof document!=='undefined'?document.createElement('canvas').getContext('2d'):false;
 if(!ruler)return str.length*(size*.68+space);
 ruler.font=`${weight} ${size}px Arial,Helvetica,sans-serif`;
 return ruler.measureText(str).width+str.length*space;
}
function labels(p){
 return {city:String(p.city||p.title||p.code||p.id).toUpperCase(),detail:String(p.subtitle||p.region||'').toUpperCase()}
}
function panelHalf(p,r){
 const {city,detail}=labels(p),icon=safeImage(p.icon);
 // small panels show one large code only; widen for it instead of squeezing
 if(r<37)return clamp(Math.ceil(((icon?TINY_PAD:8)+textWidth(tinyCode(p,city),26,1,900)+11)/2),MIN_HALF,MAX_HALF);
 const pad=icon?39:8;
 // right side: 11 units beside the city, 34 beside the subtitle (LED marks)
 const need=pad+Math.max(textWidth(city,17,.3,900)+11,textWidth(detail,8,1.1,700)+34);
 return clamp(Math.ceil(need/2),MIN_HALF,MAX_HALF);
}
function panelVertices(r,half=MIN_HALF){const k=r/60;return [[-half,-21],[half,-21],[half,11],[half-10,21],[-half,21]].map(([x,y])=>({x:x*k,y:y*k}))}
function panelEdge(center,from,r,half){
 const d={x:from.x-center.x,y:from.y-center.y}, vs=panelVertices(r,half), cross=(a,b)=>a.x*b.y-a.y*b.x;
 let best=Infinity;
 for(let i=0;i<vs.length;i++){
  const a=vs[i],b=vs[(i+1)%vs.length],e={x:b.x-a.x,y:b.y-a.y},den=cross(d,e);
  if(Math.abs(den)<1e-9)continue;
  const t=cross(a,e)/den,u=cross(a,d)/den;
  if(t>=0&&u>=-1e-7&&u<=1+1e-7)best=Math.min(best,t);
 }
 if(!Number.isFinite(best))throw new Error('Panel edge not found');
 return {x:center.x+d.x*best,y:center.y+d.y*best}
}
function route(anchor,center,r,kind='elbow',half=MIN_HALF){
 const line=circularRoute(anchor,center,r,kind,half*r/60);
 if(!line)return null;
 line[line.length-1]=panelEdge(center,line[line.length-2],r,half);
 return line
}
function layout(points,opts={}){
 const width=Number(opts.width),height=Number(opts.height);
 if(!(width>0&&height>0))throw new Error('width and height must be positive');
 const radius=clamp(Number(opts.radius)||60,18,74),gap=Number(opts.gap)||12,margin=radius+9;
 const halfH=radius*22/60,box=(c,rx,pad=0)=>({x:c.x-rx-pad,y:c.y-halfH-pad,width:2*(rx+pad),height:2*(halfH+pad)});
 const overlap=(a,b)=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;
 const excludes=(opts.excludes||[]).filter(r=>Number.isFinite(r.x)&&Number.isFinite(r.y)&&r.width>=0&&r.height>=0);
 const anchors=points.filter(p=>valid(p.anchor)&&p.anchor.x>=0&&p.anchor.x<=width&&p.anchor.y>=0&&p.anchor.y<=height);
 const dirs=[-90,-45,-135,0,180,45,135,90];const placed=[],warnings=[];
 // Fixed offsets first, then dense clusters, then stable ID order.
 const density=p=>anchors.filter(q=>q!==p&&distance(q.anchor,p.anchor)<radius*5).length;
 const ordered=[...anchors].sort((a,b)=>Number(valid(b.offset))-Number(valid(a.offset))||density(b)-density(a)||String(a.id).localeCompare(String(b.id)));
 for(const pin of ordered){
  const a=pin.anchor,candidates=[],half=panelHalf(pin,radius),rx=half*radius/60,marginX=rx+9;
  const add=(x,y,rank,manual=false)=>{if(valid({x,y})&&x>=marginX&&x<=width-marginX&&y>=margin&&y<=height-margin)candidates.push({x,y,rank,manual})};
  if(valid(pin.offset))add(a.x+pin.offset.x,a.y+pin.offset.y,-100,true);
  for(let ring=0;ring<6;ring++)for(let i=0;i<dirs.length;i++){
   const d=radius+36+ring*32,ang=dirs[i]*Math.PI/180;
   add(a.x+Math.cos(ang)*(d+rx-radius),a.y+Math.sin(ang)*d,ring*16+i*1.7);
  }
  // A whole-stage search is intentionally a last resort for tightly packed markers.
  for(let y=margin;y<=height-margin;y+=radius+gap)for(let x=marginX;x<=width-marginX;x+=radius+gap)add(x,y,120+distance(a,{x,y})/10);
  let best=null;
  for(const c of candidates){
   const line=route(a,c,radius,pin.lineStyle||opts.lineStyle,half);if(!line)continue;
   const seg=line.slice(1).map((p,i)=>[line[i],p]);let hard=0,soft=0;
   const mine=box(c,rx);
   if(excludes.some(r=>overlap(box(c,rx,5),r)))hard+=1;
   hard+=anchors.filter(q=>q!==pin&&rectHit(q.anchor,mine,14)).length;
   hard+=placed.filter(q=>overlap(box(c,rx,gap/2),box(q.center,q.rx,gap/2))).length;
   for(const [u,v] of seg){
    hard+=excludes.filter(r=>segRect(u,v,r)).length;
    hard+=placed.filter(q=>segRect(u,v,box(q.center,q.rx,4))).length;
    soft+=anchors.filter(q=>q!==pin&&distance(q.anchor,a)>1&&pointSegment(q.anchor,u,v)<7).length*25;
    for(const q of placed)for(let k=1;k<q.line.length;k++)if(intersects(u,v,q.line[k-1],q.line[k]))soft+=80;
   }
   for(const q of placed)for(let k=1;k<q.line.length;k++)if(segRect(q.line[k-1],q.line[k],box(c,rx,4)))hard++;
   const score=hard*100000+soft+c.rank+distance(a,c)*.13;
   if(!best||score<best.score)best={center:{x:c.x,y:c.y},line,score,hard,manual:c.manual};
   if(!hard&&!soft&&c.rank===0)break; if(c.manual&&hard===0){best={center:{x:c.x,y:c.y},line,score,hard,manual:true};break}
  }
  if(!best||best.hard){warnings.push({id:pin.id,reason:'No clear badge position; provide a separate accessible list or enlarge the map.'});continue}
  placed.push({...pin,...best,radius,half,rx,color:color(pin)});
 }
 // Keep source order for keyboard navigation.
 const order=new Map(points.map((p,i)=>[p.id,i]));placed.sort((a,b)=>order.get(a.id)-order.get(b.id));
 return {placed,warnings,radius};
}
function safeImage(s){if(typeof s!=='string')return '';if(/^data:image\/(png|webp|jpeg|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(s))return s;if(/^(https?:\/\/|\.?\.?\/)?[\w%./~@+?=&:#-]+$/i.test(s)&&!/^javascript:|^data:|^vbscript:/i.test(s))return s;return ''}
let serial=0;
// hover radar: sweep trail, ripples, tick dial and counter-rotating arcs with orbiting dots
const polar=(r,deg)=>{const a=deg*Math.PI/180;return `${+(Math.cos(a)*r).toFixed(2)} ${+(Math.sin(a)*r).toFixed(2)}`};
const SWEEP=Array.from({length:9},(_,i)=>`<path d="M0 0L${polar(23,-10*(i+1))}A23 23 0 0 1 ${polar(23,-10*i)}Z" opacity="${(.5*(1-i/9)**1.6).toFixed(3)}"/>`).join('');
const arcs=(r,starts,len)=>starts.map(s=>`M${polar(r,s)}A${r} ${r} 0 0 1 ${polar(r,s+len)}`).join('');
function lockOn(col){return `<g class="vp-lock" fill="none" stroke="${col}" stroke-linecap="round">
  <g class="vp-sweep" stroke="none" fill="${col}">${SWEEP}<path d="M0 0L${polar(23,0)}" stroke="white" stroke-width=".9"/></g>
  <circle r="19" class="vp-ripple" stroke-width="1.2"/><circle r="19" class="vp-ripple vp-late" stroke="white" stroke-width=".7"/>
  <circle r="23.5" stroke-width=".9"/>
  <circle r="27" class="vp-dial" stroke-width="3.2" stroke-linecap="butt" pathLength="180" stroke-dasharray=".7 3.8" opacity=".75"/>
  <g class="vp-orbit"><path d="${arcs(32,[10,130,250],78)}" stroke-width="1.6"/>${[109,229,349].map(d=>`<circle cx="${polar(32,d).split(' ')[0]}" cy="${polar(32,d).split(' ')[1]}" r="1.8" fill="white" stroke="${col}" stroke-width=".8"/>`).join('')}</g>
  <g class="vp-orbit vp-back" opacity=".6"><path d="${arcs(36.5,[0,180],46)}" stroke-width=".8"/></g></g>`}
// the hover radar on its own, for the zoomed country view (styled by pinpoint.css)
function radarMarkup(col,key){return `<g class="vp-wire is-hover" style="--s:${col};--f:0s;--t:0s"><defs><radialGradient id="${key}halo"><stop stop-color="${col}" stop-opacity=".46"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><g class="vp-radar"><circle r="34" fill="url(#${key}halo)"/>
 <g stroke="${col}" fill="none"><circle r="8" opacity=".6"/><circle r="10" class="vp-wave"/></g><circle r="4" fill="${col}"/><circle r="2" fill="white"/>${lockOn(col)}</g></g>`}
function markup(result,selected=''){
 const wires=[],panels=[],uid='sig'+(++serial)+'-';
 for(const [i,p] of result.placed.entries()){
  const a=p.anchor,c=p.center,r=p.radius,col=p.color,key=uid+i,icon=safeImage(p.icon),tiny=r<37,
  {city,detail}=labels(p),label=tiny?tinyCode(p,city):city,
  size=tiny?32:26,
  H=p.half||MIN_HALF,left=icon?(tiny?TINY_PAD:39)-H:8-H,
  line=p.line.map((v,j)=>(j?'L':'M')+v.x+' '+v.y).join(' '),end=p.line.at(-1),
  timing=`--s:${col};--t:${Math.min(i*.09,.58)}s;--f:-${i*.73}s`, active=p.id===selected?' is-active':'';
  const outline=`M${-H} -21H${H}V11L${H-10} 21H${-H}Z`;
  const type=(str,y,size,space,fill,weight,room=H-11-left)=>`<text x="${left}" y="${y}" font-family="Arial,Helvetica,sans-serif" font-size="${size}" letter-spacing="${space}" font-weight="${weight}" fill="${fill}" textLength="${Math.min(room,Math.max(12,textWidth(str,size,space,weight)))}" lengthAdjust="spacingAndGlyphs">${esc(str)}</text>`;
  wires.push(`<g style="${timing}" class="vp-wire${active}" data-wire="${esc(p.id)}">
  <defs><radialGradient id="${key}halo"><stop stop-color="${col}" stop-opacity=".46"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>
  <linearGradient id="${key}fade"><stop stop-color="${col}" stop-opacity=".24"/><stop offset="1" stop-color="${col}" stop-opacity=".02"/></linearGradient></defs>
  <g fill="none" stroke-linejoin="round"><path d="${line}" stroke="#050b14" stroke-width="3" opacity=".54" class="vp-draw" pathLength="100"/>
  <path d="${line}" stroke="${col}" stroke-width="1.25" class="vp-draw" pathLength="100"/>
  <path d="${line}" stroke="white" stroke-width="2" class="vp-data" pathLength="100"/></g>
  <g transform="translate(${a.x} ${a.y})"><g class="vp-radar"><circle r="25" fill="url(#${key}halo)" class="vp-halo"/>
  <g stroke="${col}" fill="none"><circle r="8" opacity=".6"/><circle r="10" class="vp-wave"/><circle r="14" stroke-dasharray="14 4 1 3" class="vp-spin"/></g>
  <circle r="4" fill="${col}"/><circle r="2" fill="white"/>
  ${lockOn(col)}</g></g><circle cx="${end.x}" cy="${end.y}" r="2" fill="${col}"/></g>`);
  panels.push(`<g transform="translate(${c.x} ${c.y})" class="vctp-pin${active}" style="${timing}" role="button" tabindex="0" aria-pressed="${!!active}" data-pin="${esc(p.id)}" aria-label="${esc(p.title||p.id)}">
  <title>${esc(p.title||p.id)}</title><rect x="${-H*r/60}" y="-22" width="${2*H*r/60}" height="44" fill="transparent"/>
  <g class="vp-lift"><g transform="scale(${r/60})"><g class="vp-open">
  <path d="${outline}" fill="#07101b" fill-opacity=".94" class="vp-base"/><path d="${outline}" fill="url(#${key}fade)"/>
  <path d="M${-H} -21H${H}M${-H} 21H${H-10}L${H} 11" fill="none" stroke="${col}" opacity=".5" stroke-width=".8"/>
  <path d="M${-H} -21V21" stroke="${col}" stroke-width="3"/>
  <path d="M${-H} 21H${H-10}L${H} 11" fill="none" stroke="${col}" stroke-width="2" pathLength="100" class="vp-run"/>
  <g fill="${col}">${[0,1,2,3,4].map(j=>`<path d="M${H-29+j*5} -16h3l-2 5h-3Z" class="vp-led" style="--j:${j}"/>`).join('')}</g>
  ${icon?`<image href="${esc(icon)}" x="${6-H}" y="${-size/2}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet"/>`:''}
  ${tiny?type(label,9,26,1,'white',900):type(detail,-7,8,1.1,col,700,H-34-left)+type(label,13,17,.3,'#f7fbff',900)}
  </g></g></g></g>`);
 }
 return wires.join('')+panels.join('');
}
function mount(container,initial=[],options={}){
 if(!container)throw new Error('Missing overlay container');
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.classList.add('vctp-overlay');svg.setAttribute('aria-label','Tournament locations');svg.setAttribute('role','group');container.appendChild(svg);
 let pins=initial,opts={...options},selected=null,latest={placed:[],warnings:[]},frame=0;
 function draw(){
  const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const points=pins.map(p=>{let anchor=opts.project?opts.project(p,{width:w,height:h}):{x:p.u*w,y:p.v*h};return {...p,anchor}});
  const excludes=typeof opts.excludes==='function'?opts.excludes({width:w,height:h}):opts.excludes;
  latest=layout(points,{...opts,width:w,height:h,excludes,radius:typeof opts.radius==='function'?opts.radius(w):opts.radius});svg.innerHTML=markup(latest,selected);
  for(const im of svg.querySelectorAll('image')){im.addEventListener('error',()=>{im.remove()},{once:true})}
  opts.onLayout?.(latest);
 }
 function select(id){const p=pins.find(p=>String(p.id)===id);if(!p)return;selected=p.id;for(const el of svg.querySelectorAll('.vctp-pin')){const on=el.dataset.pin===id;el.classList.toggle('is-active',on);el.setAttribute('aria-pressed',String(on))}for(const g of svg.querySelectorAll('[data-wire]'))g.classList.toggle('is-active',g.dataset.wire===id);opts.onSelect?.(p);container.dispatchEvent(new CustomEvent('vct:pin-select',{detail:p,bubbles:true}))}
 svg.addEventListener('click',e=>{const el=e.target.closest?.('[data-pin]');if(el)select(el.dataset.pin)});
 svg.addEventListener('keydown',e=>{const el=e.target.closest?.('[data-pin]');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(el.dataset.pin)}});
 // hovering (or keyboard-focusing) a panel also lights up its radar
 function hover(el,on){if(!el)return;const id=el.dataset.pin;el.classList.toggle('is-hover',on);for(const g of svg.querySelectorAll('[data-wire]'))if(g.dataset.wire===id)g.classList.toggle('is-hover',on)}
 for(const [type,on] of [['pointerover',true],['focusin',true],['pointerout',false],['focusout',false]])svg.addEventListener(type,e=>{
  const el=e.target.closest?.('[data-pin]');if(!el||el.contains(e.relatedTarget))return;
  if(type==='focusin'&&!el.matches(':focus-visible'))return;
  hover(el,on)
 });
 function deselect(){
  selected=null;
  if(svg.contains(document.activeElement))document.activeElement.blur();
  for(const el of svg.querySelectorAll('.vctp-pin')){el.classList.remove('is-active','is-hover');el.setAttribute('aria-pressed','false')}
  for(const g of svg.querySelectorAll('[data-wire]'))g.classList.remove('is-active','is-hover')
 }
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
 const observer=new ResizeObserver(schedule);observer.observe(container);draw();
 return {update(next,newOptions={}){pins=next;opts={...opts,...newOptions};selected=null;draw()},refresh:draw,select:id=>select(String(id)),deselect,pause(on=true){svg.classList.toggle('vctp-paused',on)},getLayout:()=>latest,destroy(){cancelAnimationFrame(frame);observer.disconnect();svg.remove()}};
}
return {palette,layout,route,panelEdge,markup,mount,radarMarkup};
});
