/* 관리자 화면 — VCT-Upcoming-Admin-v5 admin.js를 사이트 로그인·API에 맞게 수정 */
window.startUpcomingAdmin=async()=>{
const {readLogo,openTeamPicker}=VCTTeamPicker;
const $=id=>document.getElementById(id),{mount,colors,kst,crest,el}=Upcoming;
const auth=()=>({Authorization:'Bearer '+(localStorage.getItem('vct_auth_token')||'')});
const types=['Kickoff','Cups','Open Qualifier','LCQ','Masters','Champions','Event Match','기타'];
for(const t of types)$('type').add(new Option(t,t));
for(const r of Object.keys(colors))$('region').add(new Option(r,r));
let rows=[],editing=null;
let rev=0,busy=false;
$('manage').disabled=true;
try{
 const r=await fetch('/api/upcoming/all',{cache:'no-store',headers:auth()});
 if(!r.ok)throw Error(r.status===401||r.status===403?'로그인이 만료되었어요. 로그아웃 후 다시 로그인해 주세요.':'');
 const result=await r.json();rows=result.rows;rev=result.rev;$('manage').disabled=false
}catch(e){$('notice').textContent=e.message||'관리 일정을 불러오지 못했습니다. 새로고침해 주세요.';return}
const widget=mount($('upcoming'),rows);
const eventLogos=new Map(),logos=new Map(),norm=s=>s.trim().toLowerCase();
const preset=new Set(Object.values(KICKOFF_TEAMS).flatMap(g=>Object.values(g).flat()).map(t=>norm(t.name)).concat('tbd'));
function refreshTeams(){
 eventLogos.clear();$('events').replaceChildren();
 for(const m of rows){
  const k=norm(m.event);
  if(!eventLogos.has(k))$('events').append(new Option(m.event,m.event));
  eventLogos.set(k,m.eventLogo||eventLogos.get(k)||'')
 }
 /* 직접 입력했던 팀은 다음에도 고를 수 있게 모아 둔다 */
 logos.clear();
 for(const m of rows)for(const t of m.teams){
  const k=norm(t.name);
  if(!preset.has(k))logos.set(k,{name:t.name,logo:t.logo||logos.get(k)?.logo||''})
 }
}
async function commit(updated){
 if(busy)return false;
 busy=true;$('save').disabled=true;
 try{
  const res=await fetch('/api/upcoming',{method:'PUT',headers:{'Content-Type':'application/json',...auth()},body:JSON.stringify({rev,rows:updated})});
  if(!res.ok)throw Error(res.status===409?'다른 창에서 수정했습니다. 새로고침 후 다시 시도하세요.':res.status===413?'일정 용량을 초과했습니다. 지난 경기를 정리해 주세요.':res.status===401||res.status===403?'로그인이 만료되었어요. 다시 로그인해 주세요.':'저장 실패. 입력값을 확인하세요.');
  rev=(await res.json()).rev
 }catch(e){$('error').textContent=e.message;$('error').scrollIntoView({block:'center'});return false}
 finally{busy=false;$('save').disabled=false}
 rows=updated;render();return true
}
function button(text,fn){let b=el('button','',text);b.type='button';b.onclick=fn;return b}
let initialized=false, pending=0;function eventLogoField(){
 const root=el('div','side'),name=el('input',''),file=el('input','');
 name.required=true;name.maxLength=65;name.id='eventName';name.placeholder='예) Masters Seoul';name.setAttribute('list','events');name.setAttribute('aria-label','대회명');
 file.type='file';file.hidden=true;file.accept='image/png,image/jpeg,image/webp';
 let chosen,token=0,manual=false;
 /* 기타만 직접 올리고, 나머지는 선택한 대회의 로고 */
 const value=()=>$('type').value==='기타'?chosen??eventLogos.get(norm(name.value))??'':VCTLogos.logo(picked());
 const paint=()=>{root.firstChild.replaceWith(crest(name.value,value()));if(initialized)preview(true)};
 name.oninput=()=>{token++;if(!manual)chosen=undefined;paint()};
 const upload=button('대회 로고 ↑',()=>file.click()),remove=button('×',()=>{token++;manual=false;chosen='';paint()});remove.title='로고 제거';
 root.append(crest('',''),name,upload,remove,file);$('eventRow').append(root);
 file.onchange=async()=>{
  const f=file.files[0];if(!f)return;
  file.value='';const seq=++token;pending++;
  try{const data=await readLogo(f);if(seq!==token)return;manual=true;chosen=data;paint();$('error').textContent=''}
  catch{$('error').textContent='8MB 이하 PNG, JPG, WebP 파일을 선택하세요.'}finally{pending--}
 };
 let auto='';
 function refresh(){
  const custom=$('type').value==='기타',next=VCTLogos.eventName(picked());
  if(!name.value||name.value===auto)name.value=next;
  auto=next;
  upload.hidden=remove.hidden=!custom;root.classList.toggle('auto',!custom);
  $('logoHint').textContent=custom?'대회 로고를 직접 올릴 수 있습니다.':'로고는 선택한 대회에 맞춰 자동으로 들어갑니다.';
  root.firstChild.replaceWith(crest(name.value,value()))
 }
 return {get:()=>({name:name.value.trim(),logo:value()}),refresh,set(t){manual=false;token++;name.value=t?.name||'';chosen=t?.logo;auto=VCTLogos.eventName(picked());refresh()}}
}
function teamField(letter){
 const root=el('div','side team-side');let team={name:'',logo:''};
 const pick=button('',()=>openTeamPicker({title:'팀 '+letter+' 선택',current:team.name,custom:[...logos.values()],onSelect(t){set(t);$('error').textContent='';$('feedback').textContent='';preview(true);pick.focus()}}));
 pick.className='team-pick';
 const remove=button('×',()=>{set(null);preview(true)});remove.title='팀 지우기';
 function set(t){
  team={name:t?.name||'',logo:t?.logo||''};
  pick.replaceChildren(el('span','team-pick-name'+(team.name?'':' empty-name'),team.name||'팀 '+letter+' 선택'),el('span','team-pick-go','▾'));
  root.firstChild.replaceWith(crest(team.name,team.logo));
 }
 root.append(crest('',''),pick,remove);$('sides').append(root);set(null);
 return {get:()=>({...team}),set}
}
const picked=()=>({type:$('type').value,region:$('region').value,sub:$('sub').value});
const LEAGUES=['Pacific','EMEA','Americas','China'],FIXED={Masters:'Masters',Champions:'Champions','Event Match':'Event'};
/* 대회 유형에 따라 고를 수 있는 지역과 세부 선택(Qualifier / Event Match)을 바꾼다 */
function syncFields(){
 const type=$('type').value,region=$('region'),was=region.value;
 const list=FIXED[type]?[FIXED[type]]:type==='기타'?Object.keys(colors):LEAGUES;
 region.replaceChildren(...list.map(r=>new Option(r,r)));
 region.value=list.includes(was)?was:list[0];
 $('regionField').hidden=!!FIXED[type];
 const sub=$('sub'),old=sub.value;
 const items=type==='Open Qualifier'?VCTLogos.qualifiers[region.value]:type==='Event Match'?VCTLogos.events:[];
 sub.replaceChildren(...items.map(x=>new Option(x[1],x[0])));
 if(items.some(x=>x[0]===old))sub.value=old;
 $('subField').hidden=!items.length;
 $('subLabel').textContent=type==='Event Match'?'Event Match 선택':region.value+' Qualifier 선택'
}
const eventField=eventLogoField(),sides=['A','B'].map(teamField);
let draft=false;const syncPicks=globalThis.setupVctPickers?.({logos,eventLogos});
function readScore(){
 const a=$('scoreA').value,b=$('scoreB').value;
 return $('state').value==='done'&&a!==''&&b!==''?[Number(a),Number(b)]:undefined
}
function syncScore(){
 $('scoreField').hidden=$('state').value!=='done';
 sides.forEach((s,i)=>$(i?'nameB':'nameA').textContent=s.get().name||(i?'팀 B':'팀 A'))
}
function values(){
 return {start:Date.parse($('when').value+'+09:00'),teams:sides.map(s=>s.get()),event:eventField.get().name,eventLogo:eventField.get().logo,sub:$('sub').value,stage:$('stage').value.trim(),status:$('state').value,score:readScore(),region:$('region').value,type:$('type').value,format:$('format').value}
}
function preview(mode){
 syncScore();
 draft=mode;
 $('publicView').setAttribute('aria-pressed',String(!draft));$('draftView').setAttribute('aria-pressed',String(draft));
 if(!draft){widget.update(rows);$('caption').textContent='UPCOMING은 진행 중·예정 5경기, COMPLETE는 최근 끝난 5경기가 표시됩니다.';return}
 const m=values();
 m.event=m.event||m.type;m.stage=m.stage||'경기 단계';
 m.teams.forEach((t,i)=>{if(!t.name)t.name=i?'TEAM B':'TEAM A'});
 widget.show(m.status==='done'?'done':'next');widget.update([m]);
 $('caption').textContent=m.status||m.start>Date.now()?'등록 전 미리보기 · 첫 경기 크기로 표시됩니다.':'미래의 일시를 고르거나 상태를 선택하세요.'
}
function edit(m,copy=false){
 initialized=false;editing=copy?null:m?.id??null;$('editor').reset();$('error').textContent='';$('feedback').textContent='';
 $('when').value=kst(copy?Math.max(m.start+7200000,Date.now()+3600000):m?.start??Math.ceil((Date.now()+1800000)/1800000)*1800000);
 if(m)$('type').value=m.type;
 syncFields();
 if(m){$('region').value=m.region;syncFields();if(m.sub)$('sub').value=m.sub;$('format').value=m.format;$('stage').value=m.stage}
 $('state').value=m&&!copy?m.status||'':'';
 $('scoreA').value=m&&!copy?m.score?.[0]??'':'';$('scoreB').value=m&&!copy?m.score?.[1]??'':'';syncScore();
 eventField.set(m?{name:m.event,logo:m.eventLogo}:null);sides.forEach((s,i)=>s.set(m?.teams[i]));
 $('mode').textContent=editing?'경기 수정':copy?'복사한 경기 추가':'경기 추가';
 $('save').textContent=editing?'수정 저장':'＋ 경기 등록';$('cancel').hidden=!editing;initialized=true;syncPicks?.();preview(!!m)
}
function openRecord(m,copy=false){edit(m,copy);$('mode').scrollIntoView({block:'center',behavior:'smooth'})}
function render(){
 refreshTeams();preview(false);
 list()
}
async function setStatus(m,status){
 const next={...m,status};
 delete next.endedAt;delete next.score;
 if(await commit(rows.map(x=>x===m?next:x))){
  if(editing===m.id)edit();
  $('feedback').textContent=m.teams.map(t=>t.name).join(' vs ')+' · '+{live:'진행 중으로 바꿨습니다.','':'상태를 자동으로 되돌렸습니다.'}[status]
 }
}
function list(){
 const now=Date.now(),shown=[...Upcoming.next(rows,now)],q=norm($('find').value),filter=$('status').value;
 $('list').replaceChildren();let count=0;
 for(const m of [...rows].sort((a,b)=>a.start-b.start)){
  const real=Upcoming.state(m,now),state=real!=='wait'?real:shown.includes(m)?'show':'wait';
  if(filter&&filter!=='all'&&filter!==state)continue;
  if(!norm([m.event,m.type,m.stage,...m.teams.map(t=>t.name)].join(' ')).includes(q))continue;
  count++;
 const item=el('div','record'),info=el('div','info',m.teams.map(t=>t.name).join(m.status==='done'&&m.score?' '+m.score.join(' : ')+' ':' vs '));
  info.append(el('small','',m.event+' · '+m.stage+' · '+m.format));
  const actions=el('div','buttons');
  if(m.status!=='done'){
   if(state!=='live')actions.append(button('진행 중',()=>setStatus(m,'live')));
   actions.append(button('종료',()=>{openRecord(m);$('state').value='done';syncPicks?.();preview(true);$('scoreA').focus({preventScroll:true});$('feedback').textContent='스코어를 입력하고 저장하면 COMPLETE로 넘어갑니다.'}))
  }
  if(m.status)actions.append(button('되돌리기',()=>setStatus(m,'')));
  actions.append(button('수정',()=>openRecord(m)),button('복사',()=>openRecord(m,true)),button('삭제',async()=>{
    if(confirm(info.firstChild?.textContent+' 경기를 삭제할까요?')&&await commit(rows.filter(x=>x!==m))){
     if(editing===m.id)edit();$('feedback').textContent='경기를 삭제했습니다.'
    }
  }));
  item.append(el('span','badge '+state,{live:'진행 중',done:'종료',show:'공개 중',wait:'대기 중'}[state]),el('time','',kst(m.start).replace('T',' ')),Upcoming.eventMark(m),info,actions);
  $('list').append(item)
 }
 $('count').textContent=count+' / '+rows.length;
 if(!count)$('list').append(el('div','empty',rows.length?'조건에 맞는 경기가 없습니다.':'등록된 일정이 없습니다.'))
}
for(const id of ['type','region','sub'])$(id).addEventListener('input',()=>{syncFields();eventField.refresh();syncPicks?.();preview(true)});
$('state').addEventListener('input',()=>{syncScore();preview(true)});
$('editor').oninput=()=>{if(initialized){$('feedback').textContent='';$('error').textContent='';preview(true)}};
$('editor').onsubmit=async e=>{
 e.preventDefault();if(pending)return $('error').textContent='로고 처리 후 다시 등록하세요.';
 const m=values();m.id=editing||String(Date.now())+'-'+Math.random().toString(36).slice(2,9);
 const before=rows.find(x=>x.id===editing);
 /* 지난 시각은 상태를 고른 경우나, 이미 등록된 일시를 그대로 둘 때만 */
 if(!Number.isFinite(m.start)||(!m.status&&m.start<=Date.now()&&before?.start!==m.start))return $('error').textContent='현재보다 늦은 한국 시간을 입력하거나 상태를 선택하세요.';
 if(m.status==='done')m.endedAt=before?.endedAt||(before?Date.now():Math.min(m.start,Date.now()));
 if(!m.event||!m.stage||m.teams.some(x=>!x.name))return $('error').textContent='대회명과 단계, 양 팀 이름을 모두 입력하세요.';
 if(m.status==='done'){
  const filled=[$('scoreA').value,$('scoreB').value].filter(v=>v!=='').length;
  if(filled===1||(m.score&&!m.score.every(n=>Number.isInteger(n)&&n>=0&&n<=9)))return $('error').textContent='스코어는 양 팀 모두 0~9 사이의 숫자로 입력하세요.'
 }
 const verb=editing?'수정':'등록';
 if(await commit([...rows.filter(x=>x.id!==editing),m])){
  edit();const rank=Upcoming.next(rows,Date.now()).indexOf(m);
  $('feedback').textContent=m.teams.map(t=>t.name).join(' vs ')+' '+verb+' 완료 · '+(m.status==='done'?'COMPLETE에 표시':rank<0?'대기 중 (상위 5경기 진입 시 공개)':(rank+1)+'번째 공개 경기')
 }
};
$('publicView').onclick=()=>preview(false);$('draftView').onclick=()=>preview(true);
$('manage').onclick=()=>edit();$('cancel').onclick=()=>edit();
$('find').oninput=list;$('status').onchange=list;
$('export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}));a.download='matches.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
$('save').disabled=false;render();edit();
let last=Upcoming.next(rows,Date.now()).map(m=>m.id+Upcoming.state(m,Date.now())).join(',');
setInterval(()=>{const fresh=Upcoming.next(rows,Date.now()).map(m=>m.id+Upcoming.state(m,Date.now())).join(',');if(fresh!==last){last=fresh;list()}},1000)
};
