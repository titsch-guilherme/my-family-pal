// A equipe libera (ou retira) o acesso de outra IA para uma conta de teste (RF-IA-MCP-002, RF-IDF-TESTE-001). Isso se faz
// no backoffice, nunca no app: a jornada usa a rota das contas de teste, que só existe em dev (ADR-0066).
// Roda no JavaScript do Maestro (`runScript`). Entradas, pelo `env` do comando:
//   EMAIL             a conta de teste
//   LIBERAR           "sim" ou "nao"
//   MFP_E2E_BASE_URL  ambiente (padrão https://dev.my-family-pal.com; prod é recusado)
//   MFP_E2E_TEST_KEY  chave das rotas de conta de teste, como no pre-voo.js
// A mensagem de erro leva só o status: nem a chave nem o e-mail vão para o log.
var base = (typeof MFP_E2E_BASE_URL !== 'undefined' && MFP_E2E_BASE_URL ? MFP_E2E_BASE_URL : 'https://dev.my-family-pal.com').replace(/\/+$/, '');
if (/^https?:\/\/(www\.|admin\.)?my-family-pal\.com($|\/)/.test(base)) {
  throw new Error('E2E nunca roda contra prod: aponte MFP_E2E_BASE_URL para dev.');
}
var chave = typeof MAESTRO_MFP_E2E_TEST_KEY !== 'undefined' && MAESTRO_MFP_E2E_TEST_KEY ? MAESTRO_MFP_E2E_TEST_KEY
  : (typeof MFP_E2E_TEST_KEY !== 'undefined' ? MFP_E2E_TEST_KEY : '');
if (!chave) {
  throw new Error('MFP_E2E_TEST_KEY ausente: leia do Secrets Manager para o .env local (07-devops/ambientes/README.md).');
}
if (LIBERAR !== 'sim' && LIBERAR !== 'nao') throw new Error('LIBERAR aceita "sim" ou "nao".');

var resposta = http.post(base + '/api/family/v1/commands/SetTestAccountMcpAccess', {
  headers: { 'content-type': 'application/json', 'x-mfp-test-key': chave },
  body: JSON.stringify({ email: EMAIL, granted: LIBERAR === 'sim' }),
});
if (resposta.status < 200 || resposta.status > 299) {
  throw new Error('SetTestAccountMcpAccess respondeu ' + resposta.status + '.');
}
