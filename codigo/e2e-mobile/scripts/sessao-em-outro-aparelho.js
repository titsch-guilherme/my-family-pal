// A mesma conta com a sessão aberta em outro aparelho (RF-IDF-SENHA-007 C03, RN-IDF-SENHA-013). A jornada tem um
// aparelho só: a outra sessão é a do web-app, aberta e renovada pela API pública, como o navegador faz (ADR-0066).
// Roda no JavaScript do Maestro (`runScript`). Entradas, pelo `env` do comando:
//   PASSO             "abrir" (entra e confere que a sessão se renova) ou "conferir-encerrada" (a renovação é recusada)
//   EMAIL, SENHA      a conta (só em "abrir")
//   MFP_E2E_BASE_URL  ambiente (padrão https://dev.my-family-pal.com; prod é recusado)
// A mensagem de erro leva só o passo e o status: senha e cookie não vão para o log.
var base = (typeof MFP_E2E_BASE_URL !== 'undefined' && MFP_E2E_BASE_URL ? MFP_E2E_BASE_URL : 'https://dev.my-family-pal.com').replace(/\/+$/, '');
if (/^https?:\/\/(www\.|admin\.)?my-family-pal\.com($|\/)/.test(base)) {
  throw new Error('E2E nunca roda contra prod: aponte MFP_E2E_BASE_URL para dev.');
}

// O cookie da sessão, sem os atributos; null se a resposta não trouxe um.
function cookieDe(resposta) {
  var cabecalhos = resposta.headers || {};
  for (var nome in cabecalhos) {
    if (nome.toLowerCase() !== 'set-cookie') continue;
    var achado = /mfp_rt=[^;,\s]+/.exec(String(cabecalhos[nome]));
    if (achado) return achado[0];
  }
  return null;
}
function renovar() {
  return http.post(base + '/api/auth/v1/refresh', {
    headers: { 'content-type': 'application/json', 'x-mfp-auth': '1', cookie: output.outraSessao },
    body: '{}',
  });
}

if (PASSO === 'abrir') {
  var entrada = http.post(base + '/api/auth/v1/password', {
    headers: { 'content-type': 'application/json', 'x-mfp-auth': '1' },
    body: JSON.stringify({ email: EMAIL, password: SENHA }),
  });
  if (entrada.status !== 200) throw new Error('Entrar no outro aparelho respondeu ' + entrada.status + '.');
  output.outraSessao = cookieDe(entrada);
  if (!output.outraSessao) throw new Error('Entrar no outro aparelho não devolveu o cookie da sessão.');
  // Sem isto, uma recusa mais adiante não provaria nada.
  var viva = renovar();
  if (viva.status !== 200) throw new Error('A sessão do outro aparelho não se renovou: ' + viva.status + '.');
  output.outraSessao = cookieDe(viva) || output.outraSessao;
} else if (PASSO === 'conferir-encerrada') {
  if (!output.outraSessao) throw new Error('Rode antes o passo "abrir".');
  var depois = renovar();
  if (depois.status !== 401) throw new Error('A sessão do outro aparelho devia ter terminado (401), mas respondeu ' + depois.status + '.');
} else {
  throw new Error('PASSO desconhecido.');
}
