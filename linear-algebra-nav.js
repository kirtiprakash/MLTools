// Linear algebra uses the existing course drawer and the original lesson nodes.
// Without this enhancement the resource still works as a continuous document.
(() => {
  'use strict';
  const main = document.querySelector('main[data-foundation="linear-algebra"]');
  const byId = id => document.getElementById(id);
  if (!main || main.classList.contains('la-reader')) return;
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const button = (cls, text) => {
    const el = make('button', cls, text);
    el.type = 'button';
    return el;
  };
  const pad = n => String(n).padStart(2, '0');
  const labels = {
    'ml-visual-opening': 'Lab at a glance',
    'foundation-experiment': 'Interactive laboratory',
    'foundation-notebook': 'Python & Colab',
    'foundation-history': 'Historical perspective',
    'ml-check': 'Knowledge check'
  };
  const guide = byId('resource-chapter-guide');
  const toolbar = make('div', 'la-toolbar');
  const actions = make('div', 'la-actions');
  const expand = button('la-action', 'Expand all');
  const collapse = button('la-action', 'Collapse all');
  actions.append(expand, collapse);
  toolbar.append(guide, actions);
  main.prepend(toolbar);
  main.classList.add('la-reader');

  // Build the two views from one sequence. Each original fragment remains the
  // public address of its disclosure, including the experiments inside chapters.
  const parts = [];
  const units = new Map();
  for (const node of main.querySelectorAll(':scope > section, :scope > .stat-part')) {
    const part = node.classList.contains('stat-part');
    const chapter = node.classList.contains('math-lesson');
    const parent = chapter ? parts.at(-1) : null;
    const id = node.id;
    const number = chapter ? pad(id.split('-')[1]) : pad(parts.length + 1);
    const original = node.querySelector(':scope > h2');
    const label = labels[id] || original.textContent;
    const subtitle = part ? node.querySelector('p').textContent : labels[id] ? original.textContent : '';
    const fold = make('details', chapter ? 'la-fold la-chapter' : 'la-fold la-section');
    const head = make('summary', 'la-head');
    const title = make(chapter ? 'h3' : 'h2', 'la-title');
    const name = make('span', 'la-name', label);
    if (subtitle) name.append(make('small', 'la-description', subtitle));
    title.append(make('span', 'la-number', chapter ? 'Ch. ' + number : number), name);
    head.append(title);
    fold.append(head);
    node.replaceWith(fold);
    node.removeAttribute('id');
    fold.id = id;
    const entry = {fold, head, label, number, parent, children: []};
    units.set(id, entry);
    if (chapter) {
      parent.children.push(entry);
      parent.fold.append(fold);
    } else {
      parts.push(entry);
    }
    if (!part) {
      original.remove();
      node.querySelector(':scope > .eyebrow, :scope > .stat-tag')?.remove();
      node.classList.add('la-body');
      fold.append(node);
    }
  }
  for (const group of parts) {
    if (!group.children.length) continue;
    const range = group.children[0].number + '–' + group.children.at(-1).number;
    group.head.querySelector('small').prepend('Chapters ' + range + ' · ');
  }

  const sidebar = byId('ml-sidebar');
  const course = sidebar?.querySelector('.ml-sidebar-content');
  const menu = sidebar?.querySelector('.ml-sidebar-menu');
  let current;
  function mark(entry) {
    if (!entry || !entry.link) return;
    current?.link.removeAttribute('aria-current');
    current?.link.classList.remove('is-current');
    current?.parent?.link.classList.remove('is-current');
    entry.link.setAttribute('aria-current', 'location');
    entry.link.classList.add('is-current');
    entry.parent?.link.classList.add('is-current');
    current = entry;
  }
  function sync() {
    for (const entry of parts) {
      if (!entry.list) continue;
      entry.list.hidden = !entry.fold.open;
      entry.link.setAttribute('aria-expanded', String(entry.fold.open));
    }
    const disclosures = [...main.querySelectorAll('details')];
    expand.disabled = disclosures.every(d => d.open);
    collapse.disabled = disclosures.every(d => !d.open);
  }
  function show(target, focus) {
    if (!target || !main.contains(target)) return;
    for (let el = target; el && el !== main; el = el.parentElement) {
      if (el.tagName === 'DETAILS') el.open = true;
    }
    sync();
    mark(units.get(target.closest('.la-fold')?.id));
    const handle = target.matches('details') ? target.querySelector(':scope > summary') : target;
    if (focus) handle?.focus({preventScroll: true});
    target.scrollIntoView({block: 'start', behavior: 'instant'});
  }
  function targetFor(hash) {
    try { return byId(decodeURIComponent(hash.slice(1))); }
    catch { return null; }
  }
  // Opening before the browser follows a link also handles a repeated hash
  // when a learner has closed its parent since the previous visit.
  function follow(event) {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button || event.ctrlKey ||
        event.metaKey || event.altKey || event.shiftKey) return;
    const target = targetFor(link.hash);
    if (!target || !main.contains(target)) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    show(target, true);
  }
  main.addEventListener('click', follow);
  main.addEventListener('toggle', event => {
    const entry = units.get(event.target.id);
    if (entry && !entry.fold.open && current?.parent === entry) mark(entry);
    sync();
  }, true);
  main.addEventListener('click', event => {
    const head = event.target.closest('.la-head');
    if (head) mark(units.get(head.parentNode.id));
  });
  function setAll(open) {
    for (const el of main.querySelectorAll('details')) el.open = open;
    if (!open) mark(parts[0]);
    sync();
  }
  expand.onclick = () => setAll(true);
  collapse.onclick = () => setAll(false);

  if (course && menu) {
    const mode = make('div', 'ml-path-switch');
    mode.setAttribute('role', 'group');
    mode.setAttribute('aria-label', 'Navigation view');
    const labTab = button('ml-path-switch-button', 'This lab');
    const allTab = button('ml-path-switch-button', 'All laboratories');
    mode.append(labTab, allTab);
    const local = make('div', 'ml-path-local');
    local.id = 'la-local';
    if (!course.id) course.id = 'la-course';
    labTab.setAttribute('aria-controls', local.id);
    allTab.setAttribute('aria-controls', course.id);
    const back = make('a', 'ml-path-back', '← Curriculum overview');
    back.href = 'index.html';
    const nav = make('nav', 'ml-path-nav');
    nav.setAttribute('aria-label', 'Linear algebra sections and chapters');
    local.append(back, make('div', 'ml-path-local-kicker', 'CURRENT LABORATORY'),
      make('div', 'ml-path-lab-title', 'Linear Algebra'), nav);
    course.before(mode);
    course.after(local);
    // The original Contents popover repeats the same lesson list.
    const contents = document.querySelector('[aria-controls="ml-local-contents"]');
    if (contents) contents.hidden = true;
    const continuity = window.MLToolsSidebarContinuity;
    function switchView(which, remember) {
      if (remember) continuity?.save();
      const lab = which === 'lab';
      course.hidden = lab;
      local.hidden = !lab;
      sidebar.classList.toggle('ml-path-sidebar-lab', lab);
      document.body.classList.toggle('ml-path-course-mode', !lab);
      labTab.setAttribute('aria-pressed', String(lab));
      allTab.setAttribute('aria-pressed', String(!lab));
      const label = lab ? 'Laboratory navigation' : 'Course navigation';
      menu.querySelector(':scope > summary').textContent = label;
      sidebar.setAttribute('aria-label', label);
      if (remember) continuity?.setMode(which);
      if (lab) sidebar.scrollTop = 0;
      else continuity?.restore();
    }
    labTab.onclick = () => switchView('lab', true);
    allTab.onclick = () => switchView('course', true);
    for (const entry of parts) {
      const group = entry.children.length > 0;
      const link = group ? button('ml-path-group') : make('a', 'ml-path-group ml-path-leaf');
      entry.link = link;
      link.append(make('span', 'ml-path-num', entry.number), make('span', 'ml-path-group-label', entry.label));
      nav.append(link);
      if (!group) {
        link.href = '#' + entry.fold.id;
        continue;
      }
      const list = make('div', 'ml-path-subnav');
      list.id = 'la-items-' + entry.number;
      entry.list = list;
      link.setAttribute('aria-controls', list.id + ' ' + entry.fold.id);
      link.append(make('span', 'ml-path-arrow'));
      link.onclick = () => {
        mark(entry);
        if (entry.fold.open) {
          entry.fold.open = false;
          sync();
        } else {
          show(entry.fold, false);
        }
      };
      for (const chapter of entry.children) {
        const sub = make('a', 'ml-path-item', chapter.number + '  ' + chapter.label);
        sub.href = '#' + chapter.fold.id;
        sub.dataset.unit = chapter.fold.id;
        chapter.link = sub;
        list.append(sub);
      }
      nav.append(list);
    }
    nav.addEventListener('click', follow);
    mark(parts[0]);
    switchView(continuity?.mode || 'lab', false);
  }

  sync();
  const reveal = () => show(targetFor(location.hash), false);
  window.addEventListener('hashchange', reveal);
  if (location.hash) requestAnimationFrame(reveal);
  // Print all lessons, then restore the exact reading state.
  let wasClosed;
  window.addEventListener('beforeprint', () => {
    wasClosed = [...main.querySelectorAll('details:not([open])')];
    for (const el of wasClosed) el.open = true;
  });
  window.addEventListener('afterprint', () => {
    for (const el of wasClosed || []) el.open = false;
  });
})();
