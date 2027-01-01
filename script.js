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
// GoodCorp access request - Supabase
const goodcorpForm = document.getElementById("goodcorp-access-form");

if (goodcorpForm) {
  goodcorpForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const submitButton = goodcorpForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    const formData = new FormData(goodcorpForm);

    const requestData = {
      full_name: formData.get("full_name").trim(),
      email: formData.get("email").trim(),
      reason: formData.get("reason").trim(),
      document_requested: formData.get("document_requested")
    };

    try {
      const response = await fetch(
        "https://grhulfqbtlcjrtamlqbi.supabase.co/rest/v1/access_requests",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": "sb_publishable_i4RReDQnK_ZDQ8KEStjabA_wQNypJtn",
            "Authorization": "sb_publishable_i4RReDQnK_ZDQ8KEStjabA_wQNypJtn",
            "Prefer": "return=minimal"
          },
          body: JSON.stringify(requestData)
        }
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      alert("Your access request has been submitted successfully.");
      goodcorpForm.reset();

    } catch (error) {
      console.error("Access request error:", error);
      alert("Unable to submit your request. Please try again.");
    } finally {
      submitButton.disabled = false;
    }
  });
}
