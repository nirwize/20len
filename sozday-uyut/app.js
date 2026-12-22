const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const works=[['p1.jpg','Контурная подсветка',1],['p4.jpg','Трековая система',2],['p8.jpg','Световые линии',1],['s65.webp','Встроенные споты',3],['s78.webp','Треки на мансарде',2],['s89.webp','Точечный свет',3]]
const hero=[0,2,1]
let current=0,zoomIndex=0,filtered=works
function change(d){
 current=(current+d+3)%3
 const [src,title]=works[hero[current]]
 let img=all('.scenes img').find(i=>i.getAttribute('src')===src)
 if(!img){img=new Image();img.src=src;img.alt=title;$('.scenes').append(img)}
 img.getBoundingClientRect()
 all('.scenes img').forEach(i=>i.classList.toggle('active',i===img))
 $('.caption').textContent=title
 $('.counter span').textContent='0'+(current+1)
 $('.counter i').style.width=(current+1)*100/3+'%'
}
$('.prev').onclick=()=>change(-1)
$('.next').onclick=()=>change(1)
function menu(open){$('#menu').classList.toggle('open',open);$('#burger').setAttribute('aria-expanded',open)}
$('#burger').onclick=()=>menu(!$('#menu').classList.contains('open'))
$('#menu').onclick=()=>menu(false)
function zoom(index){
 zoomIndex=(index+filtered.length)%filtered.length
 const [src,title]=filtered[zoomIndex]
 $('#zoom img').src=src;$('#zoom img').alt=title
 $('#zoom span').textContent=title
 if(!$('#zoom').open)$('#zoom').showModal()
}
$('#zoom .prev').onclick=()=>zoom(zoomIndex-1)
$('#zoom .next').onclick=()=>zoom(zoomIndex+1)
document.onkeydown=e=>{
 if(e.key==='Escape')menu(false)
 if($('#zoom').open && ['ArrowLeft','ArrowRight'].includes(e.key))zoom(zoomIndex+(e.key==='ArrowRight'?1:-1))
}
all('.filters button').forEach((b,i)=>b.onclick=()=>{
 all('.filters button').forEach(t=>t.classList.toggle('selected',t===b))
 filtered=works.filter(w=>!i||i===w[2])
 $('#gallery').innerHTML=filtered.map(([src,title])=>'<button><img src="'+src+'" alt=""><span>'+title+'</span></button>').join('')
 all('#gallery button').forEach((el,k)=>el.onclick=()=>zoom(k))
})
$('.filters button').click()
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}})
function demo(title,text){
 $('#contact h2').textContent=title;$('#contact p').textContent=text;$('#contact').showModal()
}
$('[data-contact]').onclick=()=>demo('Бесплатный замер','Мастер приедет с образцами полотен, измерит комнату и составит смету. Время выезда можно согласовать по телефону +7 (905) 300-03-17 ежедневно с 9:00 до 21:00.')
const rates={Матовая:650,Глянцевая:750,Сатиновая:800}
const rub=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽'
const steps=all('.step button')
function calculate(){
 const area=+$('#area').value, lights=+$('#lights').value
 const texture=$('input[name=texture]:checked').value
 const rate=rates[texture]
 const rows=[['Полотно с монтажом',area+' м² × '+rate,area*rate]]
 if(lights)rows.push(['Монтаж светильников',lights+' шт. × 450',lights*450])
 if($('#lamp').checked)rows.push(['Установка люстры','1 шт. × 700',700])
 const total=rub(rows.reduce((sum,row)=>sum+row[2],0))
 $('#size').value=area+' м²'
 $('#area').setAttribute('aria-valuetext',area+' квадратных метров')
 steps[0].disabled=lights===0
 steps[1].disabled=lights===99
 $('#total').value=total
 $('#items').innerHTML=rows.map(([name,detail,cost])=>'<div><span>'+name+'<small>'+detail+' ₽</small></span><b>'+rub(cost)+'</b></div>').join('')
 return 'Площадь — '+area+' м². Фактура — '+texture.toLowerCase()+'. Светильников — '+lights+'. '+($('#lamp').checked?'С установкой люстры. ':'')+'Примерная стоимость — '+total+'.'
}
steps.forEach((b,i)=>b.onclick=()=>{
 $('#lights').value=+$('#lights').value+(i?1:-1)
 calculate()
})
$('#request').oninput=calculate
$('#request').onsubmit=e=>{
 e.preventDefault()
 demo('Бесплатный замер',calculate()+' Для записи позвоните по номеру +7 (905) 300-03-17.')
}
calculate()
