(() => {
  const list = document.getElementById('store-list');
  const search = document.getElementById('store-search');
  const map = document.getElementById('store-map');
  const title = document.getElementById('map-title');
  const link = document.getElementById('map-link');
  const note = document.getElementById('map-note');
  function showMap(store) {
    const query = store.address ? [store.address, store.city, store.country].filter(Boolean).join(', ')
      : [store.city, store.country].filter(Boolean).join(', ');
    title.textContent = store.address ? store.name : store.city + ' city preview';
    map.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(query) + '&output=embed';
    link.href = store.address
      ? 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(query)
      : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
    link.textContent = store.address ? 'GET DIRECTIONS ↗' : 'OPEN CITY IN GOOGLE MAPS ↗';
    note.textContent = store.address ? 'Directions open in Google Maps.' :
      'City preview only. A verified branch address has not been added yet.';
  }
  function render() {
    const q = search.value.trim().toLowerCase();
    const matches = ALBERTO_STORES.filter(s => [s.name, s.city, s.country, s.address].join(' ').toLowerCase().includes(q));
    list.replaceChildren();
    if (!matches.length) { list.textContent = 'No matching locations found.'; return; }
    matches.forEach(s => {
      const card = document.createElement('article'); card.className = 'locator-card';
      const heading = document.createElement('h3'); heading.textContent = s.name + ' · ' + s.city; card.append(heading);
      const detail = document.createElement('p'); detail.textContent = s.address || 'Branch address coming soon.';
      card.append(detail);
      if (s.hours) { const p = document.createElement('p'); p.textContent = 'Hours: ' + s.hours; card.append(p); }
      if (s.phone) { const a = document.createElement('a'); a.href = 'tel:' + s.phone.replace(/[^+0-9]/g, '');
        a.textContent = 'Call ' + s.phone; card.append(a); }
      const button = document.createElement('button'); button.type = 'button'; button.className = 'button';
      button.textContent = 'VIEW MAP →'; button.addEventListener('click', () => showMap(s));
      card.append(button); list.append(card);
    });
    showMap(matches[0]);
  }
  search.addEventListener('input', render); render();
})();
