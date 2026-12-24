(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const marker = '__clock_transition';
  let layer, busy = false, forwarding = false, timer;
  function overlay() {
    if (layer) return layer;
    layer = document.createElement('div');
    layer.className = 'page-transition';
    layer.setAttribute('aria-hidden', 'true');
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const major = i % 5 === 0;
      ticks += '<line x1="100" y1="15" x2="100" y2="' + (major ? 26 : 20) +
        '" transform="rotate(' + i * 6 + ' 100 100)" stroke="' +
        (major ? '#e3edf5' : '#adc6da') + '" stroke-width="' + (major ? 2 : 1) + '" />';
    }
    layer.innerHTML = '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="100" cy="100" r="88" fill="none" stroke="#b6d3e8" stroke-opacity=".34"/>' +
      ticks + '<g fill="#e3edf5" font-family="Georgia,serif" font-size="10" text-anchor="middle">' +
      '<text x="100" y="39">12</text><text x="161" y="104">3</text>' +
      '<text x="100" y="169">6</text><text x="39" y="104">9</text></g>' +
      '<g class="transition-hand"><path d="M100 116 L98.5 100 L100 29 L101.5 100 Z" fill="#d5b679"/>' +
      '<circle cx="100" cy="112" r="3" fill="none" stroke="#d5b679" stroke-width="1.5"/></g>' +
      '<circle cx="100" cy="100" r="4" fill="#e8d19b"/></svg>';
    document.body.appendChild(layer);
    return layer;
  }
  function reset() {
    clearTimeout(timer);
    busy = false; forwarding = false;
    if (layer) layer.classList.remove('is-visible');
  }
  function show() {
    const el = overlay();
    // Flush the initial opacity so the fade can run.
    void el.offsetWidth;
    el.classList.add('is-visible');
  }
  function localLink(a) {
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return null;
    const raw = a.getAttribute('href');
    if (!raw || /^(mailto:|tel:|javascript:|data:)/i.test(raw)) return null;
    let url;
    try { url = new URL(raw, location.href); } catch (_) { return null; }
    if (!['file:', 'http:', 'https:'].includes(url.protocol) ||
        url.protocol !== location.protocol || url.host !== location.host) return null;
    if (!url.hash && !/\.html?$/i.test(url.pathname)) return null;
    if (/\.(pdf|png|jpe?g|mp4|zip)$/i.test(url.pathname)) return null;
    return url;
  }
  function sameDocument(url) {
    return url.pathname === location.pathname && url.search === location.search;
  }
  function go(url, link, control) {
    if (sameDocument(url) && link) {
      forwarding = true;
      link.click();
      forwarding = false;
      timer = setTimeout(reset, 160);
    } else {
      url.searchParams.set(marker, String(Date.now()));
      location.assign(url.href);
      // Restore interaction if navigation is cancelled by the browser.
      timer = setTimeout(reset, 4000);
    }
  }
  document.addEventListener('click', e => {
    if (forwarding || reduced.matches || e.defaultPrevented || e.button !== 0 ||
        e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest('a[href]');
    const control = e.target.closest('[data-open]');
    const url = link ? localLink(link) : control ? new URL('index.html?open=' + encodeURIComponent(control.dataset.open) + '#home', location.href) : null;
    if (!url) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (busy) return;
    busy = true; show();
    timer = setTimeout(() => go(url, link, control), 650);
  }, true);
  // Remove the temporary marker as soon as the destination is ready.
  const arrival = new URL(location.href);
  const stamp = Number(arrival.searchParams.get(marker));
  if (stamp) {
    arrival.searchParams.delete(marker);
    try { history.replaceState(history.state, '', arrival.href); } catch (_) {}
    if (!reduced.matches && Math.abs(Date.now() - stamp) < 15000) {
      show();
      requestAnimationFrame(() => requestAnimationFrame(() => { timer = setTimeout(reset, 160); }));
    }
  }
  window.addEventListener('pageshow', e => { if (e.persisted) reset(); });
})();
