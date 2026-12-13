---
id: GOV-ATA-2026-12-12-REV-ALI-R01
status: rascunho
deriva_de: [10-revisoes-de-requisitos/02-alimentacao/revisoes/2026-12-12-r01/decisoes.json, 08-governanca/backlog/perguntas-em-aberto.md]
afeta: [01-requisitos-funcionais/02-alimentacao, 01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar, 01-requisitos-funcionais/_artefatos/catalogo-de-objetivos-nutricionais, 03-arquitetura/01-sistema/02-decisoes-adr, 05-design/telas/1-rascunho/alimentacao, 08-governanca/backlog, 09-memoria-multi-sessao/decisoes-adiadas.md]
atualizado: 2026-12-12
---

# Ata da revisão r01 de `02-alimentacao` (2026-12-12)

O responsável decidiu 34 dos 138 itens da [rodada r01](../../10-revisoes-de-requisitos/02-alimentacao/revisoes/2026-12-12-r01/resumo.md): as perguntas em aberto, o módulo e dois ADRs. Os RFs, telas, componentes, fluxos e artefatos ficaram sem decisão e voltam na rodada r02 com o retrabalho abaixo. O registro foi feito sem `--propagar`.

## 1. Decisões do responsável

| Item | Decisão | Retrabalho |
|---|---|---|
| `MOD-ALI` | Rejeitado: "qualquer membro adulto da família gerencia os dependentes, não é apenas o administrador" | "Responsável" passa a ser qualquer adulto da família no módulo 02: atores, matriz de permissões, regras e cenários de meta, diário e restrições, assistente e protótipos. Responde `PQ-214` e revê `PQ-025`; o alinhamento dos módulos 01 e 03 fica na `DIV-015` |
| ALI-P-02 a 05, 07, 08, 10, 11, 13, 18, 20 a 30, 32, 34, 35 | Aprovadas: vale a sugestão (ALI-P-06 confirmada) | Marcas `[sugestão ALI-P-NN]` trocadas por "decidido em 2026-12-12"; PQ-108 a 117, 121, 270 a 279, 281, 283 e 284 respondidas |
| ALI-P-14 (PQ-118) | Rejeitada com resposta: "por enquanto apenas a visualização desses micronutrientes, sem efeito no cardápio" | Coincide com ALI-P-27; escopo do módulo ajustado |
| ALI-P-15 (PQ-119) | Rejeitada com resposta: ritmo de 0,5% a 1% do peso corporal por semana para perder ou ganhar, a partir do gasto em repouso informado pelo usuário ou calculado (peso, altura, nível de atividade física semanal) | `RN-ALI-MACRO-013` a `-015`, `RF-ALI-MACRO-010` (cenários de ritmo e de gasto informado), artefato `ART-OBJETIVOS-NUTRICIONAIS` (`paces` em % do peso, `paceUnit`, `basalSource`), tela `MetaNutricional.sugerida`. A conta calculada segue Mifflin-St Jeor, que também usa idade e sexo |
| ALI-P-16 (PQ-120) | Rejeitada com resposta: meta única para a semana; gasto calórico extra por atividade física no backlog | `BL-ALI-MACRO-01` na capacidade `macros-por-membro`; o histórico de versões da meta fica como estava |
| ALI-P-31 (PQ-280) | Rejeitada com resposta: o diário aceita os dias futuros com o planejamento do cardápio e já mostra o consumo estimado se o membro seguir o planejado | `RN-ALI-DIARIO-005`, `RF-ALI-DIARIO-002`, `QRY-GetFoodDiary`, componente MealLog (item "Planejado"), tela `Diario.futuro` |
| ALI-P-33 (PQ-282) | Rejeitada: "mover esses requisitos para o módulo do assistente, adiar essa decisão" | `RF-IA-REGISTRO-001` já está em `04-assistente-ia`; decisão adiada (`ADI-013`) |
| ALI-P-36 (PQ-285) | Rejeitada com resposta: "ações são online first, offline first é apenas leitura" | `RN-ALI-DIARIO-019` vira só leitura sem conexão; ADR-0049 `rejeitado`; tela `Diario.semConexao` |
| ADR-0024 | Rejeitado: "adiar para quando o módulo do assistente for desenvolvido" | Continua adiado (`ADI-001`, reafirmado) |
| ADR-0046 | Rejeitado: "incluir Open Food Facts e pôr no backlog uma área de licenças no módulo 01" | Open Food Facts entra como banco separado sob a ODbL, com atribuição; `BL-IDF-LIC-01` no backlog |

## 2. Pontos de atenção

- **Módulos aprovados:** a regra de responsáveis muda `IDF-P-07`/`PQ-025` do módulo 01 (aprovado) e as regras de dependente do módulo 03 (aprovado). Não foram alterados agora: `DIV-015` registra a correção para a próxima rodada de cada um.
- **Área de licenças:** fica no módulo 01, também aprovado, como item de backlog (`BL-IDF-LIC-01`) até entrar numa rodada dele.

## 3. Próximos passos

- Rodada r02 do módulo 02 com os itens alterados e os que ficaram sem decisão.
