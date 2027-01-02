---
id: RN-IA-TREINO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino]
afeta: [api-agente, app-android, app-ios, web-app, servico-saude]
atualizado: 2027-01-02
---

# regras-de-negocio — acompanhamento-de-treino

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IA-TREINO-001 | **Entrar:** o modo treino abre quando a pessoa pede para começar o treino, toca em "Começar treino" no cartão "Treino de hoje" ou toca em "Continuar com o assistente" com uma sessão em andamento. A sessão começa pelas regras do módulo 03 (`RN-SAU-EXECUCAO-002`): próximo dia do plano, um treino escolhido ou treino livre. Só a pedido: o assistente não começa sessão sozinho. Sem plano ativo, pergunta qual treino, com até 4 opções. | pedido (2026-12-13); `RN-SAU-EXECUCAO-002` | RF-IA-TREINO-001 |
| RN-IA-TREINO-002 | **Sair não encerra:** "Sair do modo treino" só recolhe o painel. A sessão continua em andamento e o assistente mostra a faixa "Treino em andamento" até ela ser concluída ou descartada. | derivado | RF-IA-TREINO-001 |
| RN-IA-TREINO-003 | **O painel é do app**, não do modelo: fica fixo acima do campo de mensagem, mostra a sessão em andamento (a mesma da tela de execução) e todo rótulo vem do catálogo de textos. Mostra: exercício, série atual e total, carga e repetições sugeridas (`RN-SAU-EXECUCAO-003`), andamento entre os exercícios e o tempo de treino. Para dependente, a faixa "Treino de {nome}" fica sempre visível (`RN-SAU-EXECUCAO-011`). | pedido (2026-12-13); ADR-0065 | RF-IA-TREINO-002 |
| RN-IA-TREINO-004 | **Uso com pouca atenção:** botões do painel com no mínimo 44 pontos de altura, e os de "−" e "+" com no mínimo 48; botão principal na largura do painel, com no mínimo 56 pontos de altura; nome do exercício com no mínimo 22 pontos, e carga e repetições com no mínimo 24; uma ação principal por vez; tela acesa enquanto o modo está aberto; com o teclado aberto, o painel recolhe para uma linha. No modo treino, o assistente responde com até duas frases curtas. | pedido (2026-12-13); `RNF-AGENTE-USAB-001` | RF-IA-TREINO-002 |
| RN-IA-TREINO-005 | **Registrar pelo painel** é ação do app sobre a sessão, com as regras do módulo 03 (`RN-SAU-EXECUCAO-003`, `-004`). Não envia pedido ao assistente, funciona sem conexão nos apps e não conta no limite de uso. | ADR-0065; `RNF-AGENTE-DESEMP-002` | RF-IA-TREINO-003 |
| RN-IA-TREINO-006 | **Registrar pela conversa** (fala ou texto): o assistente registra na série atual do exercício atual, a não ser que a pessoa diga outra. Valor que a pessoa não disse vem do painel, e a resposta mostra os valores usados. Sem sessão em andamento, não registra e pergunta. Valores fora dos limites do módulo 03 (`RN-SAU-TREINO-003`) são recusados com a mensagem da regra. Toda série registrada pela conversa traz "Desfazer" por 10 minutos (`RN-IA-CONVERSA-006`). | pedido (2026-12-13); `RN-SAU-TREINO-003` | RF-IA-TREINO-003 |
| RN-IA-TREINO-007 | **Sessão que mudou no meio:** se a sessão foi alterada pelo painel entre o envio do pedido e a resposta, o pedido da conversa não é aplicado e a pessoa é avisada. Nunca são registradas duas séries por um pedido só. | ADR-0065 | RF-IA-TREINO-003 |
| RN-IA-TREINO-008 | **Descanso:** é o do módulo 03 (`RN-SAU-EXECUCAO-005`, `-013`): começa sozinho ao registrar, com o descanso do exercício, ajuste de 15 em 15 segundos, "Pular descanso", som e vibração no fim. O descanso é controlado só pelo painel; o assistente não o altera pela conversa. | `RN-SAU-EXECUCAO-005`; `SAU-P-20` | RF-IA-TREINO-004 |
| RN-IA-TREINO-009 | **Dúvidas de exercício** são respondidas só com os dados da biblioteca (músculos, equipamento, passos). O cartão "Guia do exercício" é montado pelo sistema. Sem dado na biblioteca, o assistente diz que não tem a informação e não inventa. | pedido (2026-12-13); `RN-IA-CONVERSA-009` | RF-IA-TREINO-005 |
| RN-IA-TREINO-010 | **Sem papel clínico no treino:** com relato de dor, tontura ou mal-estar, o assistente mostra o aviso de parar e procurar um profissional, oferece pular o exercício ou concluir o treino e não indica tratamento, alongamento nem exercício substituto (`RN-IA-LIMITES-016`, `-017`). Não recomenda carga, número de séries ou progressão: informa só o histórico da pessoa (`SAU-P-14`). | `RF-IA-LIMITES-014`; `SAU-P-14` | RF-IA-TREINO-005 |
| RN-IA-TREINO-011 | **O que cada caminho faz:** pelo painel: registrar, ajustar valores, descanso, ir para outro exercício, pular exercício, concluir. Pela conversa: registrar série, perguntar o andamento, tirar dúvida, concluir, descartar. Trocar, acrescentar ou reordenar exercício é feito na tela de execução, aberta pelo botão "Abrir treino completo" (decidido em 2026-12-13, IA-P-24). | pedido (2026-12-13); ADR-0065 | RF-IA-TREINO-006 |
| RN-IA-TREINO-012 | **Concluir e descartar** seguem o módulo 03 (`RN-SAU-EXECUCAO-006`, `-008`). Concluir pelo painel com todas as séries feitas não pede confirmação. Concluir com séries por fazer e descartar pedem confirmação simples, por botão. As opções "Atualizar o treino com essas mudanças" e "Usar as cargas de hoje como alvo" ficam na tela de resumo, desmarcadas; o assistente não as marca. | `RN-SAU-EXECUCAO-006`, `-008`; `RN-IA-LIMITES-004` | RF-IA-TREINO-007 |
| RN-IA-TREINO-013 | **Resumo:** o cartão "Treino concluído" é montado pelo sistema com a resposta do serviço: duração, volume, séries e recordes (`RN-SAU-EXECUCAO-007`, `-008`). Sem conexão, o cartão é montado com os dados do aparelho e traz a marca "Não sincronizado" até o envio. | `RN-SAU-EXECUCAO-010` | RF-IA-TREINO-007 |
| RN-IA-TREINO-014 | **Sem conexão e retomada:** nos apps, a sessão vive no aparelho (`RN-SAU-EXECUCAO-010`, ADR-0038): o painel funciona sem conexão, e a conversa não. Reabrir o app traz a faixa "Treino em andamento". Depois de 6 horas sem atividade, a pessoa escolhe concluir com o que foi registrado ou descartar. No web-app, a sessão vive no serviço e o painel exige conexão. | `RN-SAU-EXECUCAO-010`; ADR-0065 | RF-IA-TREINO-008 |

## Mensagens ao usuário

Textos no [catálogo de textos](../../../../_artefatos/catalogo-de-textos/README.md), chaves `assistant.workout.*`.

| Situação | Mensagem |
|---|---|
| Série registrada pela conversa | "Série {n} registrada" |
| Sessão mudou no meio | "Nada foi registrado: o treino mudou enquanto eu respondia." |
| Dor ou mal-estar | "Pare o exercício. Se a dor continuar ou for forte, procure um profissional de saúde." |
| Troca de exercício | "A troca de exercício é feita na tela do treino." |
| Sem conexão ao concluir | "Não sincronizado" |
