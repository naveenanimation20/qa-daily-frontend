// Applies the saved theme before React renders so the page never flashes
// the wrong colors. Kept as a separate file (not inline) so it also works
// under the Chrome extension's content security policy.
(function () {
  try {
    var saved = localStorage.getItem('theme');
    var dark = saved === 'dark' || (saved !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {
    /* localStorage unavailable: stay on light */
  }
})();
