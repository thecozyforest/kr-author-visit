(() => {
 const selector='input, textarea, form';
 const configure=el=>{if(!el.matches(selector))return;el.setAttribute('autocomplete','off');el.spellcheck=false;};
 document.querySelectorAll(selector).forEach(configure);
 new MutationObserver(list=>{for(const item of list)for(const el of item.addedNodes)if(el instanceof Element){configure(el);el.querySelectorAll(selector).forEach(configure);}}).observe(document.body,{childList:true,subtree:true});
 window.addEventListener('pagehide',()=>{document.documentElement.style.visibility='hidden';document.querySelectorAll('textarea,input:not([type=button]):not([type=checkbox])').forEach(el=>{el.value='';});});
 window.addEventListener('pageshow',event=>{if(event.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward')location.reload();});
})();
function selectView(id,move=false){
 const buttons=document.querySelectorAll('nav [data-view-link]');
 const view=document.querySelector('[data-view="'+id+'"]');
 if(!view)return;
 document.querySelectorAll('[data-view]').forEach(v=>v.hidden=v!==view);
 buttons.forEach(b=>{if(b.dataset.viewLink===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 if(move){view.setAttribute('tabindex','-1');view.focus({preventScroll:true});view.scrollIntoView({block:'nearest'});}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-view-link]');if(b)selectView(b.dataset.viewLink,true);});
function teacherPrivacy({key,filename,project}){
 const status=document.getElementById('status');
 document.getElementById('saveFile').onclick=()=>{
   const url=URL.createObjectURL(new Blob([JSON.stringify({type:key,version:1,data:project.read()},null,2)],{type:'application/json'}));
   const a=document.createElement('a');a.download=filename;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);status.textContent='작업 파일을 저장했습니다.';
 };
 const input=document.getElementById('fileInput');
 document.getElementById('openFile').onclick=()=>input.click();
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;
  try{const packet=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
   if(packet.type!==key||packet.version!==1||!project.valid(packet.data))throw Error();
   if(confirm('현재 내용을 선택한 작업 파일로 바꿀까요?')){project.apply(packet.data);status.textContent='작업 파일을 열었습니다.';}
  }catch{status.textContent='이 앱에서 저장한 JSON 파일을 선택해 주세요.';}
  finally{input.value='';}
 };
}
function drawPoster(state){
 const get=id=>document.getElementById(id);
 get('posterTitle').textContent=state.title||'작가와의 만남';get('posterAuthor').textContent=state.author||'초청 작가와 작품';get('posterPlace').textContent=state.venue||'장소 미정';get('posterTime').textContent=state.time||'시각 미정';
 const date=state.date?new Date(state.date+'T12:00:00'):null;
 get('posterDate').textContent=date&&Number.isFinite(date.getTime())?new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',weekday:'short'}).format(date):'날짜 미정';
 const poster=get('poster').cloneNode(true);poster.removeAttribute('id');poster.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));get('posterOutput').replaceChildren(poster);
 const agenda=get('agendaBrief');agenda.replaceChildren();
 const time=state.time?state.time.split(':').map(Number):null;let minute=time?time[0]*60+time[1]:null;
 for(const row of state.agenda){const line=document.createElement('div');line.className='agendaSummary';
 const clock=document.createElement('time'),name=document.createElement('span');clock.textContent=minute===null?'시각 미정':(minute>=1440?'+'+Math.floor(minute/1440)+'일 ':'')+String(Math.floor(minute%1440/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
 name.textContent=row.name+' · '+row.duration+'분';line.append(clock,name);agenda.append(line);
 if(minute!==null)minute+=Number(row.duration)||0;
 }
}
document.getElementById('printPoster').onclick=()=>{document.body.dataset.print='poster';window.print();};

'use strict';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
const copy=v=>JSON.parse(JSON.stringify(v));
(function app(){
const key='gk26.authorvisit.v1';
const initial={title:'한 문장을 고쳐 쓴 이유',author:'가상의 작가와 단편 「기다리는 의자」',date:'',venue:'중2 · 학교 도서관',time:'13:30',booking:'작가 일정 협의 / 행사 전 읽을 원고 준비',before:'7',prepRole:'작품 읽기 모둠',passage:'“의자는 늘 같은 자리에 있었지만 오늘은 먼저 말을 건네는 것 같았다.” (연습용 창작 문장)',after:'2',postRole:'국어 담당 교사',follow:'처음 읽을 때 메모와 작가의 설명을 비교하고, 달리 읽힌 표현을 근거로 감상 한 문장을 다시 쓴다.',questions:[{id:'q1',part:'먼저 말을 건네는 것 같았다',ask:'의자에 앉은 사람의 표정을 보여 주는 대신, 의자가 먼저 말을 건넨다고 쓴 까닭은 무엇인가요?',answer:'',next:'',change:''}],agenda:[{name:'장면 낭독과 첫인사',duration:5,role:'학생 사회자'},{name:'작품을 쓴 과정 듣기',duration:12,role:'초청 작가'},{name:'학생 질문과 답변',duration:20,role:'질문 모둠'},{name:'답을 듣고 되묻기',duration:5,role:'기록 모둠'},{name:'한 문장 정리와 맺음말',duration:3,role:'학생 사회자'}]};
let s=copy(initial);
const fields=['title','author','date','venue','time','booking','before','prepRole','passage','after','postRole','follow'];
const qfs=[['part','작품 속 대목'],['ask','작가에게 할 질문'],['answer','들으며 남긴 답 메모'],['next','답에서 생긴 새 질문'],['change','행사 뒤 고쳐 쓴 한 문장']];
function shiftdate(offset){if(!s.date)return '날짜 미정';const dt=new Date(s.date+'T12:00:00');if(Number.isNaN(dt.valueOf()))return '날짜 미정';dt.setDate(dt.getDate()+Number(offset||0));return `${dt.getFullYear()}.${String(dt.getMonth()+1).padStart(2,'0')}.${String(dt.getDate()).padStart(2,'0')} (${['일','월','화','수','목','금','토'][dt.getDay()]})`}
function clock(offset){if(!/^\d\d:\d\d$/.test(s.time))return '시각 미정';const [h,m]=s.time.split(':').map(Number);const total=h*60+m+offset,dd=Math.floor(total/1440);return (dd?`+${dd}일 `:'')+String(Math.floor(total%1440/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0')}
function mount(){fields.forEach(k=>$('#'+k).value=s[k]);
$('#questions').innerHTML=s.questions.map((q,i)=>`<article class="entry"><h3>질문 ${i+1}</h3><div class="fields">${qfs.map(([k,l])=>`<label${k==='change'?' class="wide"':''}>${l}<textarea data-type="q" data-i="${i}" data-key="${k}">${esc(q[k])}</textarea></label>`).join('')}</div><div class="actions"><button class="mini" data-cmd="upq" data-i="${i}" ${i===0?'disabled':''} aria-label="질문 ${i+1} 위로">위로</button><button class="mini" data-cmd="downq" data-i="${i}" ${i===s.questions.length-1?'disabled':''} aria-label="질문 ${i+1} 아래로">아래로</button><button class="mini danger" data-cmd="delq" data-i="${i}">질문 ${i+1} 삭제</button></div></article>`).join('');
$('#agenda').innerHTML=s.agenda.map((r,i)=>`<div class="entry"><div class="fields"><label>순서 ${i+1}<input data-type="a" data-i="${i}" data-key="name" value="${esc(r.name)}"></label><label>소요 시간(분)<input data-type="a" type="number" min="1" max="360" required data-i="${i}" data-key="duration" value="${esc(r.duration)}"></label><label>진행자<input data-type="a" data-i="${i}" data-key="role" value="${esc(r.role)}"></label></div><button class="mini danger" data-cmd="dela" data-i="${i}">순서 ${i+1} 삭제</button></div>`).join('');draw()}
function draw(){drawPoster(s);let minutes=0;const rows=s.agenda.map(r=>{const start=minutes;minutes+=Math.max(0,Number(r.duration)||0);return `<tr><td>${esc(clock(start))}–${esc(clock(minutes))}</td><td>${esc(r.name||'미정')}</td><td>${esc(r.role||'미정')}</td></tr>`}).join('');
$('#output').innerHTML=`<div class="result"><h3>${esc(s.title||'작가와의 만남')}</h3><p>${esc(s.author)} · ${esc(s.venue)}</p><p><b>섭외·준비</b>　${esc(s.booking||'미정')}</p></div><article class="entry"><h3>행사 전 · ${esc(shiftdate(-s.before))}</h3><p>질문 정리　${esc(s.prepRole||'미정')}</p><p class="text"><strong>함께 읽을 대목</strong>　${esc(s.passage||'직접 정하기')}</p></article><article class="entry"><h3>행사 당일 · ${esc(shiftdate(0))} · 총 ${minutes}분</h3><table><thead><tr><th>시간</th><th>활동</th><th>진행자</th></tr></thead><tbody>${rows}</tbody></table></article><article class="entry"><h3>다음 국어 시간 · ${esc(shiftdate(s.after))}</h3><p class="text">${esc(s.follow||'후속 활동 미정')}</p><p>결과물 수합　${esc(s.postRole||'미정')}</p></article><h3>작품에서 시작한 질문 ${s.questions.length}장</h3>${s.questions.map((q,i)=>`<article class="entry printrow"><b>질문 ${i+1}</b>${qfs.map(([k,l])=>`<p class="text"><strong>${l}</strong>　${esc(q[k]||'________________________________')}</p>`).join('')}</article>`).join('')}`}
function addrow(target,item){const dest=target==='q'?s.questions:s.agenda;dest.push(item);mount();document.querySelector(`[data-type="${target}"][data-i="${dest.length-1}"]`)?.focus()}
$('#add').onclick=()=>addrow('q',{id:uid(),part:'',ask:'',answer:'',next:'',change:''});$('#addstep').onclick=()=>addrow('a',{name:'',duration:5,role:''});
$('.work').addEventListener('click',e=>{const b=e.target.closest('[data-cmd]');if(!b)return;const cmd=b.dataset.cmd,i=Number(b.dataset.i);if(cmd==='upq'||cmd==='downq'){const j=i+(cmd==='upq'?-1:1);if(j<0||j>=s.questions.length)return;[s.questions[i],s.questions[j]]=[s.questions[j],s.questions[i]]}else{if(!confirm('선택한 '+(cmd==='delq'?'질문 카드':'진행 순서')+'를 삭제할까요?'))return;(cmd==='delq'?s.questions:s.agenda).splice(i,1)}mount()});
$('.work').addEventListener('input',e=>{const t=e.target;if(t.type==='number'&&!t.validity.valid)return;if(fields.includes(t.id))s[t.id]=t.value;else if(t.dataset.type)(t.dataset.type==='q'?s.questions:s.agenda)[+t.dataset.i][t.dataset.key]=t.value;else return;draw()});$('#print').onclick=()=>{const invalid=[...document.querySelectorAll('input[type=number]')].find(t=>!t.checkValidity());if(invalid){const view=invalid.closest('[data-view]');if(view)selectView(view.dataset.view);invalid.reportValidity();return}document.body.dataset.print='program';window.print()};mount();
function validProject(v) {
  const textFields = (o, keys) => o && keys.every(k => typeof o[k]==='string');
  return textFields(v, fields) && ['before','after'].every(k=>/^\d{1,3}$/.test(v[k]) && Number(v[k])<=365) && Array.isArray(v.questions) &&
    v.questions.every(q => textFields(q, qfs.map(([k])=>k))) &&
    Array.isArray(v.agenda) && v.agenda.every(r => textFields(r, ['name','role']) &&
      Number.isInteger(Number(r.duration)) && Number(r.duration)>=1 && Number(r.duration)<=360);
}
teacherPrivacy({key, filename:'작가와의 만남_작업.json', project:{
  read:()=>s, valid:validProject, apply:value=>{s=value;mount();}
}});
})();
