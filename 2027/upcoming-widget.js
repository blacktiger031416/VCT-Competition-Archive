const Upcoming=(()=>{
 const colors={Pacific:'#52dbf4',Americas:'#ffa958',EMEA:'#adeb70',China:'#ff5b71',Masters:'#bf9aff',Champions:'#ffda80',Event:'#f4f8ff'};
 const pad=n=>String(n).padStart(2,'0');
 const kst=t=>new Date(t+32400000).toISOString().slice(0,16);
 const date=t=>kst(t).slice(5,10).replace('-','.')+' ('+'일월화수목금토'[new Date(t+32400000).getUTCDay()]+')';
 const clock=t=>kst(t).slice(11);
 /* 상태: done(Admin이 종료 처리) · live(Admin 지정 또는 시작 시간이 지남) · wait */
 const state=(m,now)=>m.status==='done'?'done':m.status==='live'||m.start<=now?'live':'wait';
 const next=(rows,now)=>rows.filter(x=>x.status!=='done').sort((a,b)=>(state(b,now)==='live')-(state(a,now)==='live')||a.start-b.start).slice(0,5);
 const finished=rows=>rows.filter(x=>x.status==='done').sort((a,b)=>(b.endedAt||b.start)-(a.endedAt||a.start)).slice(0,5);
 const label=(m,now,hero)=>{const st=state(m,now);return st==='done'?'종료':st==='live'?'● 진행 중':left(m.start-now,hero)};
 function left(ms,hero){
  const s=Math.ceil(ms/1000),d=Math.floor(s/86400),h=Math.floor(s/3600)%24,m=Math.floor(s/60)%60;
  if(hero)return 'T−'+(d?d+'d ':'')+[h,m,s%60].map(pad).join(':');
  return d?d+'일 '+h+'시간 후':h?h+'시간 '+m+'분 후':m?m+'분 후':'1분 이내';
 }
 function el(tag,cls,value){let node=document.createElement(tag);node.className=cls;if(value!=null)node.textContent=value;return node}
 function crest(name,url){
  const n=el('span','crest'),fallback=()=>n.replaceChildren(document.createTextNode(name.slice(0,2).toUpperCase()||'?'));
  if(url){const img=new Image();img.alt='';img.onerror=fallback;img.src=url;n.append(img)}else fallback();
  return n
 }
 // Original category symbols. Uploaded artwork takes priority.
 const symbols={
  Kickoff:'M3 5h23L15 20l9 1L8 37l5-13H4l8-13H3z M28 5h9L24 18h-6z',
  Cups:'M8 4h24v9q0 11-10 14v5h8v4H10v-4h8v-5Q8 24 8 13z M2 6h4v9l4 6Q2 20 2 10z M38 6h-4v9l-4 6Q38 20 38 10z',
  'Open Qualifier':'M2 19 20 2l18 17h-8L20 10 10 19z M6 26l14-13 14 13h-8l-6-6-6 6z M14 32l6-6 6 6-6 6z',
  LCQ:'M3 4h10l14 13-5 5z M37 36H27L13 23l5-5z M3 36V26l8-7 5 5z M37 4v10l-8 7-5-5z',
  Masters:'M20 1l6 13 13 6-13 6-6 13-6-13-13-6 13-6z M20 13l-6 7 6 7 6-7z M4 4l9 2-7 7z M36 4l-2 9-7-7z M4 36l2-9 7 7z M36 36l-9-2 7-7z',
  Champions:'M1 7l12 10 7-14 7 14L39 7l-6 21H7z M9 31h22l-2 5H11z M20 15l-4 6 4 5 4-5z',
  other:'M20 1l18 19-18 19L2 20z M20 9L10 20l10 11 10-11z M20 14l5 6-5 6-5-6z'
 };
 function eventMark(m){
  const n=el('span','event-mark');n.title=m.event;n.style.setProperty('--r',colors[m.region]||colors.Event);
  const fallback=()=>{n.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+(Object.hasOwn(symbols,m.type)?symbols[m.type]:symbols.other)+'"/></svg>'};
  const src=(m.type==='기타'?'':VCTLogos.logo(m))||m.eventLogo;
  if(src){const img=new Image();img.alt=m.event+' 로고';img.onerror=fallback;img.src=src;n.append(img)}else fallback();
  return n
 }
 function waves(){
  const field=el('div','waves');
  let paths='';
  for(let i=0;i<20;i++){
   const y=i*3.2;
   paths+='<path d="M-10 '+(10+y)+' C75 '+(169-y)+' 155 '+(-30+y)+' 247 72 S414 '+(175-y*2)+' 510 '+(7+y)+'" opacity="'+(.12+i%6*.046)+'"/>';
  }
  field.innerHTML='<svg viewBox="0 0 500 150" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width=".75" aria-hidden="true">'+paths+'<path class="flow" d="M-10 39 C75 140 155 -1 247 72 S414 117 510 36" stroke-width="2" stroke-dasharray="4 36 1 81"/></svg>';
  return field
 }
 function mount(root,initial=[]){
  let rows=initial,previous=null,timers=[],tab='next';
  const bar=el('div','bar'),nowText=el('span',''),body=el('div','');
  const tabs=el('div','tabs'),buttons=[['next','UPCOMING'],['done','COMPLETE']].map(([id,text])=>{
   const b=el('button','tab',text);b.type='button';b.dataset.tab=id;b.onclick=()=>show(id);tabs.append(b);return b
  });
  function show(id){tab=id;previous=null;tick()}
  bar.append(tabs,nowText);root.replaceChildren(bar,body);
  function tick(){
   const now=Date.now(),matches=tab==='done'?finished(rows):next(rows,now),key=matches.map(m=>state(m,now)).join();
   for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
   nowText.textContent='KST '+clock(now);
   if(!previous||previous.key!==key||previous.length!==matches.length||matches.some((m,i)=>m!==previous[i])){
    previous=matches;previous.key=key;timers=[];body.replaceChildren();
    if(!matches.length)body.append(el('div','empty',tab==='done'?'끝난 경기가 없습니다.':'예정된 경기가 없습니다.'));
    matches.forEach((m,i)=>{
     const score=state(m,now)==='done'&&Array.isArray(m.score)?m.score:null;
     const result=k=>score&&score[0]!==score[1]?(score[k]>score[1-k]?' is-win':' is-lose'):'';
     const card=el('article',(i?'match':'match hero')+' is-'+state(m,now)),meta=el('div','meta');
     card.style.setProperty('--r',colors[m.region]||colors.Event);
     const event=m.type==='기타'||m.type==='Event Match'||m.event.toLowerCase().includes(m.type.toLowerCase())?m.event:m.type+' · '+m.event;
     const title=el('div','event-text');
     title.append(el('b','',event),el('span','',m.stage));
     meta.append(title,el('i','',m.format));
     card.append(eventMark(m),meta);
     const pair=m.teams.map((team,k)=>{let row=el('div','team'+result(k));row.append(crest(team.name,team.logo),el('span','',team.name));if(score&&i)row.append(el('b','pts',score[k]));return row});
     const timer=el(i?'em':'span',i?'':'remain');timers.push(timer);
     if(!i){
      const versus=el('div','vs'),bottom=el('div','bottom');
      versus.append(waves(),pair[0],el('div',score?'versus has-score':'versus',score?score[0]+' : '+score[1]:'VS'),pair[1]);
      const stamp=el('div','stamp');stamp.append(el('span','',date(m.start)),el('strong','',clock(m.start)));
      bottom.append(stamp,timer);
      card.append(versus,bottom)
     }else{
      const line=el('div','line'),teams=el('div','roster'),time=el('div','time');
      teams.append(...pair);time.append(el('span','',date(m.start)),el('strong','',clock(m.start)),timer);
      line.append(teams,time);card.append(line)
     }
     card.title=kst(m.start).replace('T',' ')+' KST · '+m.region;
     body.append(card)
    })
   }
   matches.forEach((m,i)=>timers[i].textContent=label(m,now,i===0))
  }
  tick();const interval=setInterval(tick,1000);document.addEventListener('visibilitychange',tick);
  return {show,update(data){rows=data;previous=null;tick()},destroy(){clearInterval(interval);document.removeEventListener('visibilitychange',tick);root.replaceChildren()}}
 }
 return {mount,colors,kst,state,next,crest,left,el,eventMark}
})();
if(typeof module!=='undefined')module.exports=Upcoming;
