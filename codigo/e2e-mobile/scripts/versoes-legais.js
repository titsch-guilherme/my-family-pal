// A versão que as páginas públicas dos Termos de uso e da Política de privacidade mostram (RF-LND-LEGAL-002 C02). O texto da
// página não entra na árvore de elementos do Chrome no aparelho: a jornada abre a página pelo link e lê a versão por aqui.
// Roda no JavaScript do Maestro (`runScript`). Entrada, pelo `env` do comando:
//   MFP_E2E_BASE_URL  ambiente (padrão https://dev.my-family-pal.com; prod é recusado)
// Saída: `output.versoes.termos` e `output.versoes.politica`, como "0.1".
var base = (typeof MFP_E2E_BASE_URL !== 'undefined' && MFP_E2E_BASE_URL ? MFP_E2E_BASE_URL : 'https://dev.my-family-pal.com').replace(/\/+$/, '');
if (/^https?:\/\/(www\.|admin\.)?my-family-pal\.com($|\/)/.test(base)) {
  throw new Error('E2E nunca roda contra prod: aponte MFP_E2E_BASE_URL para dev.');
}

function versaoDe(pagina) {
  var resposta = http.get(base + '/pt-br/' + pagina + '/');
  if (resposta.status !== 200) throw new Error('A página ' + pagina + ' respondeu ' + resposta.status + '.');
  var achada = /Versão (?:<!-- -->)?([0-9]+(?:\.[0-9]+)*)/.exec(resposta.body);
  if (!achada) throw new Error('A página ' + pagina + ' não mostra a versão.');
  return achada[1];
}

output.versoes = { termos: versaoDe('terms'), politica: versaoDe('privacy') };
