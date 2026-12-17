'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const media = 'assets/addenda/';
const titles = ['Обзор', 'Основание', 'HAVAL H9', 'LADA Granta Cross', 'Калькулятор'];
const docs = {
  haval: {name:titles[2], number:'2026.24956', vendor:'КАН АВТО-2', old:3, add:1, unit:421313934, gross:514002999, spec:3, pages:7},
  granta:{name:titles[3], number:'2026.24951', vendor:'ТЕНДЕР АВТО', old:11, add:5, unit:99975000, gross:121969500, spec:4, pages:7},
  memo:{name:'Служебная записка от 17.12.2026', pages:1}
};
const fmt = (v,places=2) => v.toLocaleString('ru-RU',{minimumFractionDigits:places,maximumFractionDigits:places});
const rub = kopecks => fmt(kopecks/100)+'\u00a0₽';
const getPage = (key,num) => media+key+'-'+num+'.png';
for (const [key,d] of Object.entries(docs)) {
  const panel = $('#'+key);
  if (d.number) {
    const qty = d.old+d.add;
    const delivery = d.add===1 ? 'Автомобиль № 4 поставщик должен передать' : 'Автомобили № 12–16 поставщик должен передать';
    panel.innerHTML=`<div class="copy">
      <p class="eyebrow">Проект дополнительного соглашения № 1</p>
      <h2>${d.name}</h2>
      <p class="subline">Договор № ${d.number} от 23.11.2026<br>ООО «ТМТ» и ООО «${d.vendor}»</p>
      <dl class="facts">
        <div><dt>Количество</dt><dd>Было ${d.old}, станет ${qty}<span>+${d.add} шт.</span></dd></div>
        <div><dt>Прежняя цена без НДС</dt><dd>${rub(d.unit*d.old)}</dd></div>
        <div><dt>Допоставка без НДС</dt><dd>+${rub(d.unit*d.add)}</dd></div>
        <div class="sum"><dt>Новая цена без НДС</dt><dd>${rub(d.unit*qty)}</dd></div>
        <div><dt>Итого с НДС 22 %</dt><dd>${rub(d.gross*qty)}</dd></div>
      </dl>
      <p class="terms">${delivery} в течение 3 календарных дней с даты подписания соглашения.</p>
      <div class="actions">
        <button class="button primary" data-open="${key}">${icon('file')} Читать соглашение</button>
        <button class="button link" data-open="${key}" data-page="${d.spec}">Спецификация ${icon('arrow')}</button>
      </div>
    </div>`;
  }
  panel.insertAdjacentHTML('beforeend',`<button class="document" data-open="${key}" aria-label="Увеличить документ. ${d.name}">
    <img data-src="${getPage(key,1)}" alt="${d.number?'Первая страница проекта соглашения по модели ':''}${d.name}">
    <span>${icon('zoom')} ${d.pages>1?'Страница 1 из 7':'Увеличить записку'}</span>
  </button>`);
}

// Slides and shortcuts
const slides=$$('.slide'), directory=$('#directory'), reader=$('#reader');
const pad = num => String(num).padStart(2,'0');
let active=0;
$('#sections').innerHTML=slides.map((slide,i)=>`<a href="#${slide.id}"><span>${pad(i+1)}</span>${titles[i]}</a>`).join('');
$('#track').innerHTML=titles.map((name,i)=>`<button data-index="${i}" aria-label="${name}"></button>`).join('');
function navigate(index, updateURL=true) {
  if(index<0 || index>=slides.length) return;
  if(directory.open) directory.close();
  if(reader.open) reader.close();
  active=index;
  const current=slides[index];
  document.body.classList.toggle('inside',index!==0);
  document.body.classList.toggle('budget',current.id==='calculator');
  slides.forEach((s,i)=>{
    s.hidden=i!==index;
    s.classList.toggle('active',i===index);
  });
  current.scrollTop=0;
  current.querySelectorAll('[data-src]').forEach(img=>{img.src=img.dataset.src;delete img.dataset.src;});
  for (const selector of ['.tabs a','#track button','#sections a']) {
    $$(selector).forEach((el,i)=>i===index?el.setAttribute('aria-current','page'):el.removeAttribute('aria-current'));
  }
  $('#current').textContent=pad(index+1);
  $('#prev').disabled=!index;
  $('#nextName').textContent=titles[index+1]||'К началу';
  $('#next').setAttribute('aria-label',titles[index+1]?'Следующий слайд':'К началу');
  $('#next').innerHTML=icon(titles[index+1]?'arrow':'reset');
  document.title=(index?titles[index]+' — ':'')+'Дополнительные соглашения · Таттелеком';
  if(updateURL) history.replaceState(null,'','#'+current.id);
}
function readHash(){
  const index=slides.findIndex(s=>location.hash==='#'+s.id);
  navigate(Math.max(index,0),false);
}
window.addEventListener('hashchange',readHash);
document.addEventListener('click',event=>{
  const target=event.target.closest('button,a');
  if(!target) return;
  if(target.matches('a[href^="#"]')){
    event.preventDefault();
    navigate(slides.findIndex(s=>'#'+s.id===target.hash));
  } else if(target.hasAttribute('data-close')) target.closest('dialog').close();
  else if(target.dataset.index!=null) navigate(+target.dataset.index);
  else if(target.dataset.open) openDocument(target.dataset.open,+(target.dataset.page||1));
});
$('#next').onclick=()=>navigate((active+1)%slides.length);
$('#prev').onclick=()=>navigate(active-1);
$('#contents').onclick=()=>directory.showModal();
for(const modal of [directory,reader]){
  modal.addEventListener('click',e=>{
    if(e.target!==modal) return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close();
  });
}
let start;
$('main').addEventListener('touchstart',e=>{
  start=e.touches.length===1&&!e.target.closest('button,a,input,.calculation')?e.touches[0]:null;
},{passive:true});
$('main').addEventListener('touchend',e=>{
  if(!start) return;
  const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>64&&Math.abs(dx)>2*Math.abs(dy)) navigate(active-Math.sign(dx));
  start=null;
},{passive:true});
function setIcon(button,id,label){
  button.title=label;
  button.setAttribute('aria-label',label);
  button.innerHTML=icon(id);
}
const film=$('#film'), fullscreen=$('#fullscreen'), motion=$('#motion');
function reflectFilm(){
  if(film.paused) setIcon(motion,'play','Включить видео');
  else setIcon(motion,'pause','Приостановить видео');
}
film.muted=true;
film.addEventListener('play',reflectFilm);
film.addEventListener('pause',reflectFilm);
film.addEventListener('error',()=>{motion.hidden=true});
function play(){film.play().catch(reflectFilm)}
motion.onclick=()=>film.paused?play():film.pause();
if(!matchMedia('(prefers-reduced-motion: reduce)').matches) play();
else reflectFilm();
fullscreen.hidden=!document.fullscreenEnabled;
fullscreen.title='Во весь экран (F)';
fullscreen.onclick=async()=>{
  if(fullscreen.hidden) return;
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { fullscreen.hidden=true; }
};
document.addEventListener('fullscreenchange',()=>document.fullscreenElement?
  setIcon(fullscreen,'restore','Выйти из полноэкранного режима'):
  setIcon(fullscreen,'full','Во весь экран (F)'));

// Page images work offline, including browsers with no PDF viewer.
let file, page, zoom;
const sheet=$('#sheet'), paper=$('#paper');
function resizePage(){
  const normal=Math.min(sheet.clientWidth-16,page===1?950:1350);
  paper.style.width=Math.floor(normal*zoom/100)+'px';
  $('#scale').textContent=zoom+' %';
  $('#smaller').disabled=zoom<=50;
  $('#larger').disabled=zoom>=300;
}
function turn(pageNum){
  if(pageNum<1 || pageNum>docs[file].pages) return;
  page=pageNum;
  paper.alt=docs[file].name+', страница '+page;
  paper.src=getPage(file,page);
  $('#pageNo').textContent=page+' из '+docs[file].pages;
  $('#pageBack').disabled=page===1;
  $('#pageNext').disabled=page===docs[file].pages;
  sheet.scrollTo(0,0);
  resizePage();
}
function openDocument(key,num=1){
  file=key;zoom=100;
  const d=docs[key];
  $('#readerTitle').textContent=(d.number?'Допсоглашение № 1. ':'')+d.name;
  $('#pdf').href=media+key+'.pdf';
  $('#word').hidden=!d.number;
  if(d.number){
    $('#word').href=media+key+'.docx';
    $('#word').download='ДС № 1 к договору '+d.number+' '+d.name+'.docx';
  }
  $('#pages').hidden=d.pages===1;
  reader.showModal();
  turn(num);
  sheet.focus({preventScroll:true});
}
$('#pageBack').onclick=()=>turn(page-1);
$('#pageNext').onclick=()=>turn(page+1);
function magnify(value){
  const old=zoom;
  zoom=Math.min(300,Math.max(50,value));
  const x=sheet.scrollLeft+sheet.clientWidth/2, y=sheet.scrollTop;
  resizePage();
  sheet.scrollTo(x*zoom/old-sheet.clientWidth/2,y*zoom/old);
}
$('#smaller').onclick=()=>magnify(zoom-25);
$('#larger').onclick=()=>magnify(zoom+25);
$('#scale').onclick=()=>magnify(100);
window.addEventListener('resize',()=>{if(reader.open) resizePage()});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||directory.open||e.target.matches('input,textarea,select')) return;
  if(reader.open){
    if(e.key==='ArrowRight') turn(page+1);
    else if(e.key==='ArrowLeft') turn(page-1);
    else if(['+','='].includes(e.key)) magnify(zoom+25);
    else if(e.key==='-') magnify(zoom-25);
    else return;
  } else if(['ArrowRight','PageDown'].includes(e.key)||(e.key===' '&&!e.target.closest('button,a'))) navigate(active+1);
  else if(['ArrowLeft','PageUp'].includes(e.key)) navigate(active-1);
  else if(e.key==='Home') navigate(0);
  else if(e.key==='End') navigate(slides.length-1);
  else if(['f','а'].includes(e.key.toLowerCase())) fullscreen.click();
  else return;
  e.preventDefault();
});

// Unit prices in thousandths of a ruble retain the precision of the Sobol bid.
const models=[
  {name:'HAVAL H9',note:'Китай',price:docs.haval.gross*10},
  {name:'LADA Granta Cross',note:'Россия',price:docs.granta.gross*10},
  {name:'LADA Largus',note:'Россия',price:1739272500},
  {name:'ГАЗ Соболь 27527',note:'Россия',price:2393500005}
];
const sets={base:[3,11,3,3],updated:[4,16,3,3],extra:[1,5,0,0]};
const initialBudget=37820000000;
const increase=sets.extra.reduce((sum,n,i)=>sum+n*models[i].price,0);
const amount=(v)=>rub(Math.round(v/10));
let mode, items;
const decimals=i=>i===3?3:2;
function display(n,i){
  return fmt(n/1000,decimals(i));
}
function selectMode(name){
  mode=name;
  items=models.map((m,i)=>({...m,qty:sets[name][i]}));
  const extra=name==='extra';
  $('#rows').innerHTML=items.map((m,i)=>`
    <div class="row" data-row="${i}" ${extra&&i>1?'hidden':''}>
      <div><strong>${m.name}</strong><small>${m.note}</small></div>
      <input data-price inputmode="decimal" type="text" autocomplete="off" maxlength="16" spellcheck="false"
        aria-label="Цена ${m.name} с НДС в рублях" value="${display(m.price,i)}">
      <div class="count">
        <button data-step="-1" aria-label="Уменьшить количество ${m.name}">−</button>
        <input data-count inputmode="numeric" type="text" maxlength="3" autocomplete="off"
          aria-label="Количество ${m.name}" value="${m.qty}">
        <button data-step="1" aria-label="Увеличить количество ${m.name}">+</button>
      </div>
      <output aria-label="Стоимость ${m.name}"></output>
    </div>`).join('');
  $('#fitGranta').hidden=extra;
  $('#explain').innerHTML=extra?
    'По <a href="#memo">служебной записке</a> запрашивают 9 211 889,34 ₽ без НДС за 1 HAVAL H9 и 5 LADA Granta Cross. Для сравнения с ценами закупки сумма пересчитана с НДС 22 %.':
    (name==='base'?'До изменений в договорах было 3 HAVAL H9 и 11 Granta. ':'В проектах соглашений предусмотрено 4 HAVAL H9 и 16 Granta. ')+
    'Цены за единицу уже включают НДС. Для «Соболя» использовано <a href="archive.html#tender">предложение ООО «Л-Транс»</a>.';
  updateTotals();
}
function updateTotals(){
  const costs=items.map(m=>m.price*m.qty);
  const sum=costs.reduce((a,b)=>a+b,0),foreign=costs[0],local=sum-foreign;
  const count=items.reduce((a,b)=>a+b.qty,0);
  const ratio=sum?local/sum*100:0;
  const changed=items.some((m,i)=>m.qty!==sets[mode][i]||m.price!==models[i].price);
  $$('[data-set]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.set===mode&&!changed)));
  $$('[data-row]').forEach((row,i)=>{
    row.querySelector('output').textContent=display(costs[i],i);
    row.querySelector('[data-step="-1"]').disabled=items[i].qty===0;
    row.querySelector('[data-step="1"]').disabled=items[i].qty>=999;
  });
  const result=(label,value,cls='')=>`<div class="${cls}"><dt>${label}</dt><dd>${value}</dd></div>`;
  const header=changed?'Свой расчёт. ':'';
  const difference=limit=>result(sum>limit?'Сверх лимита':'Остаток',amount(Math.abs(limit-sum)),sum>limit?'main over':'main');
  $('#compactTotal').innerHTML=`<span>${mode==='extra'?'Допоставка':sum?'Доля РФ '+fmt(ratio)+' %':'Доля РФ —'}</span><span>${amount(sum)} с НДС</span>`;
  if(mode==='extra'){
    $('#totals').innerHTML=`<p class="measure">${header}Допоставка с НДС</p>
      <div class="figure extra">${amount(sum)}</div>
      <dl class="results">
        ${result('Автомобилей',count)}
        ${result('Без НДС',rub(Math.round(sum*10/122)))}
        ${result('НДС 22 %',rub(Math.round(sum/10)-Math.round(sum*10/122)))}
        ${result('Запрос с НДС',amount(increase))}
        ${result(sum>increase?'Сверх запроса':'Остаток от запроса',amount(Math.abs(sum-increase)))}
      </dl>
      <p class="condition">${sum===increase&&!changed?'<b>Сумма соответствует записке.</b> ':''}Здесь учтены только дополнительные машины по двум договорам.</p>`;
    return;
  }
  const limit=initialBudget+(mode==='base'?0:increase);
  const threshold=foreign*1.5;
  const message=!sum?'Укажите количество и цену автомобилей.':
    (local>=threshold?`<b>Цель 60 % достигнута.</b> Запас ${fmt(ratio-60)} п. п.`:
    `<b class="warn">До цели 60 %</b> не хватает ${amount(threshold-local)} российских закупок.`);
  $('#totals').innerHTML=`
    <p class="measure">${header}Доля российских машин по стоимости</p>
    <div class="figure">${sum?fmt(ratio)+'<span>%</span>':'—'}</div>
    <div class="split" role="img" aria-label="Целевая доля 60 %. Текущая доля ${fmt(ratio)} %"><b style="width:${ratio}%"></b></div>
    <dl class="results">
      ${result('Российские машины',amount(local))}
      ${result('Иностранные машины',amount(foreign))}
      ${result('Всего с НДС, '+count+' шт.',amount(sum),'main')}
      ${result(mode==='base'?'Исходный лимит':'Лимит с учётом запроса',amount(limit))}
      ${difference(limit)}
    </dl>
    <p class="condition">${message} ${mode==='base'?'В исходном расчёте лимит составляет 31 млн ₽ без НДС.':'Лимит включает 37,82 млн ₽ и <a href="#memo">запрошенное увеличение</a> с НДС.'}</p>`;
}
function changeQuantity(i,value){
  items[i].qty=Math.min(999,Math.max(0,value));
  const input=$('[data-row="'+i+'"] [data-count]');
  input.value=items[i].qty;
  input.setCustomValidity('');
  updateTotals();
}
$('#rows').addEventListener('click',e=>{
  if(!e.target.matches('[data-step]')) return;
  const i=+e.target.closest('.row').dataset.row;
  changeQuantity(i,items[i].qty+Number(e.target.dataset.step));
});
$('#rows').addEventListener('input',e=>{
  const field=e.target;
  const i=+field.closest('.row').dataset.row;
  field.setCustomValidity('');
  let raw=field.value.replace(/\s+/g,'').replace('.',',');
  if(field.matches('[data-count]')){
    raw=raw.split(',')[0].replace(/\D/g,'').slice(0,3);
    items[i].qty=+raw;
  } else {
    const [int='',frac]=raw.replace(/[^\d,]/g,'').split(',');
    raw=int.slice(0,8)+(frac==null?'':','+frac.slice(0,decimals(i)));
    items[i].price=Math.round((Number(raw.replace(',','.'))||0)*1000);
  }
  if(field.value!==raw){
    const pos=field.selectionStart-field.value.slice(0,field.selectionStart).replace(/\S/g,'').length;
    field.value=raw;
    field.setSelectionRange(pos,pos);
  }
  updateTotals();
});
$('#rows').addEventListener('focusout',e=>{
  if(!e.target.matches('input'))return;
  const i=+e.target.closest('.row').dataset.row;
  e.target.value=e.target.matches('[data-count]')?items[i].qty:display(items[i].price,i);
});
$('#fitGranta').onclick=()=>{
  const cost=i=>items[i].qty*items[i].price;
  const required=Math.max(0,Math.ceil((1.5*cost(0)-cost(2)-cost(3))/items[1].price));
  if(!items[1].price||required>999){
    const field=$('[data-row="1"] [data-price]');
    field.setCustomValidity(!items[1].price?'Укажите цену Granta больше нуля.':'В этом сценарии понадобится больше 999 Granta.');
    field.reportValidity();return;
  }
  changeQuantity(1,required);
};
$('#resetCalc').onclick=()=>selectMode('updated');
$$('[data-set]').forEach(button=>button.onclick=()=>selectMode(button.dataset.set));
selectMode('updated');
readHash();
