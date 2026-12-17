/* Medición anónima y propia (abacus, solo cantidades). Sin nombres, sin textos, sin grabar sesiones, sin terceros que graben. */
(function () {
  'use strict';
  var NS = 'foniafonia-omniloy', B = 'https://abacus.jasoncameron.dev/hit/' + NS + '/';
  var sent = {}, t0 = Date.now(), timers = [];
  function limpia(s) { return String(s || 'x').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 24) || 'x'; }
  var cola = [], vaciando = false;
  function vacia() { if (vaciando) return; vaciando = true; (function paso() { var k = cola.shift(); if (!k) { vaciando = false; return; } try { new Image().src = B + k; } catch (e) {} setTimeout(paso, 450); })(); }
  function cuenta(k) { cola.push(k); vacia(); }
  function una(k) { if (sent[k]) return; sent[k] = 1; cuenta(k); }

  var q = new URLSearchParams(location.search), canal = limpia(q.get('c') || 'directo');
  var ancho = window.innerWidth, disp = ancho < 700 ? 'movil' : ancho < 1100 ? 'tableta' : 'ordenador';
  var tz = 'x'; try { tz = limpia(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) {}
  var lang = limpia((navigator.language || 'x').split('-')[0]);
  var vuelve = false; try { vuelve = !!localStorage.getItem('omni_visto'); localStorage.setItem('omni_visto', '1'); } catch (e) {}

  una('visitas'); una('c_' + canal); una('d_' + disp); una('tz_' + tz); una('l_' + lang);
  una(vuelve ? 'vuelve' : 'nuevo');

  /* Tiempo de uso: solo cuenta si la pestaña está visible. */
  [30, 60, 120, 300].forEach(function (s) {
    var vis = 0, last = Date.now();
    var id = setInterval(function () {
      if (!document.hidden) vis += Date.now() - last; last = Date.now();
      if (vis >= s * 1000) { una('t_' + s); clearInterval(id); }
    }, 2000);
    timers.push(id);
  });

  /* Dónde se paran: llegar a cada sección. */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { una('paso_' + limpia(e.target.getAttribute('data-paso'))); io.unobserve(e.target); } });
    }, { threshold: 0.35 });
    document.querySelectorAll('[data-paso]').forEach(function (n) { io.observe(n); });
  }

  /* Qué hacen: demos y enlace al portfolio. */
  /* Mapa de calor: clics por zona (5 columnas x 4 filas) dentro de cada sección. */
  document.addEventListener('click', function (ev) {
    var t = ev.target, ev2 = t.closest && t.closest('[data-evento]');
    if (ev2) cuenta('ev_' + limpia(ev2.getAttribute('data-evento')));
    var a = t.closest && t.closest('a[href]');
    if (a && /portfolio/.test(a.href)) cuenta('ev_portfolio');
    var s = t.closest && t.closest('[data-paso]');
    if (!s) return;
    var r = s.getBoundingClientRect(); if (!r.width || !r.height) return;
    var x = Math.min(4, Math.max(0, Math.floor((ev.clientX - r.left) / r.width * 5)));
    var y = Math.min(3, Math.max(0, Math.floor((ev.clientY - r.top) / r.height * 4)));
    cuenta('h_' + limpia(s.getAttribute('data-paso')) + '_' + x + '_' + y);
  }, { passive: true });

  window.addEventListener('pagehide', function () { timers.forEach(clearInterval); });
})();
