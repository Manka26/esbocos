/* Contador de visitas dos esboços da Manka.
   Uso: <script src="../contador.js" data-pagina="papelaria13" defer></script>
   ?notrack=1 deixa de contar as visitas deste browser. */
(function () {
  var tag = document.currentScript, pagina = tag && tag.dataset.pagina;
  var API = 'https://manka.pt/api/public/';
  if (!pagina || navigator.webdriver) return;
  if (!/(^|\.)manka\.pt$|^manka26\.github\.io$/.test(location.hostname)) return;
  function ler(s, k) { try { return s.getItem(k); } catch (e) { return null; } }
  function por(s, k, v) { try { s.setItem(k, v); } catch (e) {} }
  var L, S; try { L = localStorage; S = sessionStorage; } catch (e) {}
  var q = new URLSearchParams(location.search);
  if (q.get('notrack') === '1' || q.get('admin') === '1') por(L, 'manka_notrack', '1');
  if (q.get('notrack') === '1' || q.get('admin') === '1' || ler(L, 'manka_notrack') === '1') return;
  /* em manka.pt, respeita também as marcas que o site já usa */
  if (ler(L, 'manka_no_track') === '1' || ler(L, 'manka_admin') === '1') return;
  try { if (self !== top) return; } catch (e) { return; }

  /* nome da empresa no fim do link (#nome-da-empresa) */
  var nome = tag.dataset.empresa === 'link' ? decodeURIComponent(location.hash.slice(1)).normalize('NFD')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) : '';
  var slug = 'ext/' + pagina + (nome ? '/' + nome : '');
  var quem = ler(L, 'manka_visitor_id');
  if (!quem) { quem = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random(); por(L, 'manka_visitor_id', quem); }
  var feitos = {};

  function abrir(lado) {
    if (feitos[lado]) return; feitos[lado] = 1;
    var n = (Number(ler(S, 'manka_session_seq')) || 0) + 1; por(S, 'manka_session_seq', String(n));
    fetch(API + 'preview-visit-start', { method: 'POST', headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ slug: slug, lado: lado, visitor_id: quem, session_seq: n,
        visibility: document.visibilityState, referrer: document.referrer.slice(0, 500) || null }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && d.id) medir(d.id); }).catch(function () {});
  }
  function medir(id) {
    var ms = 0, desde = document.visibilityState === 'visible' ? Date.now() : null, max = 0, foi = false;
    function rolar() { var h = document.documentElement.scrollHeight;
      max = Math.min(100, Math.max(max, h ? Math.round((scrollY + innerHeight) / h * 100) : 100)); }
    function enviar() {
      if (foi) return; foi = true; rolar();
      if (desde !== null) { ms += Date.now() - desde; desde = null; }
      var b = JSON.stringify({ id: id, segundos: Math.min(3600, Math.round(ms / 1000)), scroll: max });
      try { if (navigator.sendBeacon(API + 'preview-visit-end', new Blob([b], { type: 'text/plain' }))) return; } catch (e) {}
      fetch(API + 'preview-visit-end', { method: 'POST', mode: 'no-cors', keepalive: true, body: b }).catch(function () {});
    }
    rolar(); addEventListener('scroll', rolar, { passive: true }); addEventListener('pagehide', enviar);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') enviar(); else if (desde === null) desde = Date.now(); });
  }
  abrir('site');
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-l="painel"],[data-v="dono"],[data-side="dono"]')) abrir('painel');
  }, true);
})();
