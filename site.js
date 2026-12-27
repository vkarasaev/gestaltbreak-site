const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
document.addEventListener('click',event=>{
 let b=event.target.closest('button');
 if(!b)return;
 if(b.dataset.view){
  for(const z of $$('[data-view]')){
   z.setAttribute('aria-pressed',z===b);
   document.getElementById(z.dataset.view).hidden=z!==b;
  }
 }
 if(b.dataset.open){
  b.closest('dialog')?.close();
  document.getElementById(b.dataset.open).showModal();
 }
 if(b.closest('.lenses')){
  let list=$$('.lenses button');
  list.forEach(x=>x.setAttribute('aria-pressed',x===b));
  $('#sample').textContent=['Я услышал «не хочу». Слов «мне страшно» человек не произносил. Откуда я взял страх?','Я предложил эксперимент, уже глядя на часы. До конца встречи пять минут. Как это повлияло на нас обоих?','«Хорошо, не будем. Как вам было мне отказать?» И если человек не хочет обсуждать даже это, готов ли я остановиться?'][list.indexOf(b)];
 }
});
const lookup=$('#lookup');
if(lookup){
 const norm=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
 const books=$$('.shelf').map(el=>({el,words:norm(el.textContent+' '+el.dataset.words+' '+el.dataset.authors)}));
 function update(){
  const p=new URLSearchParams(new FormData(lookup));
  for(const [k,v] of [...p])if(!v.trim())p.delete(k);
  const tokens=norm(p.get('q')||'').split(/\s+/).filter(w=>!['что','такое','как','это','и','о','в'].includes(w));
  let count=0;
  for(const {el,words} of books){
   const match=['author','topic','format'].every(k=>!p.has(k)||el.dataset[k+'s'].split('|').includes(p.get(k)));
   el.hidden=!(match&&tokens.every(q=>words.includes(q)));
   if(!el.hidden)count++;
  }
  $('#found').textContent='Докладов · '+count;
  $('#nothing').hidden=count>0;
  $('#clear').hidden=!p.size;
  if(location.protocol.startsWith('http'))history.replaceState(null,'',location.pathname+(p.size?'?'+p:''));
  $('#nothing').hidden=count>0;
  if(!count&&/подкаст/.test(norm(p.get('q')||'')))$('#nothing').textContent='Подкастов пока нет. Сбросьте фильтры, чтобы открыть тексты и анонсы.';
  else if(!count)$('#nothing').textContent='Совпадений нет. Попробуйте другую тему или фамилию.';
 }
 for(const [key,value] of new URLSearchParams(location.search)){
  const input=lookup.elements.namedItem(key);
  if(input&&['INPUT','SELECT'].includes(input.tagName))input.value=value;
 }
 lookup.addEventListener('input',update);
 lookup.addEventListener('submit',e=>{e.preventDefault();update()});
 $('#clear').addEventListener('click',()=>{lookup.reset();update();lookup.elements.q.focus()});
 update();
}

const toggle=$('.nav-toggle');
toggle?.addEventListener('click',()=>toggle.setAttribute('aria-expanded',toggle.getAttribute('aria-expanded')!=='true'));
$('#sections')?.addEventListener('click',()=>toggle?.setAttribute('aria-expanded','false'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle?.getAttribute('aria-expanded')==='true'){toggle.setAttribute('aria-expanded','false');toggle.focus()}});
async function duplicate(value,box){
 try{await navigator.clipboard.writeText(value);box.textContent='Скопировано'}
 catch{const area=document.createElement('textarea');area.value=value;area.readOnly=true;box.textContent='Выделите и скопируйте текст';box.append(area);area.select()}
}
const pitch=$('#pitch');
if(pitch){
 pitch.hidden=false;
 const draft=$('#draft');
 pitch.addEventListener('input',()=>{draft.hidden=true});
 pitch.addEventListener('submit',e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(pitch));
  const msg=['Валерий, здравствуйте! Хотим предложить доклад.', 'Тема: '+data.title.trim(),'Участники: '+data.authors.trim(),'Вопрос: '+data.question.trim(),'Удобные среды: '+(data.dates.trim()||'обсудим')].join('\n');
  $('#draft textarea').value=msg;
  $('#draft a').href='https://t.me/vkarasaev?text='+encodeURIComponent(msg);
  $('#draft [role=status]').textContent='';draft.hidden=false;
  $('#draft textarea').focus();draft.scrollIntoView({block:'center'});
 });
 $('[data-duplicate]').onclick=()=>duplicate($('#draft textarea').value,$('#draft [role=status]'));
}
for(const block of $$('.share')){
 const {url,copy}=block.dataset,options=block.querySelector('.share-options'),status=options.querySelector('[role=status]');
 const button=block.querySelector('[data-share]');
 button.setAttribute('aria-expanded','false');
 button.onclick=()=>{options.hidden=!options.hidden;button.setAttribute('aria-expanded',!options.hidden)};
 block.querySelector('[data-copy-link]').onclick=()=>duplicate(url,status);
 block.querySelector('[data-copy-invite]').onclick=()=>duplicate(copy+'\n'+url,status);
}
for(const play of $$('[data-player]')){
 play.onclick=()=>{const frame=document.createElement('iframe');frame.src=play.dataset.player;frame.allowFullscreen=true;frame.title='Запись доклада';$('#player').replaceChildren(frame);frame.focus()};
}
const ref=document.referrer&&new URL(document.referrer);
if(ref&&ref.origin===location.origin){
 const back=$('[data-back]'),result=$('[data-results]');
 if(ref.pathname.endsWith('/library/')){
   const link=back||result;
   if(link){link.textContent='← К результатам';link.href=ref.href}
 }else if(back){
   back.href=ref.href+(ref.pathname==='/'?'#hosts':'#people');
   back.textContent=ref.pathname==='/'?'← На главную':'← К докладу';
 }
}
for(const a of $$('a[href*="/people/"]')){
 a.addEventListener('click',()=>{
   try{sessionStorage.setItem('profileFrom',JSON.stringify({to:a.pathname,from:location.href,y:scrollY}))}catch{}
 });
}
if($('[data-back]')&&ref&&ref.origin===location.origin){
 try{
 const prev=JSON.parse(sessionStorage.getItem('profileFrom')),back=$('[data-back]');
 if(prev?.to===location.pathname&&new URL(prev.from).origin===location.origin&&new URL(prev.from).pathname===ref.pathname){
 back.href=prev.from;back.onclick=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&history.length>1){e.preventDefault();history.back()}}
 }
 }catch{}
}

// Участие меняется и в открытой вкладке, между выпусками сайта.
function meetingClock(){
 const now=Date.now();
 for(const group of $$('.join[data-finished="false"]')){
  if(now<Date.parse(group.dataset.start))continue;
  if(now>=Date.parse(group.dataset.end)){
   group.dataset.finished='true';
   group.textContent='Встреча прошла. Следите за материалами на этой странице.';
   $('[data-state]').textContent='Встреча прошла';
   const share=$('.share');if(share)share.hidden=true;
  }else if(group.dataset.live==='true'){
   group.querySelector('.entry-note').textContent='Встреча уже началась. Откройте письмо Zoom и нажмите «Войти в конференцию».';
   $('[data-state]').textContent='Сейчас в Zoom';
   group.querySelector('[data-register]').hidden=group.dataset.late!=='true';
   group.querySelector('[data-open=calendar]').hidden=true;
  }
 }
 for(const item of $$('.month a[data-end]'))if(now>=Date.parse(item.dataset.end)){
   const day=document.createElement('span');day.textContent=item.textContent;item.replaceWith(day)
 }
 for(const item of $$('.event[data-end],.premiere[data-end],.line[data-end]')){
  if(now>=Date.parse(item.dataset.end))item.hidden=true;
 }
 if($('.premiere[hidden]')&&!$('#rolling')){
  const next=$('.event:not([hidden])'),head=document.createElement('section');
  head.className='band';head.id='rolling';
  const h=document.createElement('h1'),link=document.createElement('a');
  h.textContent=next?next.querySelector('h3').textContent:'Разговоры о гештальт-терапии';
  link.href=next?next.href:'/library/';link.className='btn';link.textContent=next?'О ближайшей встрече':'Открыть библиотеку';
  head.append(h,link);$('.premiere').after(head);
  for(const s of $$('.summary>small'))s.hidden=true;
  const save=$('[data-open=all]');if(save)save.hidden=true;
  const info=$('#afisha .bar strong');if(info)info.textContent=next?'На каждую встречу можно прийти отдельно.':'Новые даты опубликуем в Telegram.';
  if(!next)$('.switch').hidden=true;
 }
}
meetingClock();
if($('.join,.premiere'))setInterval(meetingClock,30000);
