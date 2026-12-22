/* Kronika – web: zapamatování jazyka a prohlížeč obrázků galerie. Bez cookies; jazyk jen v localStorage prohlížeče. */
(function () {
  document.querySelectorAll('a[data-jazyk]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('kronika-lang', a.getAttribute('data-jazyk')); } catch (e) {}
    });
  });

  var dlg = document.getElementById('prohlizec');
  var odkazy = Array.prototype.slice.call(document.querySelectorAll('.galerie a'));
  if (!dlg || !odkazy.length || typeof dlg.showModal !== 'function') return;
  var obr = dlg.querySelector('img'), popis = dlg.querySelector('p'), i = 0;

  function ukaz(n) {
    i = (n + odkazy.length) % odkazy.length;
    var a = odkazy[i];
    obr.src = a.getAttribute('href');
    obr.alt = a.getAttribute('data-popis') || '';
    popis.textContent = a.getAttribute('data-popis') || '';
  }
  odkazy.forEach(function (a, n) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      ukaz(n);
      dlg.showModal();
    });
  });
  dlg.querySelector('.zavrit').addEventListener('click', function () { dlg.close(); });
  dlg.querySelector('.zpet').addEventListener('click', function () { ukaz(i - 1); });
  dlg.querySelector('.dal').addEventListener('click', function () { ukaz(i + 1); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { ukaz(i - 1); e.preventDefault(); }
    if (e.key === 'ArrowRight') { ukaz(i + 1); e.preventDefault(); }
  });
  dlg.addEventListener('close', function () {
    var a = odkazy[i];
    obr.removeAttribute('src');
    if (a) a.focus();
  });
})();
