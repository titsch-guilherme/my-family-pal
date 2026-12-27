// iPhone: a segunda pessoa entra na família pela API pública, sem abrir o Safari (DEC-2383; ADR-0066, regra 3). Faz o
// mesmo que a página do convite: entra com a conta de teste, aceita os termos e aceita o convite, os três contra dev.
// O aceite pela página continua provado na jornada 01/03, e a conta entra no app pela tela.
// Roda no JavaScript do Maestro (`runScript`). Entradas, pelo `env` do comando:
//   EMAIL, SENHA      a conta que entra (do pré-voo)
//   LINK              o link do convite
//   MFP_E2E_BASE_URL  ambiente (padrão https://dev.my-family-pal.com; prod é recusado)
// A mensagem de erro leva só o passo e o status: token, senha e convite não vão para o log.
var base = (typeof MFP_E2E_BASE_URL !== 'undefined' && MFP_E2E_BASE_URL ? MFP_E2E_BASE_URL : 'https://dev.my-family-pal.com').replace(/\/+$/, '');
if (/^https?:\/\/(www\.|admin\.)?my-family-pal\.com($|\/)/.test(base)) {
  throw new Error('E2E nunca roda contra prod: aponte MFP_E2E_BASE_URL para dev.');
}
// A versão em vigor dos termos (codigo/contratos/legal/legal-versions.json, `acceptanceVersion`). O Maestro não lê
// arquivo; aceitar-convite.test.mjs falha se ela ficar para trás.
var VERSAO_DOS_TERMOS = 'terms-0.1+privacy-0.1';
var TENTATIVAS = 20;

function esperar(ms) {
  var fim = Date.now() + ms;
  while (Date.now() < fim) {} // o Maestro não tem espera dentro do script
}
// A chave de idempotência precisa ser um UUID; é nova a cada comando e a mesma nas repetições dele.
function novaChave() {
  return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () {
    return Math.floor(Math.random() * 16).toString(16);
  });
}

var convite = /\/invite\/([A-Za-z0-9_-]+)/.exec(LINK);
if (!convite) throw new Error('LINK não é um link de convite.');

var entrada = http.post(base + '/api/auth/v1/password', {
  headers: { 'content-type': 'application/json', 'x-mfp-auth': '1' },
  body: JSON.stringify({ email: EMAIL, password: SENHA }),
});
if (entrada.status !== 200) throw new Error('Entrar com a conta de teste respondeu ' + entrada.status + '.');
var autorizacao = 'Bearer ' + json(entrada.body).accessToken;

// Repete só o que passa sozinho: limite de requisições (429) e erro do servidor.
function comando(nome, corpo) {
  var chave = novaChave();
  var resposta;
  for (var i = 0; i < 4; i++) {
    if (i) esperar(1500);
    resposta = http.post(base + '/api/family/v1/commands/' + nome, {
      headers: { 'content-type': 'application/json', authorization: autorizacao, 'idempotency-key': chave },
      body: JSON.stringify(corpo),
    });
    if (resposta.status !== 429 && resposta.status < 500) break;
  }
  if (resposta.status < 200 || resposta.status > 299) throw new Error(nome + ' respondeu ' + resposta.status + '.');
}
comando('RegisterUserAccount', { termsVersion: VERSAO_DOS_TERMOS });
comando('AcceptInvite', { inviteToken: convite[1] });

// O app decide a primeira tela por esta consulta: entrar antes da projeção mostraria "Criar sua família".
var naFamilia = false;
for (var t = 0; t < TENTATIVAS && !naFamilia; t++) {
  if (t) esperar(1000);
  var contexto = http.get(base + '/api/family/v1/queries/GetMyContext', { headers: { authorization: autorizacao } });
  naFamilia = contexto.status === 200 && !!json(contexto.body).family;
}
if (!naFamilia) throw new Error('A conta aceitou o convite, mas GetMyContext não a mostrou na família.');
