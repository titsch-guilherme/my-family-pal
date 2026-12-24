/* Apoio dos protótipos do backoffice (web-admin-app). NÃO faz parte do design system nem do código.
   Navegação, operadores e dados de exemplo comuns às telas de telas/<etapa>/backoffice/.
   Carregue depois de landing-size.js e antes de support.js. */
(function () {
  var I = {
    busca: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
    catalogo: 'M4 5h16M4 12h16M4 19h10',
    lotes: 'M4 7l8-4 8 4-8 4zM4 12l8 4 8-4M4 17l8 4 8-4',
    uso: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
    trilha: 'M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4',
    operadores: 'M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z'
  };
  var NAV = [
    ['busca', 'Busca', 'Busca'], ['catalogo', 'Catálogo', 'Catalogo'], ['lotes', 'Lotes', 'Lotes'],
    ['uso', 'Uso do assistente', 'UsoDoAssistente'], ['trilha', 'Trilha', 'Trilha'], ['operadores', 'Operadores', 'Operadores']
  ];
  // Papéis (BKO-P-18, decidido em 2026-12-13): o que cada um vê na navegação
  var VE = {
    admin: ['busca', 'catalogo', 'lotes', 'uso', 'trilha', 'operadores'],
    suporte: ['busca', 'catalogo', 'uso', 'trilha'],
    curador: ['catalogo', 'lotes', 'trilha'],
    leitura: ['busca', 'catalogo', 'uso', 'trilha']
  };
  var OPS = {
    admin: { nome: 'Rafa', papel: 'Administrador da plataforma', ini: 'R', tone: 1 },
    suporte: { nome: 'Bia', papel: 'Suporte', ini: 'B', tone: 2 },
    curador: { nome: 'Caio', papel: 'Curador de catálogo', ini: 'C', tone: 3 },
    leitura: { nome: 'Dani', papel: 'Leitura', ini: 'D', tone: 4 }
  };
  window.mfpBko = {
    nav: function (current, papel) {
      var v = VE[papel || 'admin'];
      return NAV.filter(function (n) { return v.indexOf(n[0]) >= 0; }).map(function (n) {
        return { id: n[0], label: n[1], href: '../' + n[2] + '/' + n[2] + '.dc.html' + (papel && papel !== 'admin' ? '?papel=' + papel : ''), icon: I[n[0]], current: n[0] === current ? 'page' : 'false' };
      });
    },
    op: function (papel) { var o = OPS[papel || 'admin']; return { nome: o.nome, papel: o.papel, ini: o.ini, avatar: 'mfp-avatar mfp-avatar--sm mfp-avatar--tone-' + o.tone }; },
    themes: function (cmp, theme) {
      return [['system', 'Sistema'], ['light', 'Claro'], ['dark', 'Escuro']].map(function (t) {
        return { id: t[0], label: t[1], pressed: String(t[0] === theme), pick: function () { cmp.setState({ theme: t[0] }); } };
      });
    },
    sizes: function () { return window.mfpLandingSize ? window.mfpLandingSize.list() : []; },
    narrow: function () { return window.innerWidth < 1000; }
  };
})();
