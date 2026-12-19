'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const photos=[["p0", "Окна частного дома", 1], ["p1", "Остекление здания", 1], ["p2", "Защитная плёнка в классе", 1], ["p3", "Тёмные оконные рамы", 1], ["p4", "Стеклянный фасад", 1], ["p5", "Декоративная плёнка", 4], ["p6", "Остеклённая дверь", 4], ["p7", "Оконная створка", 1], ["p8", "Вид из окна", 1], ["p9", "Образцы в офисе", 4]];const services=[["Плёнки для стекла", "Архитектурные, декоративные и защитные плёнки для стекла. Остекление балконов и лоджий. Расскажите, что важно для вас — тишина, сохранение тепла или удобство открывания.", 0, 140, 140, 350], ["Балконы и лоджии", "Для выбора остекления важны форма балкона, состояние основания и то, как вы планируете пользоваться помещением. Для предварительного расчёта укажите общую длину и высоту остекления.", 0, 300, 150, 650]];
const imagePath = index => 'assets/' + photos[index][0] + '.jpg';
const menu = $('.menu');
function toggleMenu(open) {
  $('#nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  $('.menu use').setAttribute('href', open ? '#plus' : '#menu');
  $('.menu svg').style.transform = open ? 'rotate(45deg)' : '';
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggleMenu(false) });
$$('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => { if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if(event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }});
});
const detail = $('#detail');
function showService(index,photo=services[index][2]) {
  const [name,body] = services[index];
  $('#detailTitle').textContent = name;
  $('#detail p').textContent = body;
  $('.detailPhoto').src = imagePath(photo);
  $('.detailPhoto').alt = photos[photo][1];
  $('#detail .primary').onclick = () => {
    detail.close();
    type.selectedIndex = index;
    preset();
    $('#estimate').scrollIntoView();
    type.focus({preventScroll:true});
  };
  detail.showModal();
}
$$('[data-service]').forEach(button => button.onclick = () => showService(+button.dataset.service));
const slides = [[0, "Окна частного дома", 0], [1, "Остекление здания", 0], [2, "Защитная плёнка в классе", 0], [3, "Тёмные оконные рамы", 0]];
let slide = 0;
const slideImages = [$('.scene img')];
function stepSlide(delta) {
  slide = (slide + delta + slides.length) % slides.length;
  const [id,label] = slides[slide];
  if (!slideImages[slide]) {
    const el = new Image();
    el.src = imagePath(id);
    el.alt = photos[id][1];
    $('.scene').append(el);
    slideImages[slide] = el;
    el.getBoundingClientRect();
  }
  slideImages.forEach((img,i) => img.classList.toggle('active',i===slide));
  $('.spot b').textContent = label;
  $('.spot').setAttribute('aria-label','Подробнее — ' + label);
  $('.meter b').textContent = '0'+(slide+1);
  $('.meter i').style.setProperty('--progress',100/slides.length*(slide+1)+'%');
}
$('.spot').onclick = () => showService(slides[slide][2],slides[slide][0]);
$('.hero .next').onclick = () => stepSlide(1);
$('.hero .prev').onclick = () => stepSlide(-1);
$('.see').onclick = () => showPhoto(slides.map(s=>s[0]),slide);

const type = $('#type'), width = $('#width'), height = $('#height'), mount = $('#mount');
const profile = () => $('input[name="profile"]:checked').value;
const dimensions = () => width.value + ' × ' + height.value + ' см';
function preset() {
  const i = type.selectedIndex;
  const [, , ,w,h,max] = services[i];
  width.max = max;
  height.max = i===3 ? 500 : 300;
  width.value = w;
  height.value = h;
  $$('input[name="profile"]')[i<2 ? 0 : 1].checked = true;
  calculate();
}
function calculate() {
  const materials = type.selectedIndex ? ['ПВХ','Алюминий'] : ['Декоративная','Защитная'];
  $$('.choice input').forEach((input,n)=>{input.value=materials[n];input.nextElementSibling.textContent=materials[n]});
  const w = +width.value, h = +height.value;
  const i = type.selectedIndex;
  // Demonstration only. Confirm all rates with the business before production.
  const rate = i===0 ? (profile()==='Защитная'?2400:1400)+(mount.checked?600:0) : 7100+(profile()==='ПВХ'?0:1800)+(mount.checked?1700:0);
  const sum = Math.round(w*h/10000*rate/100)*100;
  $('#price').textContent = sum.toLocaleString('ru-RU')+' ₽';
  for(const field of [width,height]) {
    const caption = field.value+' см';
    $('output[for="'+field.id+'"]').textContent = caption;
    $('.blueprint .'+field.id).textContent = caption;
    field.setAttribute('aria-valuetext',caption);
  }
  const canvas = $('.drawing');
  const scale = Math.min(canvas.clientWidth*.69/w,canvas.clientHeight*.65/h);
  const board = $('.blueprint');
  board.style.width = Math.max(48,w*scale)+'px';
  board.style.height = Math.max(48,h*scale)+'px';
  const panes = Math.min(Math.ceil(w/(i===0?90:110)),8,Math.max(1,Math.floor(w*scale/25)));
  $('.frame').innerHTML = '<span></span>'.repeat(panes);
}
type.onchange = preset;
$$('.options input').forEach(el => el.oninput = calculate);
new ResizeObserver(calculate).observe($('.drawing'));
calculate();
function updateLink() {
  $('#send').href = 'https://wa.me/79056520066?text='+encodeURIComponent($('#message').value.trim());
}
$('#message').oninput = updateLink;
$$('[data-request]').forEach(btn => btn.onclick = () => {
  const estimate = btn.dataset.request === 'расчёт';
  $('#requestTitle').textContent = estimate ? 'Уточнить стоимость' : 'Заказать замер';
  $('#contact p').textContent = estimate ? 'Передайте параметры специалисту, чтобы получить расчёт по актуальным ценам.' : 'Позвоните или отправьте сообщение в WhatsApp. Время и условия замера согласует специалист.';
  $('#message').value = estimate ? 'Здравствуйте! Прошу рассчитать стоимость работ. '+type.value+', '+dimensions()+', вариант — '+profile()+', '+(mount.checked?'с монтажом':'без монтажа')+'.' : 'Здравствуйте! Хочу заказать замер в Воронеже. Подскажите, пожалуйста, условия и ближайшее свободное время.';
  updateLink();
  $('#contact').showModal();
});

const viewer = $('#viewer');
let activePhotos = [], currentPhoto = 0, selected = 0, expanded = false;
function displayPhoto(delta) {
  currentPhoto = (currentPhoto+delta+activePhotos.length)%activePhotos.length;
  const id = activePhotos[currentPhoto];
  $('#viewer img').src = imagePath(id);
  $('#viewer img').alt = photos[id][1];
  $('#viewer span').textContent = photos[id][1]+' · '+(currentPhoto+1)+' / '+activePhotos.length;
  $$('#viewer .circle').forEach(b=>b.disabled=activePhotos.length===1);
}
function showPhoto(ids,index) {
  activePhotos = ids;
  currentPhoto = index;
  displayPhoto(0);
  viewer.showModal();
}
function renderPhotos() {
  const ids = photos.map((p,i)=>i).filter(i=>!selected || photos[i][2]===selected);
  const gallery = $('.gallery');
  gallery.replaceChildren();
  ids.slice(0,expanded ? ids.length : 6).forEach((id,index) => {
    const el = document.createElement('button');
    el.innerHTML = '<img loading="lazy" alt="" src="'+imagePath(id)+'"><span>'+photos[id][1]+'<svg class="i"><use href="#zoom"/></svg></span>';
    el.onclick = () => showPhoto(ids,index);
    gallery.append(el);
  });
  $('.extra').hidden = expanded || ids.length<=6;
}
$$('.filters button').forEach((btn,i)=>btn.onclick=()=>{
  selected=i;
  expanded=false;
  $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',b===btn));
  renderPhotos();
});
$('.extra').onclick = () => {expanded=true;renderPhotos();$('.gallery button:nth-child(7)').focus({preventScroll:true})};
$('#viewer .next').onclick = () => displayPhoto(1);
$('#viewer .prev').onclick = () => displayPhoto(-1);
document.addEventListener('keydown', e => {
  if(e.key==='Escape') toggleMenu(false);
  const step = e.key==='ArrowRight' ? 1 : e.key==='ArrowLeft' ? -1 : 0;
  if (step && viewer.open) displayPhoto(step);
  else if(step && $('.hero').contains(document.activeElement) && !$('dialog[open]')) stepSlide(step);
});
function swipe(el,move) {
  let x,y;
  el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
  el.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
    if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1);
  },{passive:true});
}
swipe($('.hero'),stepSlide);
swipe(viewer,displayPhoto);
renderPhotos();


$$('.filters button').forEach((el,k)=>el.hidden=k>0&&!photos.some(p=>p[2]===k));