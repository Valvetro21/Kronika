/* Kronika – kniha vzkazů: odeslání přes Web3Forms (stejný klíč i pole jako dřív). Texty jsou ve stránce
   (script#texty-formulare), aby šly z jednoho souboru texty.toml. */
(function () {
  var T = JSON.parse(document.getElementById('texty-formulare').textContent);
  var jazyk = document.documentElement.lang;
  var JAZYKY = { en: 'angličtina', de: 'němčina', fr: 'francouzština' };   // v čem pisatel psal (česky a slovensky se nehlásí)
  var form = document.getElementById('formular');
  var stav = document.getElementById('stav');
  var tlacitko = document.getElementById('odeslat');
  var zprava = document.getElementById('zprava');
  var rada = document.getElementById('rada');
  var proChybu = document.getElementById('proChybu');
  var dekujeme = document.getElementById('dekujeme');
  var dekujemeText = document.getElementById('dekujemeText');

  function druh() {
    var v = form.querySelector('input[name="Druh"]:checked');
    return v ? v.value : 'Vzkaz';
  }
  function prepni() {
    var d = druh(), x = T.druhy[d];
    zprava.placeholder = x.ph;
    rada.textContent = x.rada;
    rada.hidden = !x.rada;
    var jeChyba = d === 'Chyba';
    proChybu.hidden = !jeChyba;
    proChybu.querySelectorAll('input').forEach(function (i) { i.disabled = !jeChyba; });
  }
  form.querySelectorAll('input[name="Druh"]').forEach(function (r) { r.addEventListener('change', prepni); });

  function ukazStav(text, chyba) {
    stav.textContent = text;
    stav.className = 'stav' + (chyba ? ' chyba' : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    ukazStav('');
    if (!zprava.value.trim()) {
      ukazStav(T.chybiZprava, true);
      zprava.focus();
      return;
    }
    var email = document.getElementById('email');
    if (email.value.trim() && !email.checkValidity()) {
      ukazStav(T.spatnyEmail, true);
      email.focus();
      return;
    }

    var data = {};
    new FormData(form).forEach(function (hodnota, klic) {
      hodnota = String(hodnota).trim();
      if (hodnota !== '') data[klic] = hodnota;
    });
    var d = druh();
    var prezdivka = data['Přezdívka'];
    data.subject = 'Kronika · ' + d + (prezdivka ? ' · ' + prezdivka : '') + (JAZYKY[jazyk] ? ' · ' + jazyk.toUpperCase() : '');
    if (JAZYKY[jazyk]) data['Jazyk'] = JAZYKY[jazyk] + ' (stránka, ze které vzkaz přišel)';

    tlacitko.disabled = true;
    tlacitko.textContent = T.odesilam;

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (json) { return { ok: res.status === 200, json: json }; });
      })
      .then(function (v) {
        if (v.ok) {
          dekujemeText.textContent = T.druhy[d].diky;
          form.hidden = true;
          dekujeme.hidden = false;
          form.reset();
          prepni();
          dekujeme.scrollIntoView({ block: 'nearest' });
        } else {
          var m = v.json && v.json.message ? ' (' + v.json.message + ')' : '';
          ukazStav(T.nepovedlo.replace('{m}', m), true);
        }
      })
      .catch(function () { ukazStav(T.bezSite, true); })
      .finally(function () {
        tlacitko.disabled = false;
        tlacitko.textContent = T.odeslat;
      });
  });

  document.getElementById('dalsi').addEventListener('click', function () {
    dekujeme.hidden = true;
    form.hidden = false;
    ukazStav('');
    zprava.focus();
  });

  prepni();
})();
