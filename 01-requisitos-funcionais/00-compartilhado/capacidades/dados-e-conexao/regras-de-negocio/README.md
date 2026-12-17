---
id: RN-APP-DADOS
status: proposto
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-16
---

# regras-de-negocio

Decisão técnica: [ADR-0042](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md). Onde e como os dados ficam no aparelho: ADR-0038 (PR 14).

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-APP-DADOS-001 | **Offline first para exibir:** toda tela com dados do usuário ou da família abre com o que está guardado no aparelho e atualiza em segundo plano. A atualização substitui o conteúdo sem tirar a rolagem do lugar. | INI-P-05; ADR-0042 | RF-APP-DADOS-001 |
| RN-APP-DADOS-002 | No `web-app`, os dados ficam só na memória da aba (nada de saúde guardado no navegador); voltar a uma tela na mesma aba usa esses dados, e recarregar busca de novo. | ADR-0038; ADR-0042 | RF-APP-DADOS-001 |
| RN-APP-DADOS-003 | **Puxar para atualizar** existe em toda tela com dados (lista, detalhe, painel), no topo do conteúdo rolável, no Android, no iOS e no `web-app` em telas de toque. Leitores de tela têm a ação "Atualizar". A partir de `expanded`, no `web-app`, a TopBar tem o botão "Atualizar" (decidido em 2026-12-10, APP-P-09). Telas de tarefa em andamento (ex.: treino em andamento) e formulários **não** têm puxar para atualizar. Uma atualização em andamento não começa outra. | revisão r02 (ADR-0042) | RF-APP-DADOS-002 |
| RN-APP-DADOS-004 | **Sem conexão:** a tela mostra o que está guardado com o aviso "Sem conexão, mostrando dados de {hora}"; quando a conexão volta, atualiza sozinha e o aviso some. Com conexão, só o indicador discreto de progresso aparece durante a atualização; não há aviso de dado antigo (decidido em 2026-12-10, APP-P-10). Uma parte da tela sem dado guardado mostra o próprio estado vazio ou de erro, sem derrubar o resto. | INI-P-05; ADR-0042 | RF-APP-DADOS-003 |
| RN-APP-DADOS-005 | **Online first para agir:** ações que mudam dados da família ou de outro membro exigem conexão. Sem conexão ficam indisponíveis, com "Sem conexão. Tente quando estiver online"; nada é enfileirado. | INI-P-05; ADR-0042 | RF-APP-DADOS-004 |
| RN-APP-DADOS-006 | **Exceções enfileiradas:** preferências do próprio membro (dispensar aviso ou primeiros passos, ordem da navegação, atalhos do Início, idioma, tema) e trabalho em andamento que o requisito do módulo já permite offline valem na hora e são enviados quando a conexão volta; entre aparelhos, vale a mudança mais recente. Exceção nova exige requisito no módulo dono e mudança no ADR-0042. | ADR-0042 | RF-APP-DADOS-005 |
| RN-APP-DADOS-007 | **Esqueleto com brilho no primeiro carregamento:** em **toda tela com dados, nas três plataformas**, quando não há nada guardado, ela desenha o esqueleto do próprio conteúdo (componente Skeleton), com o layout real em cada tamanho de tela, no lugar do indicador genérico. O esqueleto só aparece se os dados demoram mais de 300 ms, nunca cobre dados já mostrados (atualizar continua com o ProgressBar no topo), fica parado com "reduzir movimento" e anuncia ao leitor de tela, uma vez, o que está carregando. Se a busca falha, sai e entra o estado de erro. O formato de cada tela está em [Esqueleto por tela](../README.md#esqueleto-por-tela); indicador circular, barra de progresso e texto "Carregando" não valem como primeiro carregamento. | Pedido do responsável (2026-12-13, `BL-APP-DADOS-01`; 2026-12-16, `FB-DAD-01`, `DEC-528`); primeiro round de melhorias (`DEC-520`) | RF-APP-DADOS-001 |
| RN-APP-DADOS-008 | **Criação reflete na origem:** quando uma ação de criar, editar ou excluir é confirmada pelo serviço, o app atualiza na hora os dados guardados das telas que mostram aquele item (lista, detalhe, contagens do Início), com o que acabou de salvar, e marca essas telas para buscar de novo em segundo plano quando voltarem a aparecer. Voltar sem confirmar nada não busca de novo. Se a leitura do serviço ainda não tem o item (projeção atrasada, `minVersion` do CQRS), o item salvo continua visível até a leitura alcançar. | Pedido do responsável (2026-12-14, `BL-APP-DADOS-02`); primeiro round de melhorias (`DEC-520`); ADR-0042 | RF-APP-DADOS-006 |

## Mensagens ao usuário

| Situação | Texto (sugerido) |
|---|---|
| Sem conexão, com dados guardados | "Sem conexão, mostrando dados de {hora}" |
| Puxar sem conexão | "Sem conexão. Os dados são de {hora}" |
| Ação indisponível | "Sem conexão. Tente quando estiver online" |
| Ação acessível e anúncio | "Atualizar" · "Atualizado" |
