const directoryURL = "https://script.google.com/macros/s/AKfycbz_B46HQtjrmLHObbJJ6BRGirfF8-h-x9l281y6so2Rdo2NZ7t8VKl9bblekEVBJrvz/exec";

function directory() {
  const list = document.getElementById('company-list');
  const config = window.OJT_RESOURCES;

  if (!list || !config) return;

  const make = (tag, value, cls = '') => {
    const el = document.createElement(tag);
    el.textContent = value;
    el.className = cls;
    return el;
  };

  const search = make('input', '');
  const status = make('p', '', 'template-note');
  const button = make('button', 'Refresh list', 'resource-action secondary');

  search.type = 'search';
  search.placeholder = 'Search by company or location';
  search.setAttribute('aria-label', search.placeholder);
  search.style.cssText = 'flex:1 1 220px;min-width:0;padding:12px;border:1px solid #cdb98f;border-radius:10px;font:inherit';

  button.type = 'button';
  status.setAttribute('role', 'status');

  const bar = make('div', '');
  bar.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap';
  bar.append(search, button);

  if (list.previousElementSibling?.tagName === 'P') {
    list.previousElementSibling.textContent =
      'Explore host company references. Confirm openings and placement requirements directly with each company.';
  }

  list.before(bar, status);

  let note = 'Saved references';
  let busy = false;
  let last = 0;

  function show(c) {
    const body = document.getElementById('company-content');

    body.replaceChildren(
      make('h2', c.name),
      make('p', c.location || 'Location not listed')
    );

    if (c.year) {
      body.append(make('p', 'Last hosted: AY ' + c.year));
    }

    if (c.website) {
      try {
        const url = new URL(c.website);

        if (url.protocol === 'https:' &&
            !url.username && !url.password) {
          const a = make(
            'a',
            'Visit company website',
            'resource-action secondary'
          );

          a.href = url.href;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          body.append(a);
        }
      } catch {}
    }

    body.append(make(
      'p',
      'A listing does not guarantee an opening or placement.',
      'template-note'
    ));

    document.getElementById('company-dialog').showModal();
  }

  function draw() {
    const q = search.value.trim().toLowerCase();
    const cards = [];

    for (const c of config.companies) {
      if (!(c.name + ' ' + c.location)
          .toLowerCase().includes(q)) continue;

      const card = make('div', '');
      const link = make('button', c.name, 'company-details-button');

      link.type = 'button';
      link.onclick = () => show(c);

      card.append(
        link,
        make('p', c.location || 'Location not listed')
      );

      cards.push(card);
    }

    list.replaceChildren(...cards);

    status.textContent = note + ' · ' +
      (cards.length
        ? cards.length + ' of ' + config.companies.length + ' shown'
        : 'No matches');
  }

  function updateOptions() {
    for (const s of document.querySelectorAll('#company select')) {
      if (s.options[0]?.value !== 'new') continue;

      const current = s.value;

      s.replaceChildren(
        s.options[0],
        ...config.companies.map(c => new Option(c.name, c.name))
      );

      if (current && ![...s.options].some(o => o.value === current)) {
        s.add(new Option(current + ' (current draft)', current));
      }

      s.value = current || 'new';
    }
  }

  async function refresh() {
    if (busy || !directoryURL) return;

    busy = true;
    button.disabled = true;
    button.textContent = 'Refreshing…';
    last = Date.now();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    try {
      const r = await fetch(directoryURL, {
        signal: controller.signal,
        credentials: 'omit',
        cache: 'no-store'
      });

      if (!r.ok) throw Error();

      const { companies } = await r.json();

      if (!Array.isArray(companies) ||
          !companies.every(c =>
            typeof c?.name === 'string' &&
            c.name.trim() &&
            typeof c.location === 'string'
          )) throw Error();

      config.companies = companies.sort(
        (a, b) => a.name.localeCompare(b.name)
      );

      note = 'Updated ' + new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      });

      updateOptions();

    } catch {
      note = 'Could not refresh. Showing the last available list';
    } finally {
      clearTimeout(timer);
      busy = false;
      button.disabled = false;
      button.textContent = 'Refresh list';
      draw();
    }
  }

  search.oninput = draw;
  button.onclick = refresh;
  draw();
  refresh();

  setInterval(() => {
    if (!document.hidden && Date.now() - last >= 120000) {
      refresh();
    }
  }, 120000);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - last > 60000) {
      refresh();
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', directory);
} else {
  directory();
}
