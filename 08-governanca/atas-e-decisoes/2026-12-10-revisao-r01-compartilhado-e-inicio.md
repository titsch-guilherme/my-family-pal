---
id: GOV-ATA-2026-12-10-REV-APP-INI-R01
status: rascunho
deriva_de: [10-revisoes-de-requisitos/00-compartilhado/revisoes/2026-12-10-r01/decisoes.json, 10-revisoes-de-requisitos/07-inicio/revisoes/2026-12-10-r01/decisoes.json, 08-governanca/backlog/perguntas-em-aberto.md]
afeta: [01-requisitos-funcionais/00-compartilhado, 01-requisitos-funcionais/07-inicio, 03-arquitetura/01-sistema/02-decisoes-adr, 06-qualidade/rastreabilidade, 08-governanca/backlog/perguntas-em-aberto.md]
atualizado: 2026-12-10
---

# Ata da revisão r01 de `00-compartilhado` e `07-inicio` (2026-12-10)

O responsável revisou os dois módulos novos nas rodadas [`00-compartilhado` r01](../../10-revisoes-de-requisitos/00-compartilhado/revisoes/2026-12-10-r01/resumo.md) e [`07-inicio` r01](../../10-revisoes-de-requisitos/07-inicio/revisoes/2026-12-10-r01/resumo.md). As decisões foram registradas com `revisao_requisitos.py registrar --propagar`; o retrabalho abaixo volta na rodada r02.

## 1. `00-compartilhado` (navegação principal)

| Item | Decisão | Retrabalho |
|---|---|---|
| `RF-APP-NAV-002` a `-006`, `-008`, `-009`; capacidade `navegacao-principal` | Aprovados | `RF-APP-NAV-009` muda só na regra `RN-APP-NAV-011` (primeira seção aberta) |
| APP-P-01 a 04, APP-P-06 (PQ-251 a 254, 256) | Aprovadas: vale a sugestão | Marcas `[sugestão]` trocadas por "decidido" |
| APP-P-05 (PQ-255) | Rejeitada com resposta: "ter uma configuração de ordenação na barra de navegação com item '... more'; linkar com customização de atalhos na tela de início" | Novo `RF-APP-NAV-010` e `RN-APP-NAV-013` (ordem configurável e "Mais"), `RN-APP-NAV-001` e `-002` ajustadas, `FL-APP-NAV-04`; atalhos no `07-inicio` (`RF-INI-ATALHO-*`); perguntas novas APP-P-07 e 08 (PQ-263, 264) |
| `MOD-APP`, `RF-APP-NAV-001` | Rejeitados: "revisitar com a resposta de APP-P-05" | Ordem padrão + configurável; módulo novo entra no fim e, na barra, em "Mais" |
| `RF-APP-NAV-007` | Rejeitado: incluir cenários de voltar (navegador e Android) entre seções; a navegação principal só responde na primeira seção aberta | Cenários de voltar entre seções; `RN-APP-NAV-008` e `-011` |

## 2. `07-inicio`

| Item | Decisão | Retrabalho |
|---|---|---|
| Módulo, capacidades e os 11 RFs | Aprovados | Os RFs alterados pelas respostas abaixo voltam como `proposto`: `RF-INI-PASSOS-001`, `-002`, `RF-INI-RESUMO-002`, `-003`, `-007`, `-008`; capacidade nova `atalhos` |
| INI-P-01 (PQ-257) | Rejeitada com resposta: "adicione cadastrar treino também" | Passo "Cadastrar o primeiro treino" |
| INI-P-02 (PQ-258) | Rejeitada com resposta: estrutura de pilha; dispensar mostra o próximo, e resolver também | Pilha em `RN-INI-RESUMO-002`; INI-P-07 (PQ-265) sobre aviso dispensado |
| INI-P-03 (PQ-259) | Rejeitada com resposta: janelas pelo horário local (até 11h café; até 14h almoço; até 17h lanche da tarde; até 22h jantar; de 22h01 até 4h lanche da noite, termo a definir) | `RN-INI-RESUMO-003`. O texto dizia "até 4PM"; foi lido como 4h da manhã, porque a janela começa às 22h01. INI-P-08 (PQ-266) sobre o nome e a inclusão da refeição no cardápio |
| INI-P-04, INI-P-06 (PQ-260, 262) | Aprovadas | — |
| INI-P-05 (PQ-261) | Aprovada, com pedido de ADR: offline first para exibir informações do usuário e online first para executar ações, talvez para toda a app | [ADR-0042](../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (proposto), app inteiro; `RN-INI-RESUMO-007` |

## 3. Pendências

- Design: o item "Mais" e "Personalizar navegação" mudam os componentes TabBar e NavigationRail (aprovados), que precisam de revisão; o Início do adulto ainda não tem tela.
- ~~ADR-0042: decidir se vira requisito genérico de conectividade em `00-compartilhado`.~~ Resolvido na r02 (seção 4).

## 4. Revisão r02 (2026-12-10)

| Módulo | Item | Decisão | Retrabalho |
|---|---|---|---|
| `00-compartilhado` | Módulo, `navegacao-principal`, RFs, APP-P-07, 08 (PQ-263, 264) | Aprovados | Sugestões das perguntas viram decisão; capacidade `aprovado` |
| `00-compartilhado` | ADR-0042 | Rejeitado com feedback: "Adicionar mecanismo de pull-to-refresh, para o usuário ter uma forma de forçar o update se houver algo stale, fazer o ripple effect em todas as telas já definidas" | Capacidade nova [`dados-e-conexao`](../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/README.md) (`RF-APP-DADOS-001` a `-005`), com a lista das telas já definidas (módulos 01, 03 e 07) que passam a seguir a regra; ADR-0042 ganha o pull-to-refresh. Perguntas novas APP-P-09 (PQ-268) e APP-P-10 (PQ-269) |
| `07-inicio` | Módulo, capacidades e RFs, exceto `RF-INI-RESUMO-001`; INI-P-07, 09 (PQ-265, 267) | Aprovados | — |
| `07-inicio` | `RF-INI-RESUMO-001` | Rejeitado: "Definir regra do que é bom dia, boa tarde e boa noite, baseado no horário local do usuário" | `RN-INI-RESUMO-001`: "Bom dia" 5h00–11h59, "Boa tarde" 12h00–17h59, "Boa noite" 18h00–4h59, pelo relógio do aparelho |
| `07-inicio` | INI-P-08 (PQ-266) | Aprovada: "Lanche da noite" (pt-BR) e "Late-night snack" (en-US) | `RN-INI-RESUMO-003`; quinta refeição opcional no cardápio (`RN-ALI-CARDAPIO-003`, módulo 02) |
| `07-inicio` | ADR-0042 | Rejeitado: seguir a definição do ADR no `00-compartilhado` | Mesmo retrabalho acima |

Pendência nova: os protótipos aprovados das telas listadas em `dados-e-conexao` não mostram o pull-to-refresh nem o botão "Atualizar"; precisam de revisão de design.

Depois da r03 (2026-12-10), o responsável aprovou as duas perguntas novas: APP-P-09 (PQ-268, botão "Atualizar" no desktop) e APP-P-10 (PQ-269, aviso de dado antigo só sem conexão ou após falha).
