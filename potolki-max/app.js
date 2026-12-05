(() => {
  const data = window.siteData;
  if (!data) return;

  document.querySelectorAll('[data-phone-link]').forEach((link) => {
    link.href = data.phoneHref;
    if (link.classList.contains('header-phone') || link.classList.contains('contact-phone')) {
      link.textContent = data.phone;
    }
  });
  document.querySelectorAll('[data-map-link]').forEach((link) => {
    link.href = data.mapUrl;
  });
  document.querySelectorAll('[data-field]').forEach((element) => {
    const key = element.dataset.field;
    if (typeof data[key] === 'string') element.textContent = data[key];
  });
  document.querySelector('[data-rating-summary]').textContent = `${data.ratingsCount} · ${data.reviewsCount} на Яндекс Картах`;
  document.getElementById('year').textContent = String(new Date().getFullYear());

  const gallery = document.getElementById('gallery');
  for (const photo of data.photos) {
    const figure = document.createElement('figure');
    figure.className = 'gallery-item';
    const image = document.createElement('img');
    image.src = photo.src;
    image.alt = photo.alt;
    image.loading = 'eager';
    image.decoding = 'async';
    const caption = document.createElement('figcaption');
    const label = document.createElement('small');
    label.textContent = 'ФОТО ИЗ КАРТОЧКИ КОМПАНИИ';
    caption.append(label, document.createTextNode(photo.caption));
    figure.append(image, caption);
    gallery.append(figure);
  }

  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const closeMenu = () => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Открыть меню');
    menu.hidden = true;
  };
  toggle.addEventListener('click', () => {
    const opening = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(opening));
    toggle.setAttribute('aria-label', opening ? 'Закрыть меню' : 'Открыть меню');
    menu.hidden = !opening;
  });
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 800) closeMenu();
  });
})();
