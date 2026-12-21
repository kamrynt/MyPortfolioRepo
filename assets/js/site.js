// Shared behaviour for every page: reveal-on-scroll and the reduced-motion flag.
(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  window.KT = window.KT || {};
  window.KT.reducedMotion = function () { return reduce.matches; };

  // Fade sections in as they scroll into view.
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduce.matches) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // Autoplaying background videos stop when the visitor prefers less motion.
  function syncVideos() {
    document.querySelectorAll('video[data-autoplay]').forEach(function (v) {
      if (reduce.matches) { v.pause(); v.removeAttribute('autoplay'); }
      else if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
  }
  syncVideos();
  if (reduce.addEventListener) reduce.addEventListener('change', syncVideos);

  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
