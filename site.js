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