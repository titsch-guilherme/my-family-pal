// Pré-voo de uma jornada (ADR-0066, RF-IDF-TESTE-001): cria uma conta de teste vazia pela API pública do ambiente.
// Roda no JavaScript do Maestro (`runScript`). Entradas, por `-e` ou pelo `env` do comando:
//   MFP_E2E_BASE_URL  ambiente (padrão https://dev.my-family-pal.com; prod é recusado)
//   MFP_E2E_TEST_KEY  chave das rotas de conta de teste (do .env local; nunca escrita em arquivo versionado); o
//                     `rodar.sh` a entrega pelo ambiente, como MAESTRO_MFP_E2E_TEST_KEY
//   NOME              nome da conta (padrão "Lia Teste")
//   CONTA             nome da saída (padrão "conta"): output.<CONTA> = { email, senha, nome }
// A senha é sorteada a cada execução e só existe na memória do fluxo.
var base = (typeof MFP_E2E_BASE_URL !== 'undefined' && MFP_E2E_BASE_URL ? MFP_E2E_BASE_URL : 'https://dev.my-family-pal.com').replace(/\/+$/, '');
if (/^https?:\/\/(www\.|admin\.)?my-family-pal\.com($|\/)/.test(base)) {
  throw new Error('E2E nunca roda contra prod: aponte MFP_E2E_BASE_URL para dev.');
}
// A chave chega do ambiente do shell como MAESTRO_MFP_E2E_TEST_KEY (o `rodar.sh` não a põe na linha de comando, que
// qualquer `ps` mostra); `-e MFP_E2E_TEST_KEY=` ainda vale para quem roda o Maestro à mão.
var chave = typeof MAESTRO_MFP_E2E_TEST_KEY !== 'undefined' && MAESTRO_MFP_E2E_TEST_KEY ? MAESTRO_MFP_E2E_TEST_KEY
  : (typeof MFP_E2E_TEST_KEY !== 'undefined' ? MFP_E2E_TEST_KEY : '');
if (!chave) {
  throw new Error('MFP_E2E_TEST_KEY ausente: leia do Secrets Manager para o .env local (07-devops/ambientes/README.md).');
}

function sortear(alfabeto, tamanho) {
  var saida = '';
  for (var i = 0; i < tamanho; i++) saida += alfabeto.charAt(Math.floor(Math.random() * alfabeto.length));
  return saida;
}
// 28 caracteres com maiúscula, minúscula, número e símbolo. O Maestro não tem gerador criptográfico: a conta é de
// teste, vive no máximo 24 h e só existe em dev.
var senha = sortear('ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', 24) + sortear('ABCDEFGHJKLMNPQRSTUVWXYZ', 1) +
  sortear('abcdefghijkmnpqrstuvwxyz', 1) + sortear('23456789', 1) + sortear('#%*+-=?', 1);
var nome = typeof NOME !== 'undefined' && NOME ? NOME : 'Lia Teste';

var resposta = http.post(base + '/api/family/v1/commands/CreateTestAccount', {
  headers: { 'content-type': 'application/json', 'x-mfp-test-key': chave },
  body: JSON.stringify({ password: senha, displayName: nome }),
});
if (resposta.status !== 200) {
  throw new Error('CreateTestAccount respondeu ' + resposta.status + ' (401: chave; 403: toggle desligado; 404: ambiente sem contas de teste; 429: teto de contas).');
}
var conta = json(resposta.body).result;
output[typeof CONTA !== 'undefined' && CONTA ? CONTA : 'conta'] = { email: conta.email, senha: senha, nome: nome };
// Lista para a limpeza apagar tudo o que a jornada criou.
output.contasCriadas = (output.contasCriadas || []).concat([conta.email]);
