(function () {
  // mark that JS is running so scroll-reveal can hide content;
  // without this class, content stays visible even if JS fails to load.
  document.documentElement.classList.add('js');
  var saved = localStorage.getItem('theme');
  var sysLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  document.documentElement.dataset.theme = saved || (sysLight ? 'light' : 'dark');
})();

function toggleTheme() {
  var next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('theme', next);
}
