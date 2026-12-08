/* Moldura de tamanho das páginas da landing. NÃO faz parte do design system nem da landing real.
   Regra 12 do design system (adaptatividade.md, 3.6): toda tela responde a ?size=compact|medium|expanded|large.
   As páginas da landing são fluidas (media queries pela largura da janela), então o tamanho é simulado
   com um iframe da largura de referência:
   - janela da largura do tamanho (ou menor): a página ocupa a janela, sem moldura (ex.: página de revisão, captura);
   - janela maior: a página abre numa moldura do tamanho escolhido, com o seletor em cima.
   Carregue antes de support.js. As páginas usam window.mfpLandingSize na barra "Protótipo". */
(function () {
  var SIZES = { compact: [390, 844, 'Celular'], medium: [673, 841, 'Foldable'], expanded: [1024, 768, 'Tablet'], large: [1440, 900, 'Web'] };
  var ORDER = ['compact', 'medium', 'expanded', 'large'];
  var q = new URLSearchParams(location.search);
  var size = SIZES[q.get('size')] ? q.get('size') : '';
  var inFrame = q.get('inframe') === '1';

  function classOf(w) { return w < 600 ? 'compact' : w < 840 ? 'medium' : w < 1200 ? 'expanded' : 'large'; }
  function urlWith(z) {
    var u = new URL(location.href);
    u.searchParams.delete('inframe');
    if (z) u.searchParams.set('size', z); else u.searchParams.delete('size');
    return u.toString();
  }
  function go(z) {
    var target = inFrame && window.parent !== window ? window.parent : window;
    target.location.href = urlWith(z);
  }
  window.mfpLandingSize = {
    current: function () { return size || classOf(window.innerWidth); },
    list: function () { var cur = this.current(); return ORDER.map(function (id) { return { id: id, label: SIZES[id][2], pressed: String(id === cur), pick: function () { go(id); } }; }); },
    go: go
  };

  if (!size || inFrame || window.innerWidth <= SIZES[size][0] + 32) return;

  document.addEventListener('DOMContentLoaded', function () {
    var w = SIZES[size][0], h = SIZES[size][1];
    var x = document.querySelector('x-dc'); if (x) x.remove();
    var js = document.querySelector('script[data-dc-script]'); if (js) js.remove();
    var src = new URL(location.href); src.searchParams.set('inframe', '1');
    var css = document.createElement('style');
    css.textContent = [
      'body{margin:0;background:#e9e6df;font:500 13px/1.3 system-ui,sans-serif;color:#2a2622}',
      '.lsz-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 16px;border-bottom:2px dashed #8a8378;background:#f4f1ea}',
      '.lsz-bar b{letter-spacing:.06em;text-transform:uppercase}',
      '.lsz-bar button,.lsz-bar a{min-height:32px;padding:0 12px;border:1.5px solid #8a8378;border-radius:999px;background:#fff;color:inherit;font:inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}',
      '.lsz-bar button[aria-pressed="true"]{background:#2a2622;border-color:#2a2622;color:#fff}',
      '.lsz-stage{display:flex;justify-content:center;padding:24px 16px 48px}',
      '.lsz-frame{border:0;background:#fff;box-shadow:0 2px 24px rgba(0,0,0,.18);border-radius:8px;flex:none}'
    ].join('\n');
    document.head.appendChild(css);
    var bar = document.createElement('div'); bar.className = 'lsz-bar'; bar.setAttribute('aria-label', 'Moldura de tamanho do protótipo (não faz parte da página)');
    var t = document.createElement('b'); t.textContent = 'Tamanho'; bar.appendChild(t);
    ORDER.forEach(function (id) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = SIZES[id][2] + ' ' + SIZES[id][0] + ' × ' + SIZES[id][1];
      b.setAttribute('aria-pressed', String(id === size)); b.onclick = function () { location.href = urlWith(id); }; bar.appendChild(b);
    });
    var free = document.createElement('a'); free.href = urlWith(''); free.textContent = 'Janela inteira'; bar.appendChild(free);
    var stage = document.createElement('div'); stage.className = 'lsz-stage';
    var fr = document.createElement('iframe'); fr.className = 'lsz-frame'; fr.width = w; fr.height = h; fr.src = src.toString();
    fr.title = document.title + ' (' + SIZES[size][2] + ')';
    stage.appendChild(fr);
    document.body.appendChild(bar); document.body.appendChild(stage);
  });
})();
