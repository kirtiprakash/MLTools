// The top-level sections and the resource reader share one course drawer.
// Original controls and lesson nodes still work without the drawer.
(() => {
  'use strict';
  const main = document.querySelector('body > main');
  const tab = document.querySelector('header [data-header-tabs] a[aria-current="page"]');
  const tabPage = tab?.getAttribute('href');
  const siteSection = ['atlas.html', 'ml-stories.html', 'about.html'].includes(tabPage);
  const byId = id => document.getElementById(id);
  if (!main || (!siteSection && !main.matches('[data-foundation], [data-resource]')) ||
      main.classList.contains('mr-reader') || byId('mr-local')) return;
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
  const key = main.dataset.foundation || main.dataset.resource;
  const hub = key === 'resources';
  const reading = key === 'references';
  const handbook = key === 'handbook';
  const statistics = key === 'statistics-inference';
  const title = ({
    'python-foundations':'Python', 'linear-algebra':'Linear Algebra',
    'probability':'Probability', 'calculus-odes':'Calculus & ODEs',
    'statistics-inference':'Statistics & Inference',
    'mathematical-optimisation':'Mathematical Optimisation',
    'information-theory':'Information Theory', 'discrete-mathematics':'Discrete Mathematics',
    resources:'Learning resources', datasets:'Dataset Library', notation:'Mathematical Notation',
    handbook:'Revision Handbook', references:'Recommended Reading'
  })[key] || document.querySelector('h1').textContent;
  const sidebar = byId('ml-sidebar');
  const course = sidebar?.querySelector('.ml-sidebar-content');
  const menu = sidebar?.querySelector('.ml-sidebar-menu');
  if (siteSection) {
    if (course && menu) sectionLinks(mountNavigation());
    return;
  }
  const labels = {
    'ml-visual-opening': 'Lab at a glance',
    'foundation-experiment': 'Interactive laboratory',
    'foundation-notebook': 'Python & Colab',
    'foundation-history': 'Historical perspective',
    'stat-history': 'Historical perspective',
    'ml-check': 'Knowledge check',
    'resource-notebook': 'Python & Colab'
  };
  main.classList.add('mr-reader');
  const toolbar = make('div', 'mr-toolbar');
  const actions = make('div', 'mr-actions');
  const expand = reading ? byId('ml-ref-expand') : button('mr-action', 'Expand all');
  const collapse = reading ? byId('ml-ref-collapse') : button('mr-action', 'Collapse all');
  let guide = main.querySelector('.stat-guide');
  if (handbook) {
    const toc = main.querySelector('.toc');
    guide = make('details','stat-guide');
    const heading = toc.querySelector('h2');
    guide.append(make('summary','',heading.textContent),toc);
    heading.remove();
  }
  if (guide) {
    if (!guide.id) guide.id = 'resource-chapter-guide';
    toolbar.append(guide);
  }
  if (!reading) {
    actions.append(expand,collapse);
    toolbar.append(actions);
    main.prepend(toolbar);
  }

  // One set of headings drives both views. Keep the live lesson elements so
  // moving or closing a section preserves its inputs, figures and listeners.
  const parts = [];
  const units = new Map();
  function register(fold, label, parent, number) {
    const entry = {fold, label, number, parent, children: []};
    units.set(fold.id, entry);
    (parent ? parent.children : parts).push(entry);
    return entry;
  }
  function add(node, id, label, caption, parent, chapterNumber) {
    const number = pad(parent ? chapterNumber : parts.length + 1);
    const fold = make('details', parent ? 'mr-fold mr-chapter' : 'mr-fold mr-section');
    const head = make('summary', 'mr-head');
    const heading = make(parent ? 'h3' : 'h2','mr-title');
    const name = make('span','mr-name',label);
    const original = node.querySelector(':scope > h2');
    if (original?.id) heading.id = original.id;
    if (node.getAttribute('aria-labelledby') === heading.id) {
      fold.setAttribute('aria-labelledby',heading.id);
      node.removeAttribute('aria-labelledby');
    }
    original?.remove();
    node.querySelector(':scope > .eyebrow, :scope > .stat-tag, :scope > .stc-kicker, :scope > .ml-resource-kicker')?.remove();
    if (caption) name.append(make('small','mr-description',caption));
    const prefix = parent ? (handbook ? 'Lab ' : 'Ch. ') : '';
    heading.append(make('span','mr-number',prefix + number),name);
    head.append(heading);
    fold.append(head);
    node.replaceWith(fold);
    node.removeAttribute('id');
    fold.id = id;
    if (parent) parent.fold.append(fold);
    if (node.classList.contains('stat-part')) {
      // A part heading has no separate lesson body.
      fold.classList.add('mr-part');
    } else {
      node.classList.add('mr-body');
      fold.append(node);
    }
    return register(fold, label, parent, number);
  }
  function addSection(node, id = node.id) {
    const heading = node.querySelector(':scope > h2').textContent.trim();
    let subtitle = labels[id] ? heading : '';
    if (statistics && id === 'ml-check') subtitle = 'Chapter 12 · ' + heading;
    return add(node, id, labels[id] || heading, subtitle);
  }

  if (main.dataset.foundation) {
    // The Statistics guide and Colab links originally sit inside its opening.
    // Chapter numbers come from the printed sequence, never legacy URL IDs.
    if (statistics) {
      const notebook = byId('ml-visual-opening').querySelector(':scope > details');
      const section = make('section','res-chapter');
      section.id = 'foundation-notebook';
      section.append(make('h2','',notebook.querySelector('summary').textContent));
      notebook.querySelector('summary').remove();
      section.append(...notebook.childNodes);
      notebook.remove();
      byId('stat-history').before(section);
    }
    let group, count = 0;
    for (const node of main.querySelectorAll(':scope > section, :scope > .stat-part')) {
      if (node.classList.contains('stat-part')) {
        group = add(node,node.id,node.querySelector('h2').textContent,node.querySelector('p').textContent);
      } else if (labels[node.id]) {
        addSection(node);
      } else {
        add(node,node.id,node.querySelector('h2').textContent,'',group,++count);
      }
    }
  } else if (hub) {
    for (const node of main.querySelectorAll('.resource-hub > section')) {
      const reference = node.classList.contains('resource-ref');
      const cards = [...node.querySelectorAll('.foundation-card')].map(card => ({
        label: card.querySelector('h3').textContent.trim(),
        url: card.querySelector('a[href$=".html"]').getAttribute('href')
      }));
      const label = reference ? 'Reference library' : 'Mathematics and programming';
      const item = add(node,reference ? 'reference-library' : 'foundations',
        label,cards.map(card => card.label).join(' · '));
      item.cards = cards;
    }
  } else {
    const companion = main.querySelector('.ml-resource-companion');
    if (key === 'datasets') {
      // The feature explorer is served in a separate aside after main.
      const panel = document.querySelector('body > .ml-data-panel');
      const explorer = panel.querySelector('details');
      explorer.querySelector('summary').remove();
      panel.replaceChildren(...explorer.childNodes);
      toolbar.after(panel);
      add(panel,'dataset-explorer','Explore public datasets','Choose a dataset, compare two features and reveal the labels.');
    }
    if (handbook) {
      const starts = {
        intelligence: 'Getting started',
        'linear-regression': 'Regression and evaluation',
        'decision-trees': 'Trees, ensembles and kernels',
        clustering: 'Finding structure in data',
        optimisation: 'Optimisation and reinforcement learning'
      };
      let group, count = 0;
      for (const node of main.querySelectorAll(':scope > section')) {
        if (node === companion) continue;
        if (starts[node.id]) {
          const part = make('div','stat-part');
          node.before(part);
          group = add(part,'topics-' + node.id,starts[node.id],'');
        }
        if (node.id && node.id !== 'model-comparison') {
          node.querySelector(':scope > .tag')?.remove();
          add(node,node.id,node.querySelector('h2').textContent,'',group,++count);
        } else {
          addSection(node,node.id || (count ? 'reproduce' : 'choose-an-algorithm'));
        }
      }
    } else if (reading) {
      // Preserve the existing search, counts and reference lists.
      const ids = ['textbooks','intelligence-reading','regression-reading','trees-reading',
        'structure-reading','relational-generative-reading','optimisation-reading',
        'reinforcement-reading','capstone-reading'];
      main.querySelectorAll('.ml-ref-group').forEach((fold,i) => {
        if (!fold.id) fold.id = ids[i];
        const summary = fold.querySelector('summary');
        const label = summary.querySelector('span').textContent;
        fold.classList.add('mr-fold','mr-section');
        const name = make('span','mr-name',label);
        const count = summary.querySelector('.ml-ref-count');
        count.classList.add('mr-description');
        name.append(count);
        const heading = make('h2','mr-title');
        heading.append(make('span','mr-number',pad(i+1)),name);
        summary.replaceChildren(heading);
        summary.classList.add('mr-head');
        register(fold,label,null,pad(i+1));
      });
    } else {
      const ids = key === 'datasets' ? ['benchmarks','dataset-catalogue'] :
        ['common-symbols','distinctions','evaluation-notation'];
      main.querySelectorAll(':scope > section:not(.ml-resource-companion)').forEach((node,i) => {
        addSection(node,ids[i]);
      });
    }
    const last = parts.at(-1);
    last.fold.after(companion);
    addSection(companion,'resource-notebook');
  }
  for (const group of parts) {
    if (!group.children.length) continue;
    const first = group.children[0], last = group.children.at(-1);
    const range = first === last ? 'Chapter ' + first.number :
      (handbook ? 'Labs ' : 'Chapters ') + first.number + '–' + last.number;
    const description = group.fold.querySelector('.mr-description');
    if (description) description.prepend(range + ' · ');
    else group.fold.querySelector('.mr-name').append(make('small','mr-description',range));
  }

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
    if (reading) {
      for (const part of parts) {
        if (part.link) part.link.hidden = part.fold.hidden;
      }
    }
    const disclosures = [...main.querySelectorAll('details:not([hidden])')];
    expand.disabled = disclosures.every(d => d.open);
    collapse.disabled = disclosures.every(d => !d.open);
  }
  function show(target, focus) {
    if (!target || !main.contains(target)) return;
    if (reading && target.closest('.ml-ref-group[hidden]')) {
      const field = byId('ml-ref-search');
      field.value = '';
      field.dispatchEvent(new Event('input'));
    }
    for (let el = target; el && el !== main; el = el.parentElement) {
      if (el.tagName === 'DETAILS') el.open = true;
    }
    sync();
    mark(units.get(target.closest('.mr-fold')?.id));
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
  if (reading) byId('ml-ref-search').addEventListener('input', () => {
    sync();
    if (current?.fold.hidden) mark(parts.find(entry => !entry.fold.hidden));
  });
  main.addEventListener('toggle', event => {
    const entry = units.get(event.target.id);
    if (entry && !entry.fold.open && current?.parent === entry) mark(entry);
    sync();
  }, true);
  main.addEventListener('click', event => {
    const head = event.target.closest('.mr-head');
    if (head) mark(units.get(head.parentNode.id));
  });
  function setAll(open) {
    for (const el of main.querySelectorAll('details')) el.open = open && !el.hidden;
    if (!open) mark(parts.find(entry => !entry.fold.hidden));
    sync();
  }
  expand.onclick = () => setAll(true);
  collapse.onclick = () => setAll(false);

  function mountNavigation() {
    const overview = hub || siteSection;
    const mode = make('div', 'ml-path-switch');
    mode.setAttribute('role', 'group');
    mode.setAttribute('aria-label', 'Navigation view');
    const labTab = button('ml-path-switch-button', overview ? 'This page' : 'This lab');
    const allTab = button('ml-path-switch-button', 'All laboratories');
    mode.append(labTab, allTab);
    const local = make('div', 'ml-path-local');
    local.id = 'mr-local';
    if (!course.id) course.id = 'mr-course';
    labTab.setAttribute('aria-controls', local.id);
    allTab.setAttribute('aria-controls', course.id);
    const nav = make('nav', 'ml-path-nav');
    if (overview) {
      const name = tab.textContent.trim();
      nav.setAttribute('aria-label', name + ' sections');
      local.append(make('div', 'ml-sidebar-heading', name), nav);
    } else {
      const back = make('a', 'ml-path-back', '← Learning resources');
      back.href = 'resources.html';
      nav.setAttribute('aria-label', title + ' sections and chapters');
      local.append(back, make('div', 'ml-path-local-kicker', main.dataset.foundation ? 'CURRENT LABORATORY' : 'RESOURCES'),
        make('div', 'ml-path-lab-title', title), nav);
    }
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
      const label = lab && !overview ? 'Laboratory navigation' : 'Course navigation';
      menu.querySelector(':scope > summary').textContent = label;
      sidebar.setAttribute('aria-label', label);
      if (remember) continuity?.setMode(which);
      if (lab) sidebar.scrollTop = 0;
      else continuity?.restore();
    }
    labTab.onclick = () => switchView('lab', true);
    allTab.onclick = () => switchView('course', true);
    // Enter the selected section even after browsing the full curriculum.
    // Preserve its expanded parts and scroll position for a deliberate switch.
    switchView('lab', false);
    return nav;
  }

  // A tab's menu follows the actual targets in the page. Keep the curriculum
  // mounted for search, lab counts and the optional All laboratories view.
  function sectionLinks(nav) {
    const links = new Map();
    let count = 0;
    function row(label, group = false) {
      const el = group ? button('ml-path-group') : make('a', 'ml-path-group ml-path-leaf');
      el.append(make('span', 'ml-path-num', pad(++count)), make('span', 'ml-path-group-label', label));
      nav.append(el);
      return el;
    }
    function item(id, label, list) {
      const a = list ? make('a', 'ml-path-item', label) : row(label);
      a.href = '#' + id;
      if (list) list.append(a);
      links.set(id, a);
      return a;
    }
    function markLink(link) {
      for (const el of nav.querySelectorAll('.is-current')) {
        el.classList.remove('is-current');
        el.removeAttribute('aria-current');
      }
      if (!link) return;
      link.classList.add('is-current');
      link.setAttribute('aria-current', link.hash ? 'location' : 'page');
      const list = link.closest('.ml-path-subnav');
      if (list) {
        list.hidden = false;
        const group = list.previousElementSibling;
        group.setAttribute('aria-expanded', 'true');
        group.classList.add('is-current');
      }
    }

    let defaultLink;
    if (tabPage === 'atlas.html') {
      // Use the Atlas controls themselves so switching maps keeps the selected
      // topic and filters, whether the change starts here or on the map.
      for (const control of main.querySelectorAll('[data-atlas-mode]')) {
        const link = item(control.id, control.textContent);
        if (control.getAttribute('aria-pressed') === 'true') defaultLink = link;
        control.addEventListener('click', () => {
          defaultLink = link;
          markLink(link);
          if (location.hash && location.hash !== link.hash) history.replaceState(null, '', link.hash);
        });
      }
      item('atlas-search', 'Find a topic');
      const detail = byId('atlas-detail');
      const connections = item(detail.id, 'Topic connections');
      const update = () => {
        connections.hidden = !detail.querySelector('h3');
        if (connections.hidden && connections.hasAttribute('aria-current')) {
          markLink(defaultLink);
        }
      };
      new MutationObserver(update).observe(detail, {childList:true});
      update();
    } else if (tabPage === 'ml-stories.html') {
      defaultLink = item('story-experiment', 'Coin toss experiment');
      const search = item('story-search', 'Find a story');
      const filtered = new Map();
      for (const era of main.querySelectorAll('.story-era')) {
        const heading = era.querySelector('.story-era-title');
        const group = row(heading.querySelector('h2').textContent, true);
        group.lastChild.append(make('small', 'ml-path-years', heading.querySelector('span').textContent));
        group.append(make('span', 'ml-path-arrow'));
        const list = make('div', 'ml-path-subnav');
        list.id = 'nav-' + era.id;
        list.hidden = true;
        group.setAttribute('aria-controls', list.id);
        group.setAttribute('aria-expanded', 'false');
        group.onclick = () => {
          list.hidden = !list.hidden;
          group.setAttribute('aria-expanded', String(!list.hidden));
        };
        nav.append(list);
        item(era.id, 'Era overview', list);
        filtered.set(era, group);
        for (const card of era.querySelectorAll('.story-card')) {
          filtered.set(card, item(card.id, card.querySelector('h3').textContent, list));
        }
      }
      // Follow the existing story search and topic filters, including Clear.
      function syncStories() {
        for (const [source, dest] of filtered) {
          dest.hidden = source.hidden;
          if (dest.hidden && dest.classList.contains('is-current')) markLink(search);
        }
      }
      new MutationObserver(syncStories).observe(main, {subtree:true, attributes:true, attributeFilter:['hidden']});
      syncStories();
    } else {
      const onAbout = main.classList.contains('ml-about-content');
      for (const [id, label] of [['about-purpose','Our purpose'], ['contributors','Contributors'],
        ['about-explore','Explore & contribute'], ['visitors','Community reach']]) {
        if (onAbout) item(id, label);
        else row(label).href = 'about.html#' + id;
      }
      const feedback = row('Feedback');
      feedback.href = onAbout ? 'feedback.html' : '#feedback';
      defaultLink = onAbout ? links.get('about-purpose') : feedback;
    }

    function followHash() {
      const target = targetFor(location.hash);
      const link = links.get(target?.id);
      if (target?.matches('[data-atlas-mode][aria-pressed=false]')) target.click();
      markLink(link && !link.hidden ? link : defaultLink);
    }
    // A second click on the same fragment does not fire hashchange.
    nav.addEventListener('click', event => {
      const a = event.target.closest('a[href^="#"]');
      if (a && a.hash === location.hash) followHash();
    });
    window.addEventListener('hashchange', followHash);
    followHash();
  }

  if (course && menu) {
    const nav = mountNavigation();
    for (const entry of parts) {
      const group = entry.children.length > 0;
      const link = group ? button('ml-path-group') : make('a', 'ml-path-group ml-path-leaf');
      entry.link = link;
      link.append(make('span', 'ml-path-num', entry.number), make('span', 'ml-path-group-label', entry.label));
      nav.append(link);
      if (!group) {
        link.href = '#' + entry.fold.id;
        // On the hub keep every destination one click away, even when the
        // corresponding grid of illustrated cards is folded.
        if (entry.cards) {
          const subnav = make('div','ml-path-subnav');
          for (const card of entry.cards) {
            const destination = make('a','ml-path-item',card.label);
            destination.href = card.url;
            subnav.append(destination);
          }
          nav.append(subnav);
        }
        continue;
      }
      const list = make('div', 'ml-path-subnav');
      list.id = 'mr-items-' + entry.number;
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
