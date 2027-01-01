# Falha passageira do login não encerra a sessão (2027-01-01)

O coordenador do projeto:

> O 1190 foi aprovado e entra com a CI verde. A revisora achou, lendo o código, um defeito antigo no serviço de identidade que fica com você, num PR próprio com DIV nova: em token-handler.ts, `refresh`, qualquer falha do Cognito (limite de pedidos, erro interno, rede) vira 401 e apaga o cookie, o que tira a pessoa da conta em todas as abas. Só a recusa de verdade do token deveria responder 401 e apagar o cookie; as outras falhas devem ser temporárias e manter a sessão. Confirme primeiro com um teste, e confira como o web, o Android e o iPhone tratam a resposta nova. O merge muda o serviço de identidade, que todas as jornadas usam, então ele espera uma janela minha. Mande-me o número do PR.
