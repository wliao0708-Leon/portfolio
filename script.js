(() => {
  'use strict';

  // Older Pages HTML built the timeline in JS. Request the static page once
  // if a browser reuses that HTML with the new script during rollout.
  if (document.body.matches('.page-inner, .page-home')) {
    const url = new URL(location.href);
    if (!url.searchParams.has('v')) {
      url.searchParams.set('v', '20261231-1');
      location.replace(url.href);
    }
    return;
  }

  // These links predate the move from a single page to six HTML documents.
  const legacyPages = {
    '#about': 'about.html',
    '#education': 'education.html',
    '#experience': 'experience.html',
    '#projects': 'projects.html',
    '#contact': 'contact.html'
  };
  function followOldLink() {
    if (document.body.classList.contains('page-index') && legacyPages[location.hash]) {
      location.replace(legacyPages[location.hash]);
      return;
    }
    const target = document.getElementById(location.hash.slice(1));
    const parent = target?.closest('details');
    if (parent && !parent.open) {
      parent.open = true;
      target.scrollIntoView();
    }
  }
  followOldLink();
  window.addEventListener('hashchange', followOldLink);

  const header = document.querySelector('.site-header');
  const toggle = header.querySelector('.nav-toggle');
  const nav = document.getElementById('main-nav');
  const compact = window.matchMedia('(max-width: 820px)');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.hidden = compact.matches && !open;
  }
  function syncMenu() {
    toggle.hidden = !compact.matches;
    setMenu(false);
  }
  syncMenu();
  if (compact.addEventListener) compact.addEventListener('change', syncMenu);
  else compact.addListener(syncMenu);
  toggle.addEventListener('click', () => setMenu(nav.hidden));
  nav.addEventListener('click', () => setMenu(false));
  window.addEventListener('pageshow', syncMenu);

  const emailMenu = document.querySelector('.email-options');
  function dismissOutside(event) {
    if (!header.contains(event.target)) setMenu(false);
    if (emailMenu && !emailMenu.contains(event.target)) emailMenu.open = false;
  }
  document.addEventListener('click', dismissOutside);
  document.addEventListener('focusin', dismissOutside);
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    } else if (emailMenu?.open) {
      emailMenu.open = false;
      emailMenu.querySelector('summary').focus();
    }
  });

  // Cases and WeChat use ordinary disclosures without script or dialog support.
  const reader = document.querySelector('.reader');
  if (reader && typeof reader.showModal === 'function') {
    const body = reader.querySelector('.reader-body');
    let opener;
    document.querySelectorAll('.pop').forEach((details) => {
      const summary = details.querySelector('summary');
      summary.setAttribute('aria-haspopup', 'dialog');
      summary.addEventListener('click', (event) => {
        event.preventDefault();
        opener = summary;
        const copy = details.querySelector('.dialog-copy').cloneNode(true);
        copy.querySelector('h2').id = 'dialog-title';
        body.replaceChildren(copy);
        reader.setAttribute('aria-labelledby', 'dialog-title');
        reader.showModal();
        reader.scrollTop = 0;
      });
    });
    reader.addEventListener('click', (event) => {
      if (event.target === reader) reader.close();
    });
    reader.addEventListener('close', () => {
      reader.setAttribute('aria-labelledby', 'reader-heading');
      body.replaceChildren();
      opener?.focus({ preventScroll: true });
    });
  }

  const copy = document.querySelector('[data-copy-email]');
  if (copy && navigator.clipboard?.writeText && window.isSecureContext) {
    copy.hidden = false;
    const status = document.querySelector('.copy-status');
    let timer;
    copy.addEventListener('click', async () => {
      const email = document.querySelector('.contact-action[href^="mailto:"]');
      try {
        await navigator.clipboard.writeText(email.textContent.trim());
        status.textContent = 'Email address copied.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(email);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        status.textContent = 'Address selected. Press Ctrl+C or ⌘C to copy.';
      }
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ''; }, 4500);
    });
  }
})();
