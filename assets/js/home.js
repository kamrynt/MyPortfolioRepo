// Home page: role classes, hero reel, game tabs and the first-visit frosted-glass intro.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ROLES = ['data', 'production', 'games', 'marketing'];
  var params = new URLSearchParams(location.search);
  var urlRole = params.get('role');
  if (ROLES.indexOf(urlRole) < 0) urlRole = null;

  /* ---------- Classes (role lens) ---------- */
  var work = document.getElementById('work');
  var cards = document.querySelectorAll('[data-pick]');
  var statSets = document.querySelectorAll('[data-stats]');

  function showCopy(role) {
    var key = role || 'default';
    document.querySelectorAll('[data-copy]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-copy') === key);
    });
  }

  function setLens(role, opts) {
    opts = opts || {};
    work.setAttribute('data-lens', role);
    cards.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-pick') === role)); });
    statSets.forEach(function (s) { s.hidden = s.getAttribute('data-stats') !== role; });
    // Only play the videos in visible cards.
    work.querySelectorAll('.work video').forEach(function (v) {
      var on = v.closest('.work').getAttribute('data-in').split(' ').indexOf(role) >= 0;
      if (on && !reduce.matches) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
    });
    if (opts.fromUser) {
      showCopy(role);
      var u = new URL(location.href);
      u.searchParams.set('role', role);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    }
  }

  cards.forEach(function (c) {
    c.addEventListener('click', function () { setLens(c.getAttribute('data-pick'), { fromUser: true }); });
  });
  showCopy(urlRole);
  setLens(urlRole || 'data');
  if (urlRole && !location.hash) {
    // A role link lands on the hero; the class section is one click away.
  }

  /* ---------- Hero reel ---------- */
  var REELS = [
    { src: 'assets/video/reel-hero.mp4', poster: 'assets/img/play/reel-hero-poster.jpg', name: 'Showreel', line: 'Games, events and data in 20 seconds' },
    { src: 'assets/video/rb_intro.mp4', poster: 'assets/img/play/rb_campus2.jpg', name: 'Rogue Bison', line: 'Trailer · story intro' },
    { src: 'assets/video/wa_title.mp4', poster: 'assets/img/play/wa_title.jpg', name: 'Whisked Away', line: 'Trailer · visual novel + cooking sim' },
    { src: 'assets/video/rb_eagle.mp4', poster: 'assets/img/play/rb_boss.jpg', name: 'Rogue Bison: Eagle boss', line: 'Stage 3, the library' },
    { src: 'assets/video/wa_cook.mp4', poster: 'assets/img/play/wa_bowl.jpg', name: 'Whisked Away: the cook', line: 'Quesadilla minigame chain' },
    { src: 'assets/video/rb_pirate.mp4', poster: 'assets/img/play/rb_pirate.jpg', name: 'Rogue Bison: Pirate finale', line: 'Final boss, Cramton Auditorium' },
    { src: 'assets/video/wa_hall.mp4', poster: 'assets/img/play/wa_hall.jpg', name: 'Whisked Away: Act One', line: 'Act One, 16 choice points' }
  ];
  var video = document.getElementById('reel-video');
  var dots = document.getElementById('reel-dots');
  var pauseBtn = document.getElementById('reel-pause');
  var idx = 0, timer = null, paused = reduce.matches;

  REELS.forEach(function (r, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Show clip ' + (i + 1) + ': ' + r.name);
    b.addEventListener('click', function () { go(i, true); });
    dots.appendChild(b);
  });

  function render() {
    var r = REELS[idx];
    document.getElementById('reel-count').textContent = (idx + 1) + ' / ' + REELS.length;
    document.getElementById('reel-name').textContent = r.name;
    document.getElementById('reel-line').textContent = r.line;
    dots.querySelectorAll('button').forEach(function (b, i) { b.setAttribute('aria-current', String(i === idx)); });
  }

  function go(i, fromUser) {
    idx = (i + REELS.length) % REELS.length;
    var r = REELS[idx];
    video.classList.add('is-fading');
    setTimeout(function () {
      video.src = r.src;
      video.poster = r.poster;
      video.setAttribute('aria-label', 'Gameplay clip: ' + r.name);
      if (!paused) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
      video.classList.remove('is-fading');
    }, reduce.matches ? 0 : 300);
    render();
    if (fromUser) restart();
  }

  function restart() {
    clearInterval(timer); timer = null;
    if (!paused) timer = setInterval(function () { go(idx + 1); }, 7000);
  }

  function setPaused(p) {
    paused = p;
    pauseBtn.setAttribute('aria-label', p ? 'Play clips' : 'Pause clips');
    pauseBtn.textContent = p ? '▶' : '❚❚';
    if (p) video.pause(); else { var q = video.play(); if (q && q.catch) q.catch(function () {}); }
    restart();
  }

  document.getElementById('reel-prev').addEventListener('click', function () { go(idx - 1, true); });
  document.getElementById('reel-next').addEventListener('click', function () { go(idx + 1, true); });
  pauseBtn.addEventListener('click', function () { setPaused(!paused); });
  if (reduce.addEventListener) reduce.addEventListener('change', function () { setPaused(reduce.matches); });
  render();
  setPaused(paused);

  /* ---------- Full reel (loads only when opened) ---------- */
  var dlg = document.getElementById('reel-dialog');
  var full = document.getElementById('reel-full');
  var opener = document.getElementById('reel-open');
  if (dlg && typeof dlg.showModal === 'function') {
    opener.addEventListener('click', function () {
      if (!paused) setPaused(true);
      dlg.showModal();
      var p = full.play(); if (p && p.catch) p.catch(function () {});
    });
    document.getElementById('reel-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { full.pause(); opener.focus(); });
  } else if (opener) {
    opener.addEventListener('click', function () { location.href = 'assets/video/reel-full.mp4'; });
  }

  /* ---------- Game tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function selectTab(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(x.getAttribute('aria-controls'));
      panel.hidden = !on;
      var v = panel.querySelector('video');
      if (v) {
        if (on && !reduce.matches) { v.preload = 'metadata'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      }
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* ---------- Frosted-glass intro: first visit only ---------- */
  var SEEN = 'kt-intro-seen';
  var forced = params.get('intro') === '1';
  var seen = false;
  try { seen = localStorage.getItem(SEEN) === '1'; } catch (e) {}
  var supportsBlur = window.CSS && (CSS.supports('backdrop-filter', 'blur(2px)') || CSS.supports('-webkit-backdrop-filter', 'blur(2px)'));
  if (forced || (!seen && !urlRole && !location.hash && !reduce.matches && supportsBlur)) frost();

  function frost() {
    try { localStorage.setItem(SEEN, '1'); } catch (e) {}
    var zone = document.getElementById('hero-zone');
    var hero = zone.querySelector('.hero');
    var glass = document.createElement('div');
    glass.className = 'frost';
    glass.setAttribute('aria-hidden', 'true');
    glass.style.height = hero.offsetHeight + 'px';
    glass.innerHTML = '<div class="frost-grain"></div><div class="frost-copy"><div class="frost-line">Once upon a time, there was a player.</div><div class="frost-hint">wipe the glass to come in ✦</div></div>';
    var skip = document.createElement('button');
    skip.type = 'button';
    skip.className = 'frost-skip';
    skip.textContent = 'Clear the glass';
    skip.setAttribute('aria-hidden', 'false');
    glass.appendChild(skip);
    zone.appendChild(glass);

    var S = 6, W = Math.max(1, Math.ceil(glass.offsetWidth / S)), H = Math.max(1, Math.ceil(glass.offsetHeight / S));
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H);
    var dirty = true, last = null, done = false, moves = 0, raf = 0;

    function paint() { var u = 'url(' + cv.toDataURL() + ')'; glass.style.webkitMaskImage = u; glass.style.maskImage = u; }
    function cleared() { var d = cx.getImageData(0, 0, W, H).data, c = 0; for (var i = 3; i < d.length; i += 16) if (d[i] < 90) c++; return c / (d.length / 16); }
    function dab(x, y) {
      var r = 78 / S, g = cx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.55, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill();
    }
    function onMove(e) {
      var b = glass.getBoundingClientRect(), x = (e.clientX - b.left) / S, y = (e.clientY - b.top) / S;
      cx.globalCompositeOperation = 'destination-out';
      if (last) {
        var dx = x - last[0], dy = y - last[1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 3));
        for (var i = 1; i <= n; i++) dab(last[0] + dx * i / n, last[1] + dy * i / n);
      } else dab(x, y);
      last = [x, y]; dirty = true;
      if (++moves % 25 === 0 && cleared() > 0.5) finish();
      clearTimeout(idle); idle = setTimeout(finish, 2500);
    }
    function finish() {
      if (done) return; done = true;
      glass.classList.add('is-gone');
      zone.removeEventListener('pointermove', onMove);
      document.removeEventListener('keydown', onKey);
      cancelAnimationFrame(raf);
      setTimeout(function () { glass.remove(); }, 1100);
    }
    function onKey(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ' || e.key === 'Tab') finish(); }
    function loop() { if (done) return; if (dirty) { paint(); dirty = false; } raf = requestAnimationFrame(loop); }

    zone.addEventListener('pointermove', onMove);
    zone.addEventListener('pointerleave', function () { last = null; });
    skip.addEventListener('click', finish);
    document.addEventListener('keydown', onKey);
    // Never block a recruiter: the glass clears by itself.
    var idle = setTimeout(finish, 4000);
    loop();
  }
})();
