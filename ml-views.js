// The About page only reads a snapshot. Fetching a live badge here would
// register a new view for every lab whenever someone checked the total.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const flags = byId('ml-flags');
  function flagError() {
    flags.hidden = true;
    byId('ml-flag-message').hidden = false;
  }
  flags.addEventListener('error', flagError);
  if (flags.complete && !flags.naturalWidth) flagError();

  const labs = Array.from(document.querySelectorAll('#ml-sidebar .ml-sidebar-labs a:not(.ml-sidebar-overview)'))
    .map(a => ({name: a.textContent.trim(), url: a.getAttribute('href')}))
    .filter(lab => /^[a-z0-9-]+\.html$/.test(lab.url))
    .map(lab => ({...lab, id: lab.url.slice(0, -5)}));
  const status = byId('ml-view-status');
  const rows = byId('ml-lab-rows');
  const toggle = byId('ml-show-labs');
  const number = new Intl.NumberFormat('en-GB');
  const date = new Intl.DateTimeFormat('en-GB', {
    day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit', timeZone:'UTC'
  });
  const limit = 5;

  function expand(open) {
    Array.from(rows.children).forEach((tr, i) => { tr.hidden = !open && i >= limit; });
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Show fewer labs ↑' : 'Show all ' + labs.length + ' labs ↓';
  }
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    expand(open);
    if (!open) byId('lab-views-title').scrollIntoView({block:'nearest'});
  });

  function render(data, fallback) {
    const list = labs.map(lab => {
      const v = data.views[lab.id];
      return {...lab, count: Number.isSafeInteger(v) && v >= 0 ? v : null};
    });
    const known = list.filter(item => item.count !== null);
    if (!known.length || !Number.isFinite(Date.parse(data.updated))) throw new Error('Missing counts');
    list.sort((a,b) => (b.count ?? -1) - (a.count ?? -1));
    const fragment = document.createDocumentFragment();
    for (const lab of list) {
      const tr = document.createElement('tr');
      const title = document.createElement('th');
      title.scope = 'row';
      const link = document.createElement('a');
      link.href = lab.url;
      link.textContent = lab.name;
      title.append(link);
      const views = document.createElement('td');
      views.textContent = lab.count === null ? '—' : number.format(lab.count);
      tr.append(title, views);
      fragment.append(tr);
    }
    rows.replaceChildren(fragment);
    const total = known.reduce((sum, item) => sum + item.count, 0);
    byId('ml-view-total').textContent = number.format(total);
    byId('ml-total-label').textContent = known.length === labs.length ?
      'Total for all ' + labs.length + ' labs' : 'Subtotal for ' + known.length + ' of ' + labs.length + ' labs';
    toggle.hidden = labs.length <= limit;
    expand(false);
    byId('ml-view-counts').hidden = false;
    const stamp = date.format(new Date(data.updated)) + ' UTC.';
    const older = known.some(lab => lab.count > 0 && data.unrefreshed?.includes(lab.id));
    status.textContent = (fallback ? 'Saved counts from ' : 'Last checked ') + stamp +
      ' Counts start when tracking begins for each lab.' +
      (older ? ' Some labs show their last available count.' : '');
  }

  async function load(url, fallback) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    try {
      const res = await fetch(url, {signal: controller.signal, credentials:'omit', referrerPolicy:'no-referrer'});
      if (!res.ok) throw new Error('Snapshot not available');
      render(await res.json(), fallback);
    } finally {
      clearTimeout(timer);
    }
  }
  load('https://raw.githubusercontent.com/kirtiprakash/MLTools/lab-statistics/lab-views.json', false)
    .catch(() => load('lab-views-initial.json', true))
    .catch(() => { status.textContent = 'Lab counts are temporarily unavailable. Please try again later.'; });
})();
