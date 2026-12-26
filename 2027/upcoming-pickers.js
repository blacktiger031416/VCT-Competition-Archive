function setupVctPickers({logos,eventLogos}){
 const {el,colors,crest}=Upcoming;
 const menu=el('div','vct-menu');
 menu.id='vct-options';menu.setAttribute('role','listbox');menu.hidden=true;document.body.append(menu);
 let active=null,options=[],index=-1,serial=0;
 const controls=[];
 const norm=v=>v.trim().toLowerCase();
 const names={type:'대회 유형',sub:'세부 선택',state:'상태',region:'지역 / 테마',format:'경기 방식',status:'일정 상태',stage:'경기 단계',eventName:'대회명'};
 function close(){
  if(!active)return;
  active.box.setAttribute('aria-expanded','false');active.box.removeAttribute('aria-activedescendant');
  active=null;menu.hidden=true;menu.replaceChildren();index=-1
 }
 function position(){
  if(!active)return;
  const r=active.box.getBoundingClientRect(),v=window.visualViewport;
  const y=v?.offsetTop||0,x=v?.offsetLeft||0,h=v?.height||innerHeight,w=v?.width||innerWidth;
  if(r.bottom<=y||r.top>y+h){close();return}
  const width=Math.min(w-16,Math.max(r.width,active.id==='status'?142:202));
  const below=y+h-r.bottom-14,above=r.top-y-14,up=below<Math.min(options.length*40+12,340)&&above>below;
  Object.assign(menu.style,{width:width+'px',left:Math.max(x+8,Math.min(r.left,x+w-width-8))+'px',maxHeight:Math.max(60,Math.min(340,up?above:below))+'px'});
  menu.style.top=(up?r.top-menu.offsetHeight-6:r.bottom+6)+'px'
 }
 function highlight(i){
  if(!active)return;
  index=i;
  for(const [k,node] of Array.from(menu.children).entries())node.classList.toggle('pointed',k===i);
  const row=menu.children[i];
  if(!row){active.box.removeAttribute('aria-activedescendant');return}
  active.box.setAttribute('aria-activedescendant',row.id);
  if(row.offsetTop<menu.scrollTop)menu.scrollTop=row.offsetTop;
  if(row.offsetTop+row.offsetHeight>menu.scrollTop+menu.clientHeight)menu.scrollTop=row.offsetTop+row.offsetHeight-menu.clientHeight
 }
 function choose(i){
  if(!active||!options[i])return;
  const {source,box}=active;source.value=options[i].value;close();
  source.dispatchEvent(new Event('input',{bubbles:true}));source.dispatchEvent(new Event('change',{bubbles:true}));
  box.focus({preventScroll:true})
 }
 function open(c,filter=false){
  close();
  options=Array.from(c.pool.options).filter(o=>!filter||norm(o.value).includes(norm(c.source.value)));
  if(!options.length)return;
  active=c;menu.setAttribute('aria-label',c.name);c.box.setAttribute('aria-expanded','true');
  const current=options.findIndex(o=>o.value===c.source.value);
  options.forEach((o,i)=>{
   const item=el('div','vct-option');item.id='vct-opt-'+(++serial);item.setAttribute('role','option');item.setAttribute('aria-selected',String(i===current));
   c.draw(item,o);item.onpointermove=e=>{if(e.pointerType==='mouse'&&i!==index)highlight(i)};
   item.onclick=()=>choose(i);menu.append(item)
  });
  menu.hidden=false;menu.scrollTop=0;position();highlight(current)
 }
 menu.onmousedown=e=>e.preventDefault();
 document.addEventListener('pointerdown',e=>{if(active&&!menu.contains(e.target)&&!active.box.contains(e.target))close()},true);
 document.addEventListener('focusin',e=>{if(active&&active.box!==e.target&&!menu.contains(e.target))close()});
 window.addEventListener('resize',position);
 window.addEventListener('scroll',e=>{if(e.target!==menu)position()},true);
 window.visualViewport?.addEventListener('resize',position);
 window.visualViewport?.addEventListener('scroll',position);
 for(const source of document.querySelectorAll('#admin select,#admin input[list]')){
  const isSelect=source.tagName==='SELECT',pool=isSelect?source:source.list;
  if(!pool)continue;
  const id=source.id||pool.id,name=names[id]||source.placeholder;
  const box=isSelect?el('button','vct-pick'):source;
  if(isSelect){
   source.hidden=true;source.style.display='none';box.type='button';source.after(box);box.id='pick-'+id;if(source.parentElement.tagName==='LABEL')source.parentElement.htmlFor=box.id;
  }else{
   source.removeAttribute('list');box.autocomplete='off';box.setAttribute('aria-autocomplete','list');
   box.classList.add('vct-lookup')
  }
  box.setAttribute('role','combobox');box.setAttribute('aria-controls',menu.id);box.setAttribute('aria-expanded','false');
  box.setAttribute('aria-haspopup','listbox');box.setAttribute('aria-label',name);
  const c={id,box,name,source,pool,draw(node,o){
   const v=o.value;
   if(id==='region'||id==='status'||id==='state'){
    const dot=el('span','vct-dot');dot.style.color=colors[v]||({all:'#acbed2',show:'#68efbc',wait:'#ffc471',live:'#ff5266',done:'#8291a4','':'#acbed2'})[v];node.append(dot)
   }else if(id==='type'||id==='sub'){
    const region=document.getElementById('region').value;
    /* OQ는 권역 로고, Event Match는 고른(없으면 첫) 대회 로고 */
    const url=id==='type'?(v==='Event Match'?VCTLogos.logo({type:v,sub:document.getElementById('sub').value})||VCTLogos.events[0][2]
      :VCTLogos.logo({type:v==='Open Qualifier'?'Kickoff':v,region:VCTLogos.league[region]?region:'Pacific'}))
     :VCTLogos.logo({type:document.getElementById('type').value,region,sub:v});
    const mark=el('span','pick-logo');
    if(url){const img=new Image();img.alt='';img.src=url;mark.append(img)}
    node.append(mark)
   }
   else if(id==='teams'||id==='events')node.append(crest(v,(id==='teams'?logos:eventLogos).get(norm(v))));
   node.append(el('span','vct-value',o.text||v))
  },sync(){
   if(!isSelect)return;
   box.replaceChildren();const o=pool.selectedOptions[0];if(o)c.draw(box,o)
  }};
  controls.push(c);c.sync();
  box.addEventListener('click',()=>active===c?close():open(c));
  if(!isSelect)source.addEventListener('input',e=>{if(e.isTrusted&&!e.isComposing)open(c,true)});
  source.addEventListener('change',c.sync);
  let query='',last=0;
  box.addEventListener('keydown',e=>{
   const k=e.key;if(e.isComposing)return;
   if(k==='Tab'||k==='Escape'){if(active===c&&k==='Escape')e.preventDefault();close();return}
   if(k==='ArrowDown'||k==='ArrowUp'){
    e.preventDefault();if(active!==c){open(c);if(active&&index<0)highlight(k==='ArrowDown'?0:options.length-1);return}
    highlight(index<0?(k==='ArrowDown'?0:options.length-1):(index+(k==='ArrowDown'?1:-1)+options.length)%options.length);return
   }
   if(isSelect&&active===c&&(k==='Home'||k==='End')){e.preventDefault();highlight(k==='Home'?0:options.length-1);return}
   if(k==='Enter'||(k===' '&&isSelect)){
    if(active===c){e.preventDefault();if(index>=0)choose(index);else close()}
    else if(isSelect){e.preventDefault();open(c)}
   }else if(isSelect&&k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    e.preventDefault();if(active!==c)open(c);
    const now=Date.now();query=(now-last>700?'':query)+k.toLowerCase();last=now;
    const i=options.findIndex(o=>norm(o.text).startsWith(query));if(i>=0)highlight(i)
   }
  })
 }
 return ()=>{close();controls.forEach(c=>c.sync())}
}
