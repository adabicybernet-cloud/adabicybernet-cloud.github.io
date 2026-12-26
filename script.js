const root = document.documentElement;
const toggle = document.getElementById('themeToggle');
const menuButton = document.getElementById('menuToggle');
const nav = document.querySelector('.desktop-nav');

function setTheme(theme) {
  root.setAttribute('data-theme', theme);
  const isDark = theme === 'dark';
  toggle.querySelector('.theme-icon').textContent = isDark ? '☼' : '☾';
  toggle.querySelector('.theme-label').textContent = isDark ? 'حالت روشن' : 'حالت تاریک';
  toggle.setAttribute('aria-label', isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک');
  document.querySelector('meta[name="theme-color"]').setAttribute('content', isDark ? '#0b1220' : '#f4f7fb');
}

toggle.addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
  menuButton.textContent = open ? '×' : '☰';
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.textContent = '☰';
}));
document.getElementById('year').textContent = new Date().getFullYear();
