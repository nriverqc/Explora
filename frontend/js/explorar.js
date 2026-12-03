/* EXPLORA — Búsqueda y filtros en vivo de la página Explorar */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var norm = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); };
  var cop = function (n) { return '$' + n.toLocaleString('es-CO') + ' COP'; };

  var grid = $('.results-grid'); if (!grid) return;
  var cards = $$('.experience-card', grid).map(function (el, idx) {
    var title = $('.experience-card__title', el).textContent;
    var loc = $('.experience-card__location', el).textContent;
    var guide = $('.experience-card__guide-name', el).textContent;
    var cat = $('.badge-category', el).textContent;
    var rt = $('.experience-card__rating', el).textContent.match(/\d[,.]\d/);
    var priceBox = $('.experience-card__price', el);
    var total = document.createElement('span'); total.className = 'price-total'; total.hidden = true; priceBox.appendChild(total);
    return {
      el: el, idx: idx, total: total,
      price: parseInt($('strong', priceBox).textContent.replace(/\D/g, ''), 10),
      dur: parseFloat($('.experience-card__duration', el).textContent.split('h')[0].replace(',', '.')),
      rating: rt ? parseFloat(rt[0].replace(',', '.')) : 0,
      cat: norm(cat), text: norm([title, loc, guide, cat].join(' '))
    };
  });

  var destino = $('#exp-destino'), ubic = $('#filtro-ubicacion'), fecha = $('#exp-fecha'),
      personas = $('#exp-personas'), catSel = $('#exp-categoria'), sortSel = $('#ordenar-por'),
      pmin = $('#precio-min'), pmax = $('#precio-max'), prange = $('#precio-range'), pmsg = $('#precio-msg'),
      catChecks = $$('input[name=cat]'), durChecks = $$('input[name=duracion]'),
      ratingRadios = $$('input[name=valoracion]'),
      heading = $('#resultados-heading'), chips = $('#active-chips'), empty = $('#empty-state'),
      pagBar = $('.pagination-bar');
  var MAXP = 250000;
  heading.setAttribute('aria-live', 'polite');

  function msg(host, text, id) {
    host.innerHTML = '';
    if (!text) return;
    var s = document.createElement('span'); s.className = 'field-error-msg is-visible'; s.textContent = text; s.id = id || '';
    host.appendChild(s);
  }
  var fechaMsg = document.createElement('div'); fechaMsg.className = 'fecha-msg'; fechaMsg.setAttribute('role', 'alert');
  fecha.closest('.form-group').appendChild(fechaMsg);

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var now = new Date(), TODAY = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  fecha.min = TODAY; if (!fecha.value || fecha.value < TODAY) fecha.value = TODAY;
  function fmtDate(v) {
    var p = v.split('-'); var m = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    return +p[2] + ' ' + m[+p[1] - 1] + ' ' + p[0];
  }
  var resumen = document.createElement('p'); resumen.className = 'text-caption'; resumen.id = 'precio-resumen'; pmsg.parentNode.insertBefore(resumen, pmsg);
  function selectedCats() { return catChecks.filter(function (c) { return c.checked; }).map(function (c) { return c.value; }); }
  function selectedDur() { return durChecks.filter(function (c) { return c.checked; }).map(function (c) { return c.value; }); }
  function minRating() { var r = ratingRadios.filter(function (c) { return c.checked; })[0]; return r && r.value !== 'todas' ? parseFloat(r.value) : 0; }
  function numVal(i, def) { return i.value === '' ? def : parseFloat(i.value); }

  function run() {
    var q = norm(destino.value.split(',')[0]);
    var cats = selectedCats(), durs = selectedDur(), rmin = minRating();
    var lo = numVal(pmin, 0), hi = numVal(pmax, Infinity);
    resumen.textContent = 'De ' + cop(isNaN(lo) ? 0 : lo) + ' hasta ' + (hi === Infinity ? 'sin límite' : cop(hi)) + ' por persona';
    var priceOk = !(lo > hi) && !(lo < 0) && !(hi < 0);
    msg(pmsg, lo > hi ? 'El precio mínimo no puede ser mayor que el máximo.' : (lo < 0 || hi < 0) ? 'Los precios no pueden ser negativos.' : '');
    if (!priceOk) { lo = 0; hi = Infinity; }
    var fechaOk = !!fecha.value && !isNaN(new Date(fecha.value)) && fecha.value >= TODAY;
    msg(fechaMsg, !fecha.value ? 'Selecciona una fecha para ver disponibilidad.' : fecha.value < TODAY ? 'No puedes elegir una fecha anterior a hoy.' : '');
    var n = +personas.value || 1;

    var vis = cards.filter(function (c) {
      var ok = (!q || c.text.indexOf(q) > -1) &&
        (!cats.length || cats.indexOf(c.cat) > -1) &&
        (!durs.length || durs.some(function (d) { return d === 'menos-2' ? c.dur < 2 : d === '2-4' ? (c.dur >= 2 && c.dur <= 4) : c.dur > 4; })) &&
        c.rating >= rmin && c.price >= lo && c.price <= hi;
      c.el.hidden = !ok;
      c.total.hidden = n < 2; c.total.textContent = 'Total para ' + n + ' personas: ' + cop(c.price * n);
      return ok;
    });
    var s = sortSel.value;
    vis.sort(function (a, b) {
      return s === 'precio-asc' ? a.price - b.price : s === 'precio-desc' ? b.price - a.price :
        s === 'valoracion' ? b.rating - a.rating : a.idx - b.idx;
    }).forEach(function (c) { grid.appendChild(c.el); });

    var place = destino.value.split(',')[0].trim();
    heading.textContent = vis.length + (vis.length === 1 ? ' experiencia' : ' experiencias') + (place ? ' para «' + place + '»' : '');
    empty.hidden = vis.length > 0;
    if (pagBar) { pagBar.hidden = !vis.length; var t = $('.text-caption', pagBar); if (t) t.textContent = 'Mostrando ' + vis.length + ' de ' + cards.length + ' experiencias'; }
    renderChips(q, cats, durs, rmin, priceOk, lo, hi, fechaOk, n);
  }

  function chip(text, clear) {
    var s = document.createElement('span'); s.className = 'chip-filter'; s.appendChild(document.createTextNode(text + ' '));
    var b = document.createElement('button'); b.type = 'button'; b.textContent = '×'; b.setAttribute('aria-label', 'Quitar filtro ' + text);
    b.addEventListener('click', function () { clear(); run(); });
    s.appendChild(b); chips.appendChild(s);
  }
  var label = { cultura: 'Cultura', historia: 'Historia', gastronomia: 'Gastronomía', naturaleza: 'Naturaleza', aventura: 'Aventura', 'menos-2': 'Menos de 2 h', '2-4': '2 a 4 h', 'mas-4': 'Más de 4 h' };
  function renderChips(q, cats, durs, rmin, priceOk, lo, hi, fechaOk, n) {
    chips.innerHTML = '';
    if (destino.value.trim()) chip('Destino: ' + destino.value.trim(), function () { destino.value = ubic.value = ''; });
    if (fechaOk) chip('Fecha: ' + fmtDate(fecha.value), function () { fecha.value = ''; });
    chip(n + (n === 1 ? ' persona' : ' personas'), function () { personas.value = '2'; });
    cats.forEach(function (c) { chip(label[c], function () { catChecks.forEach(function (x) { if (x.value === c) x.checked = false; }); syncSelectFromChecks(); }); });
    durs.forEach(function (d) { chip(label[d], function () { durChecks.forEach(function (x) { if (x.value === d) x.checked = false; }); }); });
    if (rmin) chip(String(rmin).replace('.', ',') + ' estrellas o más', function () { ratingRadios[0].checked = true; });
    if (priceOk && (lo > 0 || (hi !== Infinity && hi < MAXP))) chip('Precio: ' + cop(lo) + ' – ' + (hi === Infinity ? 'sin límite' : cop(hi)), function () { pmin.value = 0; pmax.value = MAXP; prange.value = MAXP; });
  }

  function syncSelectFromChecks() { var c = selectedCats(); catSel.value = c.length === 1 ? c[0] : 'todas'; }
  function syncChecksFromSelect() { catChecks.forEach(function (c) { c.checked = catSel.value !== 'todas' && c.value === catSel.value; }); }

  destino.addEventListener('input', function () { ubic.value = destino.value; run(); });
  ubic.addEventListener('input', function () { destino.value = ubic.value; run(); });
  catSel.addEventListener('change', function () { syncChecksFromSelect(); run(); });
  catChecks.forEach(function (c) { c.addEventListener('change', function () { syncSelectFromChecks(); run(); }); });
  prange.addEventListener('input', function () { pmax.value = prange.value; run(); });
  pmax.addEventListener('input', function () { prange.value = Math.min(+pmax.value || 0, MAXP); run(); });
  [fecha, personas, pmin, sortSel].concat(durChecks, ratingRadios).forEach(function (el) {
    el.addEventListener('input', run); el.addEventListener('change', run);
  });

  function clearAll() {
    destino.value = ubic.value = ''; catSel.value = 'todas'; syncChecksFromSelect();
    durChecks.forEach(function (c) { c.checked = false; }); ratingRadios[0].checked = true;
    pmin.value = 0; pmax.value = MAXP; prange.value = MAXP; personas.value = '2'; sortSel.value = 'recomendadas';
    run();
  }
  $('.filters-panel__clear').addEventListener('click', function (e) { e.preventDefault(); clearAll(); });
  $('#empty-clear').addEventListener('click', clearAll);
  $$('form').forEach(function (f) {
    if (f.closest('.modal-overlay')) return;
    f.setAttribute('novalidate', '');
    f.addEventListener('submit', function (e) { e.preventDefault(); run(); heading.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  });
  $$('.page-btn').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); }); });

  run();
})();
