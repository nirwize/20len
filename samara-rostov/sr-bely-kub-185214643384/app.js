const byId = id => document.getElementById(id);
const money = value => new Intl.NumberFormat("ru-RU").format(value) + " ₽";
const catalog = [
  {name:"Матовое полотно", rate:750, note:"Ровная поверхность без заметных отражений."},
  {name:"Сатиновое полотно", rate:850, note:"Мягкий блеск при боковом свете."},
  {name:"Глянцевое полотно", rate:950, note:"Выраженные отражения от окон и светильников."},
  {name:"Точечный светильник", rate:500, note:"Пример стоимости одной точки.", control:"lights"},
  {name:"Люстра", rate:950, note:"Пример стоимости крепления одной люстры.", control:"lamps"},
  {name:"Парящий потолок", note:"Подсветка подчёркивает контур помещения."}
];
const rates = {corner:180};
const calc = byId("calc");
const area = byId("area");
const slider = byId("range");
const material = byId("material");
catalog.slice(0,3).forEach(({name}, i) => material.add(new Option(name,i)));

function calculate(){
  if (!calc.checkValidity()){
    byId("total").textContent = "—";
    byId("breakdown").replaceChildren();
    return null;
  }
  const rows = [
    ["Полотно и базовая установка", +area.value * catalog[+material.value].rate],
    ["Углы сверх четырёх", Math.max(0,+byId("corners").value-4)*rates.corner],
    ["Светильники", +byId("lights").value*catalog[3].rate],
    ["Крепления люстр", +byId("lamps").value*catalog[4].rate]
  ];
  const sum = rows.reduce((total,row) => total + row[1],0);
  byId("total").textContent = money(sum);
  byId("breakdown").replaceChildren(...rows.map(([name,value]) => {
    const item = document.createElement("li");
    item.textContent = name + " · " + money(value);
    return item;
  }));
  return sum;
}
slider.addEventListener("input", () => { area.value = slider.value; });
area.addEventListener("input", () => { if(area.validity.valid) slider.value = area.value; });
calc.addEventListener("input", calculate);
calculate();

const request = byId("request");
function openRequest(topic, context = ""){
  byId("request-form").reset();
  byId("request-form").hidden = false;
  byId("form-state").hidden = true;
  byId("topic").value = topic;
  byId("request-context").textContent = context;
  request.showModal();
}
calc.addEventListener("submit", event => {
  event.preventDefault();
  const price = calculate();
  if (price !== null) openRequest("Расчёт", `Пример сметы: ${area.value} м², ${catalog[+material.value].name.toLowerCase()} · ${money(price)}.`);
});
document.querySelectorAll("[data-request]").forEach(button => button.addEventListener("click", () => openRequest(button.dataset.request)));
byId("request-form").addEventListener("submit", event => {
  event.preventDefault();
  event.currentTarget.reset();
  event.currentTarget.hidden = true;
  const state = byId("form-state");
  state.textContent = "Готово. Это демонстрация: заявка не отправлена.";
  state.hidden = false;
});

catalog.forEach((product, index) => {
  const article = document.createElement("article");
  article.dataset.category = index < 3 ? "surface" : "light";
  const title = document.createElement("h3");
  title.textContent = product.name;
  const note = document.createElement("p");
  const unit = index < 3 ? "/м²" : "/шт.";
  note.textContent = [product.note, product.rate ? "Пример: " + money(product.rate) + unit : ""].filter(Boolean).join(" ");
  const pick = document.createElement("button");
  pick.type = "button";
  pick.textContent = index === 5 ? "Обсудить вариант" : "Добавить в расчёт";
  pick.addEventListener("click", () => {
    if(index === 5){ openRequest("Замер",product.name + " · пример комплектации"); return; }
    if(index < 3) material.value = index;
    else {
      const field = byId(product.control);
      field.value = Math.min(+field.max, (+field.value || 0) + 1);
    }
    calculate();
    (index < 3 ? material : byId(product.control)).focus();
  });
  article.append(title,note,pick);
  byId("products").append(article);
});
const filters = [...document.querySelectorAll("[data-filter]")];
filters.forEach(button => button.addEventListener("click", () => {
  filters.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
  [...byId("products").children].forEach(item => { item.hidden = button.dataset.filter !== "all" && item.dataset.category !== button.dataset.filter; });
}));

const gallery = [
  [
    "hero",
    "Кухонный интерьер со скрытой подсветкой"
  ],
  [
    "living",
    "Потолок в спальне с панорамными окнами"
  ],
  [
    "hall",
    "Прямоугольный световой контур"
  ],
  [
    "bath",
    "Синяя подсветка в помещении с бассейном"
  ],
  [
    "track",
    "Потолок с квадратными светильниками"
  ],
  [
    "photo-6",
    "Чёрные светильники и потолочная подсветка"
  ],
  [
    "photo-7",
    "Потолок со встроенными светильниками"
  ],
  [
    "photo-8",
    "Многоуровневый потолок с тёплым светом"
  ],
  [
    "photo-9",
    "Светлая комната с точечным освещением"
  ],
  [
    "photo-10",
    "Потолок с тонкими чёрными линиями"
  ],
  [
    "photo-11",
    "Освещение ванной комнаты"
  ],
  [
    "photo-12",
    "Гостиная с периметральной подсветкой"
  ]
];
const photo = byId("photo-dialog");
const lightButtons = [...document.querySelectorAll("[data-light]")];
lightButtons.forEach(button => button.addEventListener("click", () => {
  const [file, alt] = gallery[+button.dataset.light];
  const image = byId("light-image");
  image.src = "assets/" + file + ".jpg";
  image.alt = alt;
  byId("light-caption").textContent = alt;
  lightButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
}));
let current = 0;
function showImage(index){
  current = (index + gallery.length) % gallery.length;
  const [file, alt] = gallery[current];
  const image = byId("large-photo");
  image.src = "assets/" + file + ".jpg";
  image.alt = alt;
  byId("photo-count").textContent = `${current+1} / ${gallery.length}`;
}
gallery.forEach(([file,alt],index) => {
  const button = document.createElement("button");
  button.type = "button";
  const image = new Image();
  image.src = "assets/" + file + ".jpg";
  image.alt = alt;
  button.append(image);
  button.addEventListener("click",() => { showImage(index); photo.showModal(); });
  byId("gallery").append(button);
});
byId("prev").addEventListener("click",() => showImage(current-1));
byId("next").addEventListener("click",() => showImage(current+1));
photo.addEventListener("keydown",event => {
  if(event.key === "ArrowLeft") showImage(current-1);
  if(event.key === "ArrowRight") showImage(current+1);
});
document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => button.closest("dialog").close()));
