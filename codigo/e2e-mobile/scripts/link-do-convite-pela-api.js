// iPhone: lê pela API pública o link do convite que o app acabou de criar (DEC-2386; ADR-0066, regra 3). Os
// simuladores do mesmo Mac podem dividir a área de transferência: copiar e colar já entregou o link de outra jornada.
// A folha de compartilhamento e o link copiado continuam provados na jornada 01/03.
// Roda no JavaScript do Maestro (`runScript`), depois que a folha abriu.
// Entrada: as contas que o pré-voo pôs em `output` (output.contasCriadas) e MFP_E2E_BASE_URL (prod é recusado).
// Saída: output.link. A mensagem de erro leva só o passo e o status: token, senha e convite não vão para o log.
var base = (typeof MFP_E2E_BASE_URL !== 'undefined' && MFP_E2E_BASE_URL ? MFP_E2E_BASE_URL : 'https://dev.my-family-pal.com').replace(/\/+$/, '');
if (/^https?:\/\/(www\.|admin\.)?my-family-pal\.com($|\/)/.test(base)) {
  throw new Error('E2E nunca roda contra prod: aponte MFP_E2E_BASE_URL para dev.');
}
var TENTATIVAS = 20;

function esperar(ms) {
  var fim = Date.now() + ms;
  while (Date.now() < fim) {} // o Maestro não tem espera dentro do script
}
// Repete só o que passa sozinho: limite de requisições (429) e erro do servidor.
function repetir(pedir) {
  var resposta;
  for (var i = 0; i < 4; i++) {
    if (i) esperar(1500);
    resposta = pedir();
    if (resposta.status !== 429 && resposta.status < 500) break;
  }
  return resposta;
}
function consultar(nome, parametros, autorizacao) {
  var resposta = http.get(base + '/api/family/v1/queries/' + nome + parametros, { headers: { authorization: autorizacao } });
  return { status: resposta.status, corpo: resposta.status === 200 ? json(resposta.body) : null };
}

// As contas da jornada, na ordem em que o pré-voo as criou. Só as que já estão numa família podem ter convidado.
var contas = (output.contasCriadas || []).map(function (email) {
  for (var chave in output) {
    if (output[chave] && output[chave].email === email && output[chave].senha) return output[chave];
  }
  return null;
}).filter(Boolean);
if (!contas.length) throw new Error('Nenhuma conta do pré-voo para ler o convite.');

var naFamilia = [];
var semResposta = 0;
for (var c = 0; c < contas.length; c++) {
  var entrada = repetir(function () {
    return http.post(base + '/api/auth/v1/password', {
      headers: { 'content-type': 'application/json', 'x-mfp-auth': '1' },
      body: JSON.stringify({ email: contas[c].email, password: contas[c].senha }),
    });
  });
  if (entrada.status !== 200) throw new Error('Entrar com a conta de teste respondeu ' + entrada.status + '.');
  var autorizacao = 'Bearer ' + json(entrada.body).accessToken;
  var contexto = repetir(function () {
    return consultar('GetMyContext', '', autorizacao);
  });
  if (!contexto.corpo) semResposta = contexto.status;
  if (contexto.corpo && contexto.corpo.family) naFamilia.push({ autorizacao: autorizacao, familia: contexto.corpo.family.familyId });
}
if (!naFamilia.length && semResposta) throw new Error('GetMyContext respondeu ' + semResposta + '.');
if (!naFamilia.length) throw new Error('Nenhuma conta da jornada está numa família.');

// O convite novo é o último da lista, que vem na ordem de criação, e que a jornada ainda não leu: a projeção pode
// demorar, e aceitar um já lido devolveria o link de outra pessoa.
output.convitesLidos = output.convitesLidos || [];
output.link = null;
var ultimo = 'nenhum convite novo';
for (var t = 0; t < TENTATIVAS && !output.link; t++) {
  if (t) esperar(1000);
  for (var n = 0; n < naFamilia.length && !output.link; n++) {
    var familia = encodeURIComponent(naFamilia[n].familia);
    var pendentes = consultar('ListPendingInvites', '?familyId=' + familia, naFamilia[n].autorizacao);
    if (!pendentes.corpo) {
      ultimo = 'ListPendingInvites respondeu ' + pendentes.status;
      continue;
    }
    var novos = pendentes.corpo.items.filter(function (convite) {
      return convite.state === 'open' && output.convitesLidos.indexOf(convite.inviteId) < 0;
    });
    if (!novos.length) continue;
    var novo = novos[novos.length - 1].inviteId;
    var link = consultar('GetInviteShareLink', '?familyId=' + familia + '&inviteId=' + encodeURIComponent(novo), naFamilia[n].autorizacao);
    if (!link.corpo) {
      ultimo = 'GetInviteShareLink respondeu ' + link.status;
      continue;
    }
    output.link = link.corpo.url;
    output.convitesLidos.push(novo);
  }
}
if (!output.link) throw new Error('O link do convite não foi lido: ' + ultimo + '.');
