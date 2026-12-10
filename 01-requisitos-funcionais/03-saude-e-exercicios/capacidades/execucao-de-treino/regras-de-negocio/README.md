---
id: RN-SAU-EXECUCAO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude]
atualizado: 2026-12-09
---

# regras-de-negocio — execucao-de-treino

Dado de saúde (e de dependente): `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-SAU-EXECUCAO-001 | **Estados da sessão:** **em andamento** → **concluída** (salva) ou **descartada** (nada fica). Cada membro tem no máximo **uma** sessão em andamento; membros diferentes podem ter sessões simultâneas. A duração vai do início até "Concluir treino". | pedido (2026-12-09); (decidido em 2026-12-09, SAU-P-16) | RF-SAU-EXECUCAO-001, -008 |
| RN-SAU-EXECUCAO-002 | **Início:** a partir do próximo dia do plano (`RN-SAU-TREINO-010`), de qualquer treino do membro, ou como **treino livre** (sem treino de origem). Ao iniciar, a sessão guarda uma **cópia** dos exercícios, séries, alvos, descansos e supersets do treino; mudanças no treino depois disso não afetam a sessão. | pedido (2026-12-09) | RF-SAU-EXECUCAO-001 |
| RN-SAU-EXECUCAO-003 | **Série registrada:** as colunas seguem o tipo de registro do exercício (`RN-SAU-EXERCICIO-002`). Valores sugeridos, nesta ordem: o alvo da série no treino; se não houver alvo de carga, a carga da mesma série na última sessão concluída do exercício; senão, em branco. "Registrar série" grava os valores mostrados e marca a série como feita. Série feita pode ser corrigida até salvar a sessão; depois, pela edição da sessão (`RF-SAU-TREINO-007`). | pedido (2026-12-09; referência "Log Set") | RF-SAU-EXECUCAO-002 |
| RN-SAU-EXECUCAO-004 | **Entrada de valores:** teclado numérico e botões de passo (carga: 2,5 kg ou 5 lb para barra e máquina, 1 kg ou 2 lb para halteres; repetições: 1); unidade da configuração do app, armazenamento em SI (PQ-147). "Adicionar série" copia a última série; remover série não feita não pede confirmação e oferece "Desfazer". **Envio pelo teclado:** a tecla de envio do teclado (Enter, "Ir", "Concluído") em qualquer campo da série atual registra a série, como o botão "Registrar série" e o toque no check da linha; as três formas gravam os valores mostrados (regra do [Field](../../../../../05-design/design-system/componentes/3-aprovado/Field/README.md#envio-pelo-teclado); decidido em 2026-12-09, revisão r01 do módulo). | pedido (2026-12-09); `RNF-USAB-010` | RF-SAU-EXECUCAO-002, -003 |
| RN-SAU-EXECUCAO-005 | **Descanso:** começa sozinho ao registrar uma série, com o descanso do exercício (`RN-SAU-TREINO-015`); num superset, só depois do último exercício do grupo, com a **soma** dos descansos dos exercícios do grupo (`RN-SAU-TREINO-013`; decidido em 2026-12-09, revisão r01 do módulo). Ajuste de ±15 s (entre 0 e 10 min), "Pular descanso" encerra. O descanso não bloqueia: o usuário pode registrar a próxima série antes do fim. Nos últimos 3 s, o som de contagem (`RN-SAU-EXECUCAO-013`); ao terminar, vibração conforme o aparelho; com o app em segundo plano, aviso local, se houver permissão de notificação (pedida na primeira sessão guiada, nunca antes); sem permissão, só o aviso dentro do app. **Fora do app** (só nos apps mobile), a sessão e a contagem do descanso aparecem na Live Activity (iOS) e na notificação fixa (Android), com "Pular descanso" e "+15 s" (ADR-0039; decidido em 2026-12-10, revisão r02). No web-app, o aviso é só dentro do app, com a aba aberta. Respeita movimento reduzido e anuncia o fim ao leitor de tela. | pedido (2026-12-09); (decidido em 2026-12-09, SAU-P-20) | RF-SAU-EXECUCAO-004 |
| RN-SAU-EXECUCAO-006 | **Mudanças na hora** (trocar, adicionar, pular, reordenar exercício; adicionar ou remover série) valem **só para a sessão**. Ao salvar, duas opções desmarcadas por padrão: "Atualizar o treino com essas mudanças" e "Usar as cargas de hoje como alvo". Em treino livre, a opção é "Salvar como treino novo". | pedido (2026-12-09) | RF-SAU-EXECUCAO-003, -005, -008 |
| RN-SAU-EXECUCAO-007 | **Volume** = soma de carga × repetições das séries feitas; em par de halteres, carga por halter × 2; peso corporal sem carga extra não soma volume. **Séries** = número de séries feitas. Exibido na unidade configurada (`SAU-P-19`). | pedido (2026-12-09; referência "Volume"); (decidido em 2026-12-09, SAU-P-19) | RF-SAU-EXECUCAO-007 |
| RN-SAU-EXECUCAO-008 | **Resumo:** duração, volume, séries, recordes da sessão (`RN-SAU-EXERCICIO-007`) e **mapa muscular**: grupos primários dos exercícios com ao menos uma série feita em tom forte, secundários em tom claro; exercícios sem grupo muscular não aparecem no mapa. "Concluir treino" com séries por fazer pede confirmação ("Concluir com {feitas} de {total} séries?"). Sessão sem nenhuma série feita não pode ser salva, só descartada. Descartar tem confirmação simples. Salvar faz o plano avançar (`RN-SAU-TREINO-010`). | pedido (2026-12-09; referência "Workout Complete"); (decidido em 2026-12-09, SAU-P-21) | RF-SAU-EXECUCAO-007, -008 |
| RN-SAU-EXECUCAO-009 | **Notas:** uma por exercício e uma geral por sessão, até 500 caracteres cada. A nota do exercício aparece na próxima sessão do mesmo exercício como "Nota da última vez". | pedido (2026-12-09) | RF-SAU-EXECUCAO-006 |
| RN-SAU-EXECUCAO-010 | **Interrupção:** a sessão em andamento é salva no aparelho a cada série e reaberta no mesmo ponto (inclusive o descanso restante). Sem rede, a sessão concluída fica "Não sincronizada" e é enviada quando a rede voltar, sem duplicar (chave de idempotência por sessão). Sem atividade por 6 horas, ao abrir o app a pessoa escolhe "Concluir com o que foi registrado" ou "Descartar"; nada é descartado sem escolha. Nesta fase, a sessão em andamento vive no aparelho em que começou; no web-app, que não guarda dados de saúde no navegador, cada série é enviada ao serviço assim que registrada, e a retomada lê esse rascunho (ADR-0038). Como cada app guarda e avisa em segundo plano: ADR-0038 e ADR-0039. | derivado; `RNF-DISP-007`; (decidido em 2026-12-09, SAU-P-24) | RF-SAU-EXECUCAO-009 |
| RN-SAU-EXECUCAO-011 | **Quem executa:** a sessão é do membro-alvo e guarda quem registrou. O responsável conduz a sessão do dependente no próprio aparelho, com a faixa "Treino de {nome}" sempre visível; o dependente com conta executa e salva as próprias sessões e não exclui sessões salvas (como no progresso, PQ-026); adultos podem registrar sessão de outro adulto (PQ-028). | derivado (contexto familiar, 2026-12-09); `RN-SAU-TREINO-002` | RF-SAU-EXECUCAO-010 |
| RN-SAU-EXECUCAO-012 | As mesmas permissões valem na tela e no assistente; a autoridade final é o serviço (`RN-IDF-MEMBRO-013`). | pedido (item 4.1.2) | todos |
| RN-SAU-EXECUCAO-013 | **Som do fim do descanso:** três pulsos com 1 s de intervalo nos últimos 3 s do descanso (som próprio [`rest-countdown.wav`](../../../../../05-design/design-system/sons/README.md)), tocado num canal de áudio de aviso, **separado do canal de música**: a música da pessoa não para, no máximo abaixa durante o som. Com o app em segundo plano, o mesmo som vem na notificação local (se houver permissão). Segue o volume e o modo silencioso do aparelho; "Pular descanso" e o ajuste do tempo reagendam ou cancelam o som. | (decidido em 2026-12-09, SAU-P-20; revisão r01) | RF-SAU-EXECUCAO-004 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Sessão em andamento ao iniciar outra | "Você tem um treino em andamento." + "Continuar" / "Descartar e começar outro" |
| Fim do descanso (aviso local) | "Descanso acabou: série {n} de {exercício}." |
| Concluir com séries por fazer | "Concluir com {feitas} de {total} séries?" |
| Descartar | "Descartar este treino? Nada do que você registrou será guardado." |
| Sessão esquecida | "Você deixou um treino aberto ontem. Concluir com o que foi registrado ou descartar?" |
| Sem rede ao salvar | "Treino salvo no aparelho. Vamos enviar quando a conexão voltar." |
| Pedido de permissão (antes do pedido do sistema) | "Quer um aviso quando o descanso acabar, mesmo com o app fechado?" |
