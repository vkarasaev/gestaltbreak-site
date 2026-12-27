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
 const norm=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
 const books=$$('.shelf').map(el=>({el,words:norm(el.textContent+' '+el.dataset.words+' '+el.dataset.authors)}));
 function update(){
  const p=new URLSearchParams(new FormData(lookup));
  for(const [k,v] of [...p])if(!v.trim())p.delete(k);
  const tokens=norm(p.get('q')||'').split(/\s+/);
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
