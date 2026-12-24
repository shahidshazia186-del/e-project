const $ = id => document.getElementById(id);
const homePage = $('home-page');
const productsPage = $('products-page');
const groups = [...document.querySelectorAll('.product-grid[data-group]')];
const cards = [...document.querySelectorAll('#products-page .product')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let selected = null;
let cart = [];
let favorites = [];

// Sample amounts for products whose HTML says "Price on request".
const demoPrices = {
  rolex: 3500000, techno: 180000, rado: 650000, 'tag-heuer': 850000,
  seiko: 120000, tissot: 210000, longines: 490000, omega: 1800000,
  samsung: 95000, garmin: 145000, 'apple-watch': 125000, huawei: 89000
};
cards.forEach(card => {
  const price = card.querySelector('small');
  const brand = card.closest('[data-group]').dataset.group.toLowerCase().split('/').pop();
  if (price && /price on request/i.test(price.textContent) && demoPrices[brand]) {
    price.textContent = 'PKR ' + demoPrices[brand].toLocaleString('en-PK');
    card.dataset.demoPrice = 'true';
  }
});

// Page navigation
function navigate() {
  updateMenuState();
  const path = (location.hash.slice(1) || 'home').toLowerCase();
  const parts = path.split('/');
  const pages = { technology: 'technology-page', about: 'about-page',
    contact: 'contact-page' };
  const info = pages[path];
  const isProducts = parts[0] === 'products';
  homePage.hidden = isProducts || Boolean(info);
  productsPage.hidden = !isProducts;
  Object.values(pages).forEach(id => { $(id).hidden = id !== info; });
  $('main-nav').classList.remove('menu-open');
  $('menu-button').setAttribute('aria-expanded', 'false');

  if (isProducts) {
    const groupPath = parts.slice(1).join('/');
    let found = false;
    groups.forEach(group => {
      const visible = !groupPath || group.dataset.group.trim().toLowerCase() === groupPath;
      group.hidden = !visible;
      if (visible) found = true;
    });
    const link = [...document.querySelectorAll('.brand-card')].find(a =>
      a.getAttribute('href').toLowerCase() === '#' + path);
    const name = link?.querySelector('strong')?.textContent.trim();
    $('products-title').textContent = !found ? 'Collection Not Found' : name ? name + ' Watches' : 'Shop All Watches';
    $('products-label').textContent = parts[1] ? parts[1].toUpperCase() + ' COLLECTION' : 'THE WATCH EDIT';
    window.scrollTo({ top: 0, behavior: 'instant' });
    cards.filter(card => !card.closest('[hidden]')).forEach(observeReveal);
  } else {
    requestAnimationFrame(() => {
      if (path === 'home' || info) window.scrollTo({ top: 0, behavior: 'instant' });
      else $(path)?.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
    });
  }
}
window.addEventListener('hashchange', navigate);
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    if (link.getAttribute('href').toLowerCase() === location.hash.toLowerCase()) {
      event.preventDefault(); navigate();
    }
  });
});
$('menu-button').addEventListener('click', () => {
  const open = $('main-nav').classList.toggle('menu-open');
  $('menu-button').setAttribute('aria-expanded', String(open));
});
$('main-nav').addEventListener('click', e => {
  if (e.target.closest('a')) {
    $('main-nav').classList.remove('menu-open');
    $('menu-button').setAttribute('aria-expanded', 'false');
  }
});

// Reveal animations
const observer = 'IntersectionObserver' in window && !reduced.matches
  ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('reveal-pending');
        entry.target.classList.add('reveal-ready');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08 }) : null;
function observeReveal(el) {
  if (!observer || !el || el.classList.contains('reveal-ready')) return;
  el.classList.add('reveal-pending'); observer.observe(el);
}
document.querySelectorAll('.story.reveal').forEach(observeReveal);

// Banner slider: automatic every five seconds
const banner = document.querySelector('.banner-slider');
if (banner) {
  const slides = [...banner.querySelectorAll('.banner-slide')];
  let current = 0, timer;
  function show(index) {
    current = index % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === current);
      slide.inert = i !== current;
    });
  }
  function start() {
    clearInterval(timer);
    if (!reduced.matches && !document.hidden && !homePage.hidden && slides.length > 1)
      timer = setInterval(() => show((current + 1) % slides.length), 5000);
  }
  show(0); start();
  document.addEventListener('visibilitychange', start);
  window.addEventListener('hashchange', start);
}

// Product details and dialogs
function getProduct(card) {
  const price = card.querySelector('small').textContent.trim();
  return { card, name: card.dataset.name || card.querySelector('strong').textContent.trim(),
    image: card.querySelector('img').getAttribute('src'), price,
    amount: Number(price.replace(/[^0-9.]/g, '')) || 0,
    model: card.dataset.model || '', description: card.dataset.description || '',
    movement: card.dataset.movement || '', material: card.dataset.material || '',
    caseSize: card.dataset.case || '', water: card.dataset.water || '', warranty: card.dataset.warranty || '' };
}
function openDialog(id) {
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  $(id).showModal(); document.body.classList.add('modal-open');
}
function closeDialog() {
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  document.body.classList.remove('modal-open');
}
document.querySelectorAll('.close').forEach(b => b.addEventListener('click', closeDialog));
document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]')) document.body.classList.remove('modal-open');
  });
  d.addEventListener('click', e => {
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  });
});
function favoriteLabel() {
  $('save-favorite').textContent = selected && favorites.includes(selected.card)
    ? '♥ SAVED TO FAVORITES' : '♡ ADD TO FAVORITES';
}
function showProduct(card) {
  selected = getProduct(card);
  $('detail-image').src = selected.image; $('detail-image').alt = selected.name;
  $('detail-name').textContent = selected.name; $('detail-price').textContent = selected.price;
  $('detail-model').textContent = 'Model: ' + (selected.model || 'Contact store for model details');
  $('detail-description').textContent = selected.description || 'Product description has not been supplied.';
  const specs = $('detail-specs'); specs.replaceChildren();
  [['Movement', selected.movement], ['Material', selected.material], ['Case size', selected.caseSize],
   ['Water resistance', selected.water], ['Warranty', selected.warranty]].forEach(([label, value]) => {
    const li = document.createElement('li'); li.textContent = label + ': ' + (value || 'Contact store for details'); specs.appendChild(li);
  });
  favoriteLabel(); openDialog('product-dialog');
}
cards.forEach(card => card.addEventListener('click', () => showProduct(card)));
$('save-favorite').onclick = () => {
  if (!selected) return;
  const i = favorites.indexOf(selected.card);
  if (i >= 0) {
    favorites.splice(i, 1);
    favoriteLabel();
    updateFavoriteCount();
    return;
  }
  const image = $('detail-image');
  const rect = image.getBoundingClientRect();
  favorites.push(selected.card);
  favoriteLabel();
  updateFavoriteCount();
  closeDialog();
  flyToIcon(image.src, rect, 'favorites-open');
  popBadge($('favorite-count'));
};
function resultRow(container, card) {
  const row = document.createElement('div'), name = document.createElement('span');
  const button = document.createElement('button');
  name.textContent = getProduct(card).name; button.type = 'button'; button.textContent = 'View →';
  button.onclick = () => showProduct(card); row.append(name, button); container.appendChild(row);
}
$('favorites-open').onclick = () => {
  const list = $('favorites-list'); list.replaceChildren();
  if (!favorites.length) list.textContent = 'No favorite watches yet.';
  favorites.forEach(card => resultRow(list, card)); openDialog('favorites-dialog');
};
$('search-open').onclick = () => {
  $('search-input').value = ''; $('search-results').textContent = 'Search by brand, watch name or model.';
  openDialog('search-dialog'); $('search-input').focus();
};
$('search-input').oninput = e => {
  const term = e.target.value.trim().toLowerCase(), area = $('search-results'); area.replaceChildren();
  if (!term) { area.textContent = 'Search by brand, watch name or model.'; return; }
  const matches = cards.filter(card => {
    const p = getProduct(card); return (p.name + ' ' + p.model).toLowerCase().includes(term);
  });
  if (!matches.length) area.textContent = 'No matching watches found.';
  matches.forEach(card => resultRow(area, card));
};



// Smooth, continuous 3D gallery
const track = $('gallery-track');
if (track && cards.length) {
  track.replaceChildren();
  track.classList.add('carousel-stage');
  track.setAttribute('role', 'region');
  track.setAttribute('aria-roledescription', 'carousel');
  let position = 0, previousTime = null, hover = false, keyboardFocus = false;
  let target = null, lastRendered = null;
  const slots = [];
  const wrap = n => (n % cards.length + cards.length) % cards.length;

  function fill(slot, index) {
    slot.index = index;
    const product = getProduct(cards[wrap(index)]);
    slot.button.querySelector('img').src = product.image;
    slot.button.querySelector('img').alt = product.name;
    slot.button.querySelector('.carousel-name').textContent = product.name;
    slot.button.querySelector('.carousel-price').textContent = product.price;
    slot.button.setAttribute('aria-label', product.name + ', ' + product.price);
  }
  for (let i = 0; i < 9; i++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'carousel-card';
    const image = document.createElement('img');
    const name = document.createElement('span');
    const price = document.createElement('span');
    name.className = 'carousel-name';
    price.className = 'carousel-price';
    button.append(image, name, price);
    const slot = { button, index: null };
    button.addEventListener('click', () => showProduct(cards[wrap(slot.index)]));
    track.appendChild(button);
    slots.push(slot);
  }

  function render() {
    if (lastRendered === position) return;
    lastRendered = position;
    const middle = Math.round(position);
    for (let n = -4; n <= 4; n++) {
      const index = middle + n;
      const slot = slots[wrapSlot(index)];
      if (slot.index !== index) fill(slot, index);
      const offset = index - position;
      const distance = Math.abs(offset);
      const opacity = Math.max(0, Math.min(1, (3.15 - distance) / .8));
      slot.button.style.setProperty('--offset', offset);
      slot.button.style.setProperty('--distance', distance);
      slot.button.style.setProperty('--card-opacity', opacity);
      slot.button.style.zIndex = String(100 - Math.round(distance * 10));
      slot.button.tabIndex = n === 0 ? 0 : -1;
      slot.button.setAttribute('aria-hidden', String(distance >= 3.15));
      slot.button.style.pointerEvents = distance >= 3.15 ? 'none' : '';
    }
  }
  function wrapSlot(index) { return (index % slots.length + slots.length) % slots.length; }
  function tick(time) {
    const dt = previousTime === null ? 0 : Math.min((time - previousTime) / 1000, .05);
    previousTime = time;
    if (!document.hidden && !homePage.hidden) {
      if (target !== null) {
        const delta = target - position;
        if (Math.abs(delta) < .002) { position = target; target = null; }
        else position += delta * Math.min(1, dt * 8);
      } else if (!hover && !keyboardFocus && !reduced.matches) {
        position += dt * .18;
      }
      render();
    }
    requestAnimationFrame(tick);
  }
  const gallery = track.closest('.gallery-slider');
  gallery.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') hover = true; });
  gallery.addEventListener('pointerleave', () => { hover = false; previousTime = null; });
  gallery.addEventListener('focusin', e => { keyboardFocus = e.target.matches(':focus-visible'); });
  gallery.addEventListener('focusout', e => {
    if (!gallery.contains(e.relatedTarget)) keyboardFocus = false;
  });
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      target = Math.round(position) + (e.key === 'ArrowLeft' ? -1 : 1);
      if (reduced.matches) { position = target; target = null; render(); }
    }
  });
  document.addEventListener('visibilitychange', () => { previousTime = null; });
  render();
  requestAnimationFrame(tick);
}

// Shopping bag and demo checkout
function total() { return cart.reduce((sum, card) => sum + getProduct(card).amount, 0); }
function updateCart() {
  $('cart-count').textContent = cart.length;
  const area = $('cart-items'); area.replaceChildren();
  if (!cart.length) area.textContent = 'Your shopping bag is empty.';
  cart.forEach((card, index) => {
    const p = getProduct(card), row = document.createElement('div');
    const name = document.createElement('span'), remove = document.createElement('button');
    name.textContent = p.name + ' — ' + p.price; remove.type = 'button'; remove.textContent = 'Remove';
    remove.onclick = () => { cart.splice(index, 1); updateCart(); };
    row.append(name, remove); area.appendChild(row);
  });
  $('cart-total').textContent = cart.length ? 'Total: PKR ' + total().toLocaleString('en-PK') : '';
  $('checkout').disabled = !cart.length;
}
$('add-cart').onclick = () => {
  if (!selected) return;
  const image = $('detail-image');
  cart.push(selected.card); updateCart();
  const rect = image.getBoundingClientRect();
  closeDialog();
  flyToIcon(image.src, rect, 'cart-open');
  popBadge($('cart-count'));
};
$('cart-open').onclick = () => { updateCart(); openDialog('cart-dialog'); };
function cartText() { return cart.map(card => { const p = getProduct(card); return p.name + ' — ' + p.price; }).join('\n'); }
$('checkout').onclick = () => { if (cart.length) { $('order-summary').textContent = cartText(); openDialog('order-dialog'); } };
$('order-form').addEventListener('submit', e => {
  e.preventDefault(); if (!cart.length) return;
  const data = Object.fromEntries(new FormData(e.currentTarget));
  $('confirmation').textContent = 'Items:\n' + cartText() + '\n\nName: ' + data.name +
    '\nPhone: ' + data.phone + '\nEmail: ' + (data.email || 'Not provided') + '\nAddress: ' + data.address +
    '\nTotal: PKR ' + total().toLocaleString('en-PK') + '\n\nDemo summary. No order was sent.';
  cart = []; updateCart(); e.currentTarget.reset(); openDialog('confirmation-dialog');
});

// Demo feedback and contact forms
['feedback', 'contact'].forEach(type => {
  $(type + '-form').addEventListener('submit', e => {
    e.preventDefault(); const data = Object.fromEntries(new FormData(e.currentTarget));
    $(type + '-status').textContent = type === 'feedback'
      ? `Demo feedback for ${data.name}: ${data.rating}/5 — ${data.feedback}`
      : `Demo message from ${data.name}: ${data.message}`;
    e.currentTarget.reset();
  });
});
updateCart();
navigate();


// Navbar counters and movement
function updateFavoriteCount() {
  $('favorite-count').textContent = favorites.length;
}
function popBadge(el) {
  if (!el || reduced.matches) return;
  el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.55)' },
    { transform: 'scale(.92)' }, { transform: 'scale(1)' }], { duration: 420 });
}
function flyToIcon(src, from, targetId) {
  const target = $(targetId);
  if (!target || reduced.matches || !from.width) return;
  const to = target.getBoundingClientRect();
  const img = document.createElement('img');
  img.src = src; img.alt = ''; img.className = 'flying-watch';
  Object.assign(img.style, { left: from.left + 'px', top: from.top + 'px' });
  document.body.appendChild(img);
  const dx = to.left + to.width / 2 - from.left - 22;
  const dy = to.top + to.height / 2 - from.top - 22;
  const animation = img.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${dx}px,${dy}px) scale(.15)`, opacity: .25 }
  ], { duration: 650, easing: 'cubic-bezier(.3,.7,.2,1)' });
  animation.finished.catch(() => {}).finally(() => img.remove());
}
updateFavoriteCount();

// Pointer tilt for collection cards
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced.matches) {
  document.querySelectorAll('.collection-card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.setProperty('--tilt-x', `${-y * 10}deg`);
      card.style.setProperty('--tilt-y', `${x * 10}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--tilt-x'); card.style.removeProperty('--tilt-y');
    });
  });
}

// Button ripple
document.addEventListener('pointerdown', e => {
  const button = e.target.closest('button, .button, .back-home');
  if (!button || reduced.matches || button.disabled) return;
  const r = button.getBoundingClientRect();
  const wave = document.createElement('span');
  wave.className = 'ripple-wave';
  const size = Math.max(r.width, r.height) * 2;
  Object.assign(wave.style, { width: size + 'px', height: size + 'px',
    left: e.clientX - r.left - size / 2 + 'px', top: e.clientY - r.top - size / 2 + 'px' });
  button.classList.add('ripple-host'); button.appendChild(wave);
  wave.addEventListener('animationend', () => { wave.remove(); button.classList.remove('ripple-host'); }, { once: true });
});

// Story parallax, updated once per animation frame
const story = document.querySelector('.story');
if (story && !reduced.matches) {
  let ticking = false;
  function updateStory() {
    const r = story.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const offset = Math.max(-18, Math.min(18, (innerHeight / 2 - r.top - r.height / 2) * .045));
      story.style.setProperty('--story-offset', offset + 'px');
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateStory); }
  }, { passive: true });
}


// Navigation state
function updateMenuState() {
  const path = (location.hash.slice(1) || 'home').toLowerCase();
  const section = path.startsWith('products') ? 'products' :
    path === 'story' ? 'technology' : path.startsWith('brands-') || path === 'collections' ? 'home' : path;
  document.querySelectorAll('#main-nav a').forEach(link => {
    const active = link.getAttribute('href') === (section === 'technology' ? '#story' : '#' + section);
    link.classList.toggle('current', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}
let toastTimer;
function showToast(message) {
  const toast = $('store-toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2800);
}

// Shared visitor count is available when served by server.js.
async function loadVisitors() {
  if (!/^https?:$/.test(location.protocol)) return;
  try {
    const response = await fetch('/api/visitors', { credentials: 'same-origin', cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    if (Number.isSafeInteger(data.count) && data.count >= 0)
      $('visitor-count').textContent = data.count.toLocaleString();
  } catch { /* Static hosting has no visitor endpoint. */ }
}
loadVisitors();

// Local date, time and permission-based location
function updateClock() {
  const now = new Date();
  const date = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(now);
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(now);
  document.querySelectorAll('.ticker-date').forEach(el => { el.textContent = date; });
  document.querySelectorAll('.ticker-time').forEach(el => { el.textContent = time; });
}
function setLocation(label) {
  document.querySelectorAll('.ticker-location').forEach(el => { el.textContent = label; });
}
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local time';
setLocation('Time zone: ' + zone.replaceAll('_', ' '));
function locate() {
  if (!navigator.geolocation) { showToast('Location is unavailable in this browser.'); return; }
  navigator.geolocation.getCurrentPosition(position => {
    const { latitude, longitude } = position.coords;
    setLocation(`Location: ${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`);
    $('locate-button').textContent = 'Location enabled';
  }, () => showToast('Location unavailable. Check browser permission and HTTPS.'),
  { timeout: 10000, maximumAge: 300000 });
}
$('locate-button').addEventListener('click', locate);
if (navigator.permissions?.query) {
  navigator.permissions.query({ name: 'geolocation' }).then(permission => {
    if (permission.state === 'granted') locate();
  }).catch(() => {});
}
updateClock();
setInterval(updateClock, 1000);


// Scroll reveals across all pages
if ('IntersectionObserver' in window && !reduced.matches) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -24px 0px' });

  const targets = document.querySelectorAll(
    '#home-page .section-title, #home-page .collection-card, ' +
    '#home-page .brand-card, #home-page .trust-row article, ' +
    '#home-page .benefit-row > span, #home-page .story-copy, ' +
    '#home-page .gallery-slider, .technology-page .section-title, ' +
    '.technology-grid article, .information-grid .info-card, ' +
    '#products-page .section-title, .technology-page .technology-note, ' +
    '.technology-page .bottom-back, .information-page .section-title, ' +
    '.footer-column, .footer-bottom'
  );
  targets.forEach(el => {
    const siblings = [...el.parentElement.children].filter(node => node.matches(
      '.collection-card, .brand-card, article, .info-card'
    ));
    const index = Math.max(0, siblings.indexOf(el));
    el.style.setProperty('--reveal-delay', (index % 4) * 70 + 'ms');
    el.classList.add('scroll-reveal');
    revealObserver.observe(el);
  });
}

// Magnetic buttons
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  document.querySelectorAll('.button, .back-home').forEach(button => {
    button.classList.add('magnetic-button');
    button.addEventListener('pointermove', event => {
      if (!finePointer.matches || motion.matches || event.pointerType === 'touch') return;
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * .12;
      const y = (event.clientY - rect.top - rect.height / 2) * .12;
      button.style.translate = x + 'px ' + y + 'px';
    });
    const reset = () => button.style.removeProperty('translate');
    button.addEventListener('pointerleave', reset);
    button.addEventListener('pointercancel', reset);
    button.addEventListener('blur', reset);
  });

})();


// Open a shopping dialog when coming from a standalone page.
const requestedDialog = new URLSearchParams(location.search).get('open');
if (['search-open', 'favorites-open', 'cart-open'].includes(requestedDialog)) {
  const url = new URL(location.href);
  url.searchParams.delete('open');
  history.replaceState(null, '', url);
  document.getElementById(requestedDialog)?.click();
}
