// Limpeza de uma jornada (ADR-0066, RF-IDF-TESTE-004): apaga pela API as contas de teste que o pré-voo criou, com a
// jornada passando ou falhando (`onFlowComplete`). Só toca contas do domínio de teste; o que sobrar, o expurgo diário
// de dev apaga depois de 24 h. Uma falha aqui não muda o resultado da jornada.
var base = (typeof MFP_E2E_BASE_URL !== 'undefined' && MFP_E2E_BASE_URL ? MFP_E2E_BASE_URL : 'https://dev.my-family-pal.com').replace(/\/+$/, '');
// A chave chega do ambiente do shell como MAESTRO_MFP_E2E_TEST_KEY (o `rodar.sh` não a põe na linha de comando, que
// qualquer `ps` mostra); `-e MFP_E2E_TEST_KEY=` ainda vale para quem roda o Maestro à mão.
var chave = typeof MAESTRO_MFP_E2E_TEST_KEY !== 'undefined' && MAESTRO_MFP_E2E_TEST_KEY ? MAESTRO_MFP_E2E_TEST_KEY
  : (typeof MFP_E2E_TEST_KEY !== 'undefined' ? MFP_E2E_TEST_KEY : '');
var contas = output.contasCriadas || [];
for (var i = 0; i < contas.length; i++) {
  if (!/^e2e-[a-z0-9]{10,40}@e2e\.my-family-pal\.test$/.test(contas[i])) continue;
  try {
    var resposta = http.post(base + '/api/family/v1/commands/DeleteTestAccount', {
      headers: { 'content-type': 'application/json', 'x-mfp-test-key': chave },
      body: JSON.stringify({ email: contas[i] }),
    });
    if (resposta.status !== 200) console.log('limpeza: DeleteTestAccount respondeu ' + resposta.status);
  } catch (erro) {
    console.log('limpeza: ' + erro);
  }
}
output.contasCriadas = [];
