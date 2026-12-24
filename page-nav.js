(() => {
  const button = document.getElementById('page-menu'), nav = document.getElementById('page-nav');
  if (!button || !nav) return;
  function closeMenu() { nav.classList.remove('menu-open'); button.setAttribute('aria-expanded', 'false'); }
  button.addEventListener('click', () => {
    const open = nav.classList.toggle('menu-open');
    button.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  document.querySelectorAll('[data-open]').forEach(control => control.addEventListener('click', () => {
    location.href = 'index.html?open=' + encodeURIComponent(control.dataset.open) + '#home';
  }));
  if (/^https?:$/.test(location.protocol)) {
    fetch('/api/visitors', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(data => {
      if (Number.isSafeInteger(data?.count)) document.getElementById('visitor-count').textContent = data.count.toLocaleString();
    }).catch(() => {});
  }
})();
