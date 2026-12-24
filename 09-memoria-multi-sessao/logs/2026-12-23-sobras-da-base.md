---
status: ativo
---
# 2026-12-23: Sobras da base e do design system (módulos 00, 01, 02 e 06)

- Pedido: Guilherme, 2026-12-23 18:02 UTC, retomar os itens abertos de 2026-12-20. Esta thread ficou com o resto do módulo 00. Faixa: DEC-1050 a 1059, DIV-550 a 559, PQ-625 a 629 (usada só a DIV-550).
- **CAR-01:** o `RF-ALI-ALIMENTO-017` já tinha prod nas execuções E4 e E5. Entrou a E6, do último deploy (`56c70ac6`, 2026-12-20), pelo log do deploy: o passo de carga terminou sem erro. O relatório da função de carga não foi lido, porque a nuvem não tem acesso à conta de prod.
- **DIV-156:** logotipo de quatro blocos na `RN-LND-INICIO-006` e nos dois README do 06. O README da tela `EmailListaDeEspera` foi recarimbado (DIV-550). Rodada **r05 do 06** aprovada pelo responsável em 2026-12-23 18:23 UTC. Ela traz também o ADR-0037, que já estava com a aprovação invalidada na `main` desde o PR 76 (paliativo do WAF, DEC-162) e segura 5 RFs.
- **ADR-0082 §4:** o "uso via assistente" da navegação passa a usar `get_my_preferences` e `update_my_preferences`. Rodada **r18 do 00** aprovada pelo responsável em 2026-12-23 18:23 UTC, com a emenda do ADR-0078 (DEC-900 a DEC-902). O mesmo ajuste nos atalhos do Início (`UA-INI-ATALHO`) é do módulo 07 e continua por fazer.
- **E2E do ADR-0078 da família no web:** a jornada 02 do 01 confere, depois de renomear a família, adicionar, editar e remover o dependente, que a tela mantém o que foi salvo e que uma leitura com a versão do comando respondeu. As quatro jornadas do módulo 01 passaram contra dev numa rodada só em 2026-12-23, da nuvem, depois de duas falhas intermitentes. A 02 falhou numa das execuções e achou a DIV-551: a leitura que esperava a versão da criação da família não passava a esperar a da renomeação, e o nome antigo ficava na tela. Correção no PR 449; Android e iPhone têm a mesma lógica (DIV-552, aberta, thread do Mac). Até a correção chegar a dev, a 02 pode falhar no passo de renomear.
- **DIV-553:** a jornada 01 falhou uma vez ao excluir a conta: o web espera reler a família antes de sair do app. Correção no PR 451, que espera a revalidação do `RF-IDF-AUTH-010` no Android e no iPhone (Mac).
- **E2E da nuvem:** a chave de teste fica como segredo de rede no endereço direto da API de dev, e não no do site: no do site, o proxy tira o cabeçalho `Authorization` e o app não entra. Só as chamadas de conta de teste usam o endereço direto.
- **Ferramentas:** PR 435 (o portão bloqueia suíte que termina com erro) e PR 447 (a spec liga as telas de outro módulo que citam o RF).
- **Dados de exemplo da saúde no app Mock:** não feito aqui. Os ids diferentes (`m-marina1` em Treinos, `marina` em Objetivos e Medidas) estão no Android e no iPhone; no web as duas áreas já usam `m-marina`. Vai para uma thread no Mac.
