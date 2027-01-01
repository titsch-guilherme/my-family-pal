# O treino lê de novo até o serviço responder, no web (2027-01-01)

A thread que revisou o PR 1232:

> Um achado baixo, que não bloqueia e fica com você para outro PR: se o navegador avisa que a conexão voltou antes de o serviço responder (1,5 s no teste), a única releitura do Opening falha e a tela fica em "Não foi possível carregar" até a pessoa tocar em "Tentar de novo". As outras telas repetem a leitura por causa do retryRead.
