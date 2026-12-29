(() => {
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const languageKey = 'kalan.language';
  const themeKey = 'kalan.theme';

  function load(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function save(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Preferences still apply on this page. */ }
  }

  let language = load(languageKey) === 'en' ? 'en' : 'mr';
  const savedTheme = load(themeKey);
  let theme = ['light', 'dark'].includes(savedTheme) ? savedTheme : 'system';

  function applyTheme() {
    root.dataset.theme = theme === 'system' ? (system.matches ? 'dark' : 'light') : theme;
    for (const button of document.querySelectorAll('[data-theme-choice]')) {
      button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme));
    }
  }

  function applyLanguage() {
    root.lang = language;
    const title = document.querySelector('title');
    if (title?.dataset[language]) document.title = title.dataset[language];
    for (const image of document.querySelectorAll('img[data-alt-en][data-alt-mr]')) {
      image.alt = language === 'en' ? image.dataset.altEn : image.dataset.altMr;
    }
    for (const button of document.querySelectorAll('[data-language-choice]')) {
      button.setAttribute('aria-pressed', String(button.dataset.languageChoice === language));
    }
  }

  // Set theme and language before the stylesheet and content are painted.
  root.dataset.enhanced = '';
  applyTheme();
  applyLanguage();
  system.addEventListener('change', applyTheme);

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme();
    applyLanguage();
    const menu = document.querySelector('.theme-menu');
    const trigger = menu.querySelector('summary');

    function closeMenu(restoreFocus = false) {
      menu.open = false;
      if (restoreFocus) trigger.focus();
    }

    document.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;
      const languageButton = event.target.closest('[data-language-choice]');
      const themeButton = event.target.closest('[data-theme-choice]');
      if (languageButton) {
        language = languageButton.dataset.languageChoice;
        save(languageKey, language);
        applyLanguage();
      }
      if (themeButton) {
        theme = themeButton.dataset.themeChoice;
        save(themeKey, theme);
        applyTheme();
        closeMenu(true);
      } else if (menu.open && !menu.contains(event.target)) {
        closeMenu();
      }
    });

    menu.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.open) {
        event.preventDefault();
        closeMenu(true);
      }
    });

    // Preserve the existing production page ping and send only the public route.
    if (root.hasAttribute('data-page-ping') && location.protocol === 'https:' &&
        ['kalansamaj.com', 'www.kalansamaj.com'].includes(location.hostname)) {
      fetch('https://ping.kalansamaj.com/' + location.origin + location.pathname, {
        mode: 'no-cors', referrerPolicy: 'no-referrer', keepalive: true,
      }).catch(() => {});
    }
  });
})();
