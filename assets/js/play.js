// Play page: the Kamui card deck, the details panel it unlocks, and #game deep links.
(function () {
  /* Rogue Bison has no public browser build yet. Put its URL here (for example an
     itch.io page) and the "coming soon" note turns into a normal Play button. */
  var ROGUE_BISON_URL = null;

  var deck = document.querySelector('.deck');
  if (!deck) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var small = window.matchMedia('(max-width: 699.98px)');
  var slots = [].slice.call(deck.querySelectorAll('.kslot'));
  var games = [].slice.call(document.querySelectorAll('.game'));
  var bars = [].slice.call(document.querySelectorAll('.deck-bars span'));
  var status = document.getElementById('deck-status');
  var N = slots.length;
  var slugs = slots.map(function (s) { return s.querySelector('.kcard').getAttribute('data-slug'); });
  var names = games.map(function (g) { return g.querySelector('.game-title').textContent.trim(); });
  var open = slots.map(function () { return false; });
  var center = 0;

  function behavior() { return reduce.matches ? 'auto' : 'smooth'; }
  function relOf(i) { return ((i - center + N + 2) % N) - 2; }
  function cardOf(i) { return slots[i].querySelector('.kcard'); }
  function numOf(i) { return 'card ' + (i + 1) + ' of ' + N; }

  /* ---------- Rogue Bison launch ---------- */
  if (ROGUE_BISON_URL) {
    var soon = document.querySelector('#rogue-bison [data-soon]');
    if (soon) {
      var a = document.createElement('a');
      a.className = 'btn btn-primary';
      a.href = ROGUE_BISON_URL;
      a.target = '_blank';
      a.rel = 'noopener';
      a.innerHTML = '<span aria-hidden="true">▶</span> Play Rogue Bison<span class="sr-only"> (opens in a new tab)</span>';
      soon.parentNode.replaceChild(a, soon);
    }
  }

  /* ---------- Rendering ---------- */
  function render() {
    slots.forEach(function (s, i) {
      var rel = relOf(i), pos = Math.abs(rel);
      var action = rel === 0 ? 'Reveal' : pos === 1 ? 'Bring forward' : 'Pick';
      s.setAttribute('data-pos', String(rel));
      s.classList.toggle('is-open', open[i]);
      s.querySelector('.kact-text').textContent = action;
      var btn = cardOf(i);
      btn.tabIndex = rel === 0 ? 0 : -1;
      var label;
      if (rel === 0) label = open[i] ? names[i] + ', ' + numOf(i) + ', revealed. Show details' : 'Reveal ' + numOf(i);
      else label = action + ': ' + (open[i] ? names[i] : numOf(i));
      btn.setAttribute('aria-label', label);
    });
    bars.forEach(function (b, i) { b.classList.toggle('is-on', i === center); });
    games.forEach(function (g, i) {
      g.hidden = i !== center;
      g.setAttribute('data-state', open[i] ? 'open' : 'locked');
    });
    syncMedia();
    if (small.matches) centerRow();
  }

  // Only the visible, revealed trailer plays, and never when motion is reduced.
  function syncMedia() {
    games.forEach(function (g, i) {
      var v = g.querySelector('video');
      if (!v) return;
      if (reduce.matches) { v.controls = true; v.pause(); return; }
      v.controls = false;
      if (i === center && open[i]) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
  }

  // On small screens the deck is a scrolling row: keep the chosen card in view.
  function centerRow() {
    var s = slots[center];
    var left = s.offsetLeft - (deck.clientWidth - s.offsetWidth) / 2;
    if (deck.scrollTo) deck.scrollTo({ left: left, behavior: behavior() });
    else deck.scrollLeft = left;
  }

  function announce(msg) {
    status.textContent = '';
    window.setTimeout(function () { status.textContent = msg; }, 30);
  }
  function describe(i) {
    return open[i] ? names[i] + ', ' + numOf(i) + ', in the center. Revealed.' : numOf(i).replace('card', 'Card') + ' in the center, face down.';
  }

  /* ---------- Actions ---------- */
  function bringForward(i, focus) {
    center = (i + N) % N;
    render();
    if (focus) cardOf(center).focus({ preventScroll: true });
    announce(describe(center));
  }

  function reveal(i) {
    center = i;
    open[i] = true;
    render();
    announce('Revealed: ' + names[i] + '. The details are unlocked below the deck.');
    if (history.replaceState) history.replaceState(null, '', '#' + slugs[i]);
  }

  function showDetails(i) {
    var g = games[i];
    g.querySelector('.game-title').focus({ preventScroll: true });
    g.scrollIntoView({ behavior: behavior(), block: 'start' });
  }

  slots.forEach(function (s, i) {
    cardOf(i).addEventListener('click', function () {
      if (relOf(i) !== 0) bringForward(i, true);
      else if (!open[i]) reveal(i);
      else showDetails(i);
    });
  });

  deck.addEventListener('keydown', function (e) {
    var next = null;
    if (e.key === 'ArrowLeft') next = center - 1;
    else if (e.key === 'ArrowRight') next = center + 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = N - 1;
    if (next === null) return;
    e.preventDefault();
    bringForward(next, true);
  });

  document.querySelectorAll('.deck-nav').forEach(function (b) {
    b.addEventListener('click', function () { bringForward(center + Number(b.getAttribute('data-step')), false); });
  });

  games.forEach(function (g, i) {
    var btn = g.querySelector('[data-reveal]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      reveal(i);
      g.querySelector('.game-title').focus({ preventScroll: true });
    });
  });

  /* ---------- Deep links: play.html#rogue-bison and friends ---------- */
  function fromHash(scroll) {
    var id = decodeURIComponent(location.hash.slice(1));
    var i = slugs.indexOf(id);
    if (i < 0) return false;
    center = i;
    open[i] = true;
    render();
    announce('Revealed: ' + names[i] + '.');
    if (scroll) {
      var landed = null;
      var go = function () { games[i].scrollIntoView({ block: 'start' }); landed = window.scrollY; };
      window.requestAnimationFrame(go);
      // Fonts and images can shift the layout, so settle once more after load
      // unless the visitor has already scrolled away.
      if (document.readyState !== 'complete') {
        window.addEventListener('load', function () {
          if (landed === null || Math.abs(window.scrollY - landed) < 8) go();
        }, { once: true });
      }
    }
    return true;
  }

  // First paint without animation so a deep link does not shuffle the whole deck.
  deck.classList.add('no-anim');
  if (!fromHash(true)) render();
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () { deck.classList.remove('no-anim'); });
  });
  window.addEventListener('hashchange', function () { fromHash(true); });

  function onPrefChange() { syncMedia(); }
  if (reduce.addEventListener) reduce.addEventListener('change', onPrefChange);
  if (small.addEventListener) small.addEventListener('change', function () { if (small.matches) centerRow(); });
})();
