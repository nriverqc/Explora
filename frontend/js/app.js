/* EXPLORA — Daltonismo, calendario accesible y sesión simulada (sin backend) */
(function () {
  'use strict';
  var CVD_KEY = 'explora_cvd', USER_KEY = 'explora_user';
  var root = document.documentElement;

  /* ---------- Modales sin saltos de scroll (reemplaza :target) ---------- */
  var lastOpener = null;
  function openModal(id, opener) {
    var m = document.getElementById(id); if (!m) return false;
    closeModals(true);
    lastOpener = opener || document.activeElement;
    m.classList.add('is-open');
    var f = m.querySelector('input:not([type=hidden]), select, textarea, button, a[href]');
    if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 30);
    return true;
  }
  function closeModals(keepFocus) {
    document.querySelectorAll('.modal-overlay.is-open').forEach(function (m) { m.classList.remove('is-open'); });
    if (!keepFocus && lastOpener && lastOpener.focus) { try { lastOpener.focus({ preventScroll: true }); } catch (e) {} }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]'); 
    if (e.target.classList && e.target.classList.contains('modal-overlay')) { closeModals(); return; }
    if (!a) return;
    var href = a.getAttribute('href');
    if (href === '#' && a.closest('.modal-overlay')) { e.preventDefault(); closeModals(); return; }
    var i = href.indexOf('#modal-');
    if (i > -1 && (i === 0 || href.slice(0, i) === location.pathname.split('/').pop())) {
      if (openModal(href.slice(i + 1), a)) e.preventDefault();
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModals(); });
  document.addEventListener('submit', function (e) {
    var f = e.target; if (e.defaultPrevented || !f.closest) return;
    var inModal = !!f.closest('.modal-overlay'), act0 = f.getAttribute('action') || '';
    if (!inModal && act0.indexOf('#modal-') !== 0) return;
    e.preventDefault();
    if (f.checkValidity && !f.checkValidity()) { f.reportValidity(); toast('Completa los campos obligatorios.', 'error'); return; }
    var act = f.getAttribute('action') || '', i = act.indexOf('#modal-');
    if (f.id === 'form-reserva') {
      var nm = document.getElementById('contacto-nombre'), cd = document.getElementById('conf-codigo'), vj = document.getElementById('conf-viajero');
      if (cd) cd.textContent = 'EXP-' + Math.floor(100000 + Math.random() * 900000);
      if (vj && nm && nm.value.trim()) vj.textContent = nm.value.trim();
      toast('¡Reserva confirmada! Te enviamos los detalles por correo.', 'success');
    }
    if (i > -1 && openModal(act.slice(i + 1))) return;
    closeModals(); toast('Enviado correctamente.', 'success');
  });
  if (location.hash.indexOf('#modal-') === 0 && document.getElementById(location.hash.slice(1))) {
    var hid = location.hash.slice(1);
    history.replaceState(null, '', location.pathname + location.search);
    openModal(hid);
  }
  /* ---------- Daltonismo ---------- */
  function setCvd(mode) {
    if (mode && mode !== 'normal') root.setAttribute('data-cvd', mode); else root.removeAttribute('data-cvd');
    try { localStorage.setItem(CVD_KEY, mode || 'normal'); } catch (e) {}
  }
  var saved = 'normal';
  try { saved = localStorage.getItem(CVD_KEY) || 'normal'; } catch (e) {}
  setCvd(saved);

  /* ---------- Toasts ---------- */
  var wrap;
  function toast(msg, type) {
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'toast-wrap'; wrap.setAttribute('role', 'status'); wrap.setAttribute('aria-live', 'polite');
      document.body.appendChild(wrap);
    }
    var t = document.createElement('div');
    t.className = 'toast toast--' + (type || 'info');
    var s = document.createElement('span'); s.textContent = msg; t.appendChild(s);
    wrap.appendChild(t);
    setTimeout(function () { t.remove(); }, 5000);
  }

  /* ---------- Sesión simulada (sessionStorage, solo mientras dure la pestaña) ---------- */
  function getUser() { try { return JSON.parse(sessionStorage.getItem(USER_KEY)); } catch (e) { return null; } }
  function setUser(u) { if (u) sessionStorage.setItem(USER_KEY, JSON.stringify(u)); else sessionStorage.removeItem(USER_KEY); }

  function renderNav() {
    var actions = document.querySelector('.nav-actions');
    if (!actions) return;
    var u = getUser();
    var old = actions.querySelector('.user-chip'); if (old) old.remove();
    var anon = actions.querySelectorAll('a[href$="#modal-login"], a[href$="#modal-registro"]');
    anon.forEach(function (a) { a.style.display = u ? 'none' : ''; });
    document.querySelectorAll('.footer-col__list a[href$="#modal-login"]').forEach(function (a) {
      a.textContent = u ? 'Mi panel (sesión activa)' : 'Acceso al dashboard';
    });
    if (!u) return;
    var chip = document.createElement('span'); chip.className = 'user-chip';
    var av = document.createElement('span'); av.className = 'user-chip__avatar'; av.setAttribute('aria-hidden', 'true');
    av.textContent = u.nombre.charAt(0).toUpperCase();
    var nm = document.createElement('span'); nm.textContent = 'Hola, ' + u.nombre.split(' ')[0];
    var out = document.createElement('button'); out.type = 'button'; out.className = 'btn btn-outline btn-sm'; out.textContent = '⎋ Cerrar sesión';
    out.addEventListener('click', function () { setUser(null); renderNav(); toast('Cerraste sesión correctamente.', 'info'); });
    chip.appendChild(av); chip.appendChild(nm); chip.appendChild(out);
    actions.appendChild(chip);
  }

  /* ---------- Validación con mensajes ---------- */
  function fieldMsg(input, msg) {
    var g = input.closest('.form-group'); if (!g) return;
    var e = g.querySelector('.js-msg');
    if (!e) { e = document.createElement('span'); e.className = 'js-msg'; e.setAttribute('role', 'alert'); g.appendChild(e); }
    var native = g.querySelector('.field-error-msg'); if (native) native.style.display = 'none';
    if (msg) { e.className = 'js-msg field-error-msg is-visible'; e.textContent = msg; input.classList.add('is-invalid'); input.classList.remove('is-valid'); input.setAttribute('aria-invalid', 'true'); }
    else { e.className = 'js-msg field-ok-msg'; e.textContent = okText(input); input.classList.remove('is-invalid'); input.classList.add('is-valid'); input.removeAttribute('aria-invalid'); }
  }
  function okText(i) { return i.type === 'email' ? 'Correo válido.' : i.type === 'password' ? 'Contraseña válida.' : 'Dato válido.'; }
  function summary(form, type, html) {
    var s = form.querySelector('.form-summary');
    if (!s) { s = document.createElement('div'); s.setAttribute('role', 'alert'); form.insertBefore(s, form.firstChild); }
    s.className = 'form-summary alert alert-' + type; s.innerHTML = html;
  }
  var RULES = [['len','Mínimo 8 caracteres',function(v){return v.length>=8;}],['up','Una letra mayúscula (A-Z)',function(v){return /[A-Z]/.test(v);}],['low','Una letra minúscula (a-z)',function(v){return /[a-z]/.test(v);}],['num','Un número (0-9)',function(v){return /\d/.test(v);}],['sp','Un carácter especial (! @ # $ % & *)',function(v){return /[^A-Za-z0-9]/.test(v);}]];
  function passMissing(v) { return RULES.filter(function(r){return !r[2](v);}).map(function(r){return r[1].toLowerCase();}); }
  function updateChecklist(input) {
    var ul = document.getElementById('pass-rules'); if (!ul) return;
    RULES.forEach(function(r){ var li = ul.querySelector('[data-r=' + r[0] + ']'), ok = r[2](input.value); li.className = ok ? 'is-ok' : 'is-pending'; li.firstChild.textContent = ok ? '✔ ' : '✖ '; li.lastChild.textContent = ok ? ' — cumple' : ' — falta'; });
    var n = RULES.filter(function(r){return r[2](input.value);}).length;
    var bar = document.getElementById('pass-bar'); bar.style.width = (n*20) + '%'; bar.className = n===5 ? 'is-full' : n>=3 ? 'is-mid' : 'is-low';
    document.getElementById('pass-status').textContent = n===5 ? '✔ ¡Contraseña segura! Cumple los 5 requisitos.' : n + ' de 5 requisitos cumplidos';
  }
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function validate(input) {
    var v = input.value.trim(), m = '';
    if (!v) m = 'Este campo es obligatorio.';
    else if (input.type === 'email' && !EMAIL.test(v)) m = 'Ingresa un correo válido, por ejemplo ana@ejemplo.co.';
    else if (input.id === 'reg-pass' && passMissing(v).length) m = 'La contraseña no cumple: falta ' + passMissing(v).join(', ') + '.';
    else if (input.type === 'password' && v.length < (+input.getAttribute('minlength') || 6)) m = 'La contraseña debe tener al menos ' + input.getAttribute('minlength') + ' caracteres.';
    else if (input.type === 'text' && v.length < (+input.getAttribute('minlength') || 1)) m = 'Escribe al menos ' + input.getAttribute('minlength') + ' caracteres.';
    fieldMsg(input, m); return !m;
  }
  function wireForm(form, onOk) {
    form.setAttribute('novalidate', '');
    var inputs = form.querySelectorAll('input.form-control');
    var rp = form.querySelector('#reg-pass');
    if (rp) {
      var box = document.createElement('div'); box.className = 'pass-help'; box.id = 'pass-help';
      box.innerHTML = '<strong>Tu contraseña debe tener:</strong><ul id="pass-rules">' + RULES.map(function(r){return '<li data-r="'+r[0]+'" class="is-pending"><b>✖ </b>'+r[1]+'<em> — falta</em></li>';}).join('') + '</ul><div class="pass-meter" aria-hidden="true"><div id="pass-bar"></div></div><p id="pass-status" role="status" aria-live="polite">0 de 5 requisitos cumplidos</p>';
      rp.closest('.form-group').appendChild(box); rp.setAttribute('aria-describedby','pass-help');
      rp.addEventListener('input', function(){ updateChecklist(rp); });
      var pl = form.querySelector('label[for=reg-pass]'); }
    inputs.forEach(function (i) { i.addEventListener('blur', function () { validate(i); }); });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ok = true, first = null;
      inputs.forEach(function (i) { if (!validate(i)) { ok = false; first = first || i; } });
      if (!ok) {
        var bad = []; inputs.forEach(function (i) { if (i.classList.contains('is-invalid')) bad.push((i.closest('.form-group').querySelector('label').textContent.replace('*','').trim())); });
        summary(form, 'error', '<div><strong>No se pudo continuar.</strong> Corrige: ' + bad.join(', ') + '.</div>');
        toast('Hay errores en el formulario.', 'error'); first.focus(); return;
      }
      var msg = onOk(form); form.reset();
      inputs.forEach(function (i) { i.classList.remove('is-valid', 'is-invalid'); });
      form.querySelectorAll('.js-msg').forEach(function (e) { e.remove(); });
      summary(form, 'success', '<div><strong>¡Listo!</strong> ' + msg + '</div>');
      setTimeout(function () { var s = form.querySelector('.form-summary'); if (s) s.remove(); closeModals(); }, 1800);
    });
  }
  var login = document.getElementById('login-email');
  if (login) {
    wireForm(login.closest('form'), function (f) {
      var email = f.querySelector('#login-email').value.trim();
      var nombre = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      setUser({ nombre: nombre, email: email });
      renderNav(); toast('¡Bienvenido de nuevo, ' + nombre + '! Acceso concedido.', 'success');
      return 'Inicio de sesión correcto. Acceso concedido, ' + nombre + '.';
    });
    wireForm(document.getElementById('reg-nombre').closest('form'), function (f) {
      var nombre = f.querySelector('#reg-nombre').value.trim(), email = f.querySelector('#reg-email').value.trim();
      setUser({ nombre: nombre, email: email });
      renderNav(); toast('Cuenta creada. ¡Bienvenido a Explora, ' + nombre.split(' ')[0] + '!', 'success');
      return 'Registro completado: tu cuenta fue creada y ya iniciaste sesión.';
    });
  }

  /* ---------- Calendario: días no disponibles ---------- */
  var cal = document.querySelector('.calendar-grid');
  if (cal) {
    var NOAV = [3, 4, 10, 11, 17, 24, 25];
    cal.querySelectorAll('.calendar-day').forEach(function (d) {
      if (NOAV.indexOf(parseInt(d.textContent, 10)) > -1) {
        d.classList.add('is-unavailable'); d.setAttribute('aria-disabled', 'true');
        d.setAttribute('title', 'No disponible'); d.setAttribute('aria-label', d.textContent + ' no disponible');
      }
    });
    var lg = document.createElement('div'); lg.className = 'calendar-legend';
    lg.innerHTML = '<span><i class="legend-swatch"></i> Disponible</span>' +
      '<span><i class="legend-swatch legend-swatch--unavailable"></i> No disponible (tachado)</span>' +
      '<span><i class="legend-swatch legend-swatch--selected"></i> ✔ Seleccionado</span>';
    cal.parentNode.appendChild(lg);
  }

  /* ---------- Panel de accesibilidad ---------- */
  var OPTS = [
    ['normal', 'Visión estándar', 'Paleta original de Explora'],
    ['deuteranomalia', 'Deuteranomalía', 'Verde débil — paleta azul/naranja'],
    ['protanomalia', 'Protanomalía', 'Rojo débil — paleta azul/amarillo/violeta'],
    ['deuteranopia', 'Deuteranopia', 'Sin verde — paleta azul/ámbar']
  ];
  var fab = document.createElement('button');
  fab.type = 'button'; fab.className = 'a11y-fab'; fab.setAttribute('aria-label', 'Opciones de accesibilidad: daltonismo');
  fab.setAttribute('aria-expanded', 'false'); fab.textContent = '◐';
  var panel = document.createElement('div'); panel.className = 'a11y-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Modo de daltonismo');
  panel.innerHTML = '<h2>Modo de daltonismo</h2><p>Ajusta los colores. Los estados siempre incluyen iconos y patrones.</p>' +
    OPTS.map(function (o) {
      return '<label class="a11y-option"><input type="radio" name="cvd" value="' + o[0] + '"' + (o[0] === saved ? ' checked' : '') +
        '><span><strong>' + o[1] + '</strong><small>' + o[2] + '</small></span></label>';
    }).join('');
  document.body.appendChild(panel); document.body.appendChild(fab);
  fab.addEventListener('click', function () {
    var o = panel.classList.toggle('is-open'); fab.setAttribute('aria-expanded', o);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') panel.classList.remove('is-open'); });
  panel.addEventListener('change', function (e) {
    setCvd(e.target.value);
    toast('Modo aplicado: ' + OPTS.filter(function (o) { return o[0] === e.target.value; })[0][1], 'success');
  });

  renderNav();
})();
