// Captura de estado abaixo da primeira dobra: o item do roteiro com `rolar_ate: "<texto>"` sai com esse texto no meio
// da altura da tela, na implementação e no protótipo. O meio não depende da altura da TopBar nem do que vem antes do
// texto, então as duas imagens ficam na mesma posição. Usada por `capturar-web.cjs` e `comparar-design.cjs`; os testes
// de captura do Android e do iPhone rolam até o mesmo texto.
'use strict';

/** Rola a área que contém `texto` (exato, visível, dentro de `raiz`) até ele ficar no meio da tela. */
async function rolarAte(raiz, texto) {
  const alvo = raiz.getByText(texto, { exact: true }).filter({ visible: true }).first();
  if (!(await alvo.count())) throw new Error(`rolar_ate: "${texto}" não está na tela`);
  const moldura = await raiz.boundingBox();
  const janela = raiz.page().viewportSize();
  // A raiz pode ser a página inteira, mais alta que a janela: vale o que se vê.
  const topo = Math.max(0, moldura.y), base = Math.min(janela.height, moldura.y + moldura.height);
  await alvo.evaluate((el, meio) => {
    for (let x = el.parentElement; x; x = x.parentElement) {
      const pagina = x === document.scrollingElement;
      if (x.scrollHeight <= x.clientHeight || !(pagina || /auto|scroll/.test(getComputedStyle(x).overflowY))) continue;
      const r = el.getBoundingClientRect();
      const falta = Math.round(r.top + r.height / 2 - meio);
      if (!falta) return;
      x.scrollTo({ top: x.scrollTop + falta, behavior: 'instant' });
    }
  }, (topo + base) / 2);
}

module.exports = { rolarAte };
