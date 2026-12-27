(() => {
  const root = document.documentElement;
  const languageButton = document.getElementById('languageToggle');
  const themeButton = document.getElementById('themeToggle');
  const menuButton = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');

  function setLanguage(language) {
    const isPersian = language === 'fa';
    root.lang = isPersian ? 'fa' : 'en';
    root.dir = isPersian ? 'rtl' : 'ltr';
    document.title = isPersian
      ? 'عارف ادبی | امنیت سایبری و زیرساخت فناوری اطلاعات'
      : 'Arif Adabi | Cyber Security & IT Infrastructure';
    document.querySelectorAll('[data-en][data-fa]').forEach((element) => {
      element.textContent = isPersian ? element.dataset.fa : element.dataset.en;
    });
    languageButton.textContent = isPersian ? 'English' : 'فارسی';
    languageButton.setAttribute('aria-label', isPersian ? 'Switch to English' : 'تغییر زبان به فارسی');
    try { localStorage.setItem('portfolio-language', language); } catch (_) {}
  }

  function setTheme(theme) {
    root.dataset.theme = theme;
    const isDark = theme === 'dark';
    themeButton.querySelector('.theme-symbol').textContent = isDark ? '☼' : '☾';
    const text = themeButton.querySelector('.theme-text');
    text.textContent = root.lang === 'fa' ? (isDark ? 'روشن' : 'تاریک') : (isDark ? 'Light' : 'Dark');
    themeButton.setAttribute('aria-label', root.lang === 'fa' ? 'تغییر حالت رنگ' : 'Switch colour theme');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = isDark ? '#0b1220' : '#f4f7fb';
    try { localStorage.setItem('portfolio-theme', theme); } catch (_) {}
  }

  languageButton.addEventListener('click', () => setLanguage(root.lang === 'fa' ? 'en' : 'fa'));
  themeButton.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
  menuButton.addEventListener('click', () => {
    const opened = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(opened));
    menuButton.textContent = opened ? '×' : '☰';
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.textContent = '☰';
  }));

  let language = 'en', theme = 'dark';
  try {
    language = localStorage.getItem('portfolio-language') || 'en';
    theme = localStorage.getItem('portfolio-theme') || 'dark';
  } catch (_) {}
  setLanguage(language);
  setTheme(theme);
  document.getElementById('year').textContent = new Date().getFullYear();
})();
