// Resume page: the "Order by" lens. Every job is in the HTML in data order;
// this moves the nodes so reading order, tab order and print all follow the pick.
(function () {
  var LENSES = ['data', 'production', 'games', 'marketing'];
  var NOTES = {
    data: 'Data roles first: pipelines, ETL, analysis.',
    production: 'Events and producing first.',
    games: 'Games and player research first.',
    marketing: 'Marketing and brand work first.'
  };
  var list = document.getElementById('jobs');
  var note = document.getElementById('order-note');
  var buttons = document.querySelectorAll('.order-buttons [data-lens]');
  if (!list || !buttons.length) return;
  var jobs = Array.prototype.slice.call(list.querySelectorAll('.job'));

  function rank(job, lens, i) {
    if (lens === 'data') return i;
    var v = parseInt(job.style.getPropertyValue('--' + lens), 10);
    return isNaN(v) ? 99 : v;
  }

  function setLens(lens, fromUser) {
    var sorted = jobs
      .map(function (job, i) { return { job: job, r: rank(job, lens, i), i: i }; })
      .sort(function (a, b) { return a.r - b.r || a.i - b.i; });
    sorted.forEach(function (s) { list.appendChild(s.job); });
    document.documentElement.setAttribute('data-role', lens);
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lens') === lens)); });
    if (note.textContent !== NOTES[lens]) note.textContent = NOTES[lens];
    if (fromUser) {
      var u = new URL(location.href);
      u.searchParams.set('role', lens);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    }
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () { setLens(b.getAttribute('data-lens'), true); });
  });

  var start = new URLSearchParams(location.search).get('role');
  setLens(LENSES.indexOf(start) >= 0 ? start : 'data', false);
})();
