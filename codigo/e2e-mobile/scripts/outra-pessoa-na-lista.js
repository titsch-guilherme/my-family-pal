// A lista de compras aberta por outra pessoa da família, em outro aparelho (RF-ALI-COMPRAS-005 C04). A jornada tem um
// aparelho só: a outra pessoa usa a API pública, como o web-app faz (ADR-0066, regra 3).
// Roda no JavaScript do Maestro (`runScript`). Entradas, pelo `env` do comando:
//   PASSO             "marcar" (marca ITEM como comprado) ou "conferir" (espera os ITENS nos comprados, do último ao mais antigo)
//   EMAIL, SENHA      a conta da outra pessoa, já na família
//   ITEM              em "marcar": o texto de um item escrito, ainda a comprar
//   ITENS             em "conferir": os textos, separados por "|", na ordem esperada
//   MFP_E2E_BASE_URL  ambiente (padrão https://dev.my-family-pal.com; prod é recusado)
// A mensagem de erro leva só o passo e o status: token e senha não vão para o log.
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
function repetir(oQue, pedir) {
  var resposta;
  for (var i = 0; i < 4; i++) {
    if (i) esperar(1500);
    resposta = pedir();
    if (resposta.status !== 429 && resposta.status < 500) break;
  }
  if (resposta.status < 200 || resposta.status > 299) throw new Error(oQue + ' respondeu ' + resposta.status + '.');
  return json(resposta.body);
}
// A chave de idempotência precisa ser um UUID; é a mesma nas repetições do comando.
function novaChave() {
  return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () {
    return Math.floor(Math.random() * 16).toString(16);
  });
}

if (PASSO !== 'marcar' && PASSO !== 'conferir') throw new Error('PASSO desconhecido.');
var autorizacao = 'Bearer ' + repetir('Entrar com a outra conta', function () {
  return http.post(base + '/api/auth/v1/password', {
    headers: { 'content-type': 'application/json', 'x-mfp-auth': '1' },
    body: JSON.stringify({ email: EMAIL, password: SENHA }),
  });
}).accessToken;
var contexto = repetir('GetMyContext', function () {
  return http.get(base + '/api/family/v1/queries/GetMyContext', { headers: { authorization: autorizacao } });
});
if (!contexto.family) throw new Error('A outra conta não está numa família.');
var familia = contexto.family.familyId;
function lerLista() {
  return repetir('GetShoppingList', function () {
    return http.get(base + '/api/nutrition/v1/queries/GetShoppingList?familyId=' + encodeURIComponent(familia), {
      headers: { authorization: autorizacao, 'x-time-zone': 'America/Sao_Paulo' },
    });
  });
}

// A leitura da lista pode estar atrás do que acabou de ser gravado: espera até ela mostrar o que o passo precisa.
var pronto = false;
if (PASSO === 'marcar') {
  for (var t = 0; t < TENTATIVAS && !pronto; t++) {
    if (t) esperar(1000);
    var achados = lerLista().toBuy.filter(function (item) {
      return item.text === ITEM;
    });
    if (!achados.length) continue;
    var chave = novaChave();
    repetir('SetShoppingItemsChecked', function () {
      return http.post(base + '/api/nutrition/v1/commands/SetShoppingItemsChecked', {
        headers: { 'content-type': 'application/json', authorization: autorizacao, 'idempotency-key': chave },
        body: JSON.stringify({ familyId: familia, itemIds: [achados[0].itemId], checked: true }),
      });
    });
    pronto = true;
  }
  if (!pronto) throw new Error('A outra pessoa não viu o item a comprar.');
} else {
  var vistos = '';
  for (var n = 0; n < TENTATIVAS && !pronto; n++) {
    if (n) esperar(1000);
    vistos = lerLista()
      .checked.map(function (item) {
        return item.text;
      })
      .join('|');
    pronto = vistos === ITENS;
  }
  if (!pronto) throw new Error('A outra pessoa não viu os comprados esperados: ' + vistos + '.');
}
