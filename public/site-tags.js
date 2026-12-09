// Google Tag Manager (GTM-PCQQKLL9).
// Kept in a file instead of inline so index.html stays valid for the Chrome
// extension build, whose content security policy forbids inline and remote
// scripts. Skipped inside the extension and on localhost (dev and tests).
(function (w, d, id) {
  if (!/^https?:$/.test(w.location.protocol)) return;
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(w.location.hostname)) return;

  w.dataLayer = w.dataLayer || [];
  w.gtag = function () {
    w.dataLayer.push(arguments);
  };
  w.gtag('js', new Date());
  // Starts the container's "All Pages" / Initialization triggers.
  w.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });

  var s = d.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=' + id;
  d.head.appendChild(s);
})(window, document, 'GTM-PCQQKLL9');
