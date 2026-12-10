---
id: RN-APP-DADOS
status: proposto
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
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

## Mensagens ao usuário

| Situação | Texto (sugerido) |
|---|---|
| Sem conexão, com dados guardados | "Sem conexão, mostrando dados de {hora}" |
| Puxar sem conexão | "Sem conexão. Os dados são de {hora}" |
| Ação indisponível | "Sem conexão. Tente quando estiver online" |
| Ação acessível e anúncio | "Atualizar" · "Atualizado" |
