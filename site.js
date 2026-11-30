// ===== TABS =====
// Each <section data-tab> in index.html is one tab. The URL hash says which one is open:
// #art opens the Art tab, and a hash pointing inside a tab (#crystal-kowhai) opens that tab and scrolls to it.
(function () {
  const tabs = Array.from(document.querySelectorAll('[data-tab]'));
  const navLinks = Array.from(document.querySelectorAll('.navigation a'));
  const aliases = { about: 'home', projects: 'multimedia' }; // old links
  let current = null;

  function route(isFirstLoad) {
    const hash = location.hash.slice(1);
    const id = aliases[hash] || hash;
    const target = id ? document.getElementById(id) : null;
    const tab = (target && target.closest('[data-tab]')) || tabs[0];
    const tabChanged = tab !== current;
    current = tab;

    tabs.forEach(function (t) {
      t.classList.toggle('is-active', t === tab);
    });
    navLinks.forEach(function (a) {
      const on = a.getAttribute('href') === '#' + tab.id;
      a.parentElement.classList.toggle('navigation__item--active', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    if (isFirstLoad) {
      if (target && target !== tab) target.scrollIntoView({ behavior: 'instant' });
      return;
    }
    if (tabChanged) window.scrollTo({ top: 0, behavior: 'instant' });
    if (target && target !== tab) target.scrollIntoView();
    else if (!tabChanged) window.scrollTo({ top: 0 });
  }

  // section buttons under a tab's title, one per group that has something in it
  document.querySelectorAll('.subnav').forEach(function (nav) {
    const groups = Array.from(nav.closest('[data-tab]').querySelectorAll('.group')).filter(function (g) {
      return g.querySelector('.work, .set');
    });
    if (groups.length < 2) return;
    groups.forEach(function (g) {
      const a = document.createElement('a');
      a.className = 'btn';
      a.href = '#' + g.id;
      a.textContent = g.querySelector('.group__title').textContent;
      nav.appendChild(a);
    });
  });

  // clicking the tab you're already on goes back to its top
  navLinks.forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (a.hash === location.hash) {
        e.preventDefault();
        window.scrollTo({ top: 0 });
      }
    });
  });

  // footer arrow: back to the top of the current tab
  const toTop = document.querySelector('.to-top');
  if (toTop) {
    toTop.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0 });
    });
  }

  window.addEventListener('hashchange', function () { route(false); });
  route(true);
})();

// ===== CONTACT FORM =====
// Sends through formsubmit.co without leaving the page. The address is the one in the form's action.
(function () {
  const form = document.querySelector('.contact__form');
  if (!form) return;
  const status = form.querySelector('.contact__status');
  const button = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const endpoint = form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
    const fallback = form.action.split('/').pop();
    button.disabled = true;
    status.textContent = 'Sending…';

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    })
      .then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || res.status);
        });
      })
      .then(function () {
        form.reset();
        status.textContent = 'Sent, thanks!';
      })
      .catch(function () {
        status.textContent = 'Couldn’t send. ';
        if (fallback.indexOf('@') > 0) {
          const a = document.createElement('a');
          a.href = 'mailto:' + fallback;
          a.textContent = 'Email instead';
          status.appendChild(a);
        }
      })
      .finally(function () {
        button.disabled = false;
      });
  });
})();
