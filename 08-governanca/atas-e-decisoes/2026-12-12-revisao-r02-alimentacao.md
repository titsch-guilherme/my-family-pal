---
id: GOV-ATA-2026-12-12-REV-ALI-R02
status: rascunho
deriva_de: [10-revisoes-de-requisitos/02-alimentacao/revisoes/2026-12-12-r02/decisoes.json, 08-governanca/atas-e-decisoes/2026-12-12-revisao-r01-alimentacao.md]
afeta: [01-requisitos-funcionais/02-alimentacao, 03-arquitetura/01-sistema/02-decisoes-adr, 03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md, codigo/contratos/nutrition, 05-design/design-system/componentes, 05-design/telas/1-rascunho/alimentacao, 06-qualidade, 09-memoria-multi-sessao/decisoes-adiadas.md]
atualizado: 2026-12-12
---

# Ata da revisão r02 de `02-alimentacao` (2026-12-12)

O responsável decidiu os 108 itens da [rodada r02](../../10-revisoes-de-requisitos/02-alimentacao/revisoes/2026-12-12-r02/resumo.md): 101 aprovados e 7 rejeitados. O registro foi feito sem `--propagar` (as aprovações estão no `estado.json`; levar o status aos documentos pede o ok do responsável). Os itens rejeitados e os que mudaram por causa deles voltam na rodada r03.

## 1. Decisões rejeitadas e retrabalho

| Item | Decisão | Retrabalho |
|---|---|---|
| `RF-ALI-CARDAPIO-002` | Rejeitado com o texto cortado: "Adicionar caso de uso, se o u" | Nada mudou: falta o resto do pedido. Volta na r03 sem alteração |
| ADR-0024 | Rejeitado: "adiar, remover usecases e requisitos que precisem de LLM" | Continua adiado (`ADI-001`). Saíram do módulo 02: as ferramentas do assistente das seis capacidades (cada `uso-via-assistente` diz que está adiado), o fluxo `FL-ALI-CARDAPIO-03`, o cenário "Mesma regra no assistente" de `RF-ALI-MACRO-006` e os pedidos pontuais da geração (`RF-ALI-CARDAPIO-007` e `RN-ALI-CARDAPIO-008` viram `BL-ALI-CARDAPIO-01`) |
| ADR-0047 | Rejeitado: "adiar impl do requisito de foto da receita, não temos LLM por enquanto" | A foto da receita saiu da primeira implementação: `RF-ALI-RECEITA-007` e `RN-ALI-RECEITA-009` viram `BL-ALI-RECEITA-01`; `photoUploadId` e `photoUrl` saíram dos contratos; as telas de receita ficam sem foto. O texto do ADR-0047 (valores por 100 g ou 100 mL) não fala de foto e não mudou: volta na r03 para decisão |
| Tela `AdicionarAlimento` | Rejeitada: criar o componente de resumo compacto; dizer se "Cadastrar" é alimento ou receita; receitas também na lista, com adição rápida | Novo componente **EnergySummaryCompact** (uma faixa); "Cadastrar" abre "Cadastrar o quê?" com Novo alimento e Nova receita; receitas na mesma lista com o selo "Receita" (FoodItem) e o "+" que as escolhe com 1 porção. Cenários novos em `RF-ALI-DIARIO-003`, `-005` e `-014` |
| Tela `Cardapio` | Rejeitada: na refeição, a unidade "porção" cobre o valor do campo; tirar "Pedidos para esta semana" | Campos de porção sem unidade dentro do campo (o título "Porções" já diz); "Pedidos" saiu do Sheet de gerar |
| Tela `Diario` | Rejeitada: "acima da meta" grande demais; uma palavra e o número com "+" | EnergySummary acima da meta mostra "Acima" e "+150 kcal"; `RN-ALI-DIARIO-003` e cenários ajustados |
| Tela `Receitas` | Rejeitada: no criar, escolher em que refeições a receita entra (café da manhã, almoço/jantar, lanches); "porções" cobre o valor | A **categoria** única virou **refeições em que se aplica** (uma ou mais): `RN-ALI-RECEITA-002`, `-007`, `RN-ALI-CARDAPIO-003`, cenários de `RF-ALI-RECEITA-003`; o campo "Rende (porções)" sem unidade interna |

## 2. Aprovadas com observação

| Item | Observação | O que foi feito |
|---|---|---|
| ALI-P-33 | "manter decisão de mover para o RF do assistente" | Já estava assim (`ADI-013`) |
| ADR-0046 | "fazer um requisito 1-off para gerar um artefato com o catálogo inicial de alimentos na primeira implementação; a gestão posterior será no backoffice" | Novo `RF-ALI-ALIMENTO-017` e `RN-ALI-ALIMENTO-019` (carga única a partir do USDA e do Open Food Facts); decisão 1 do ADR-0046 atualizada |
| ADR-0049 | Aprovado sem observação | O ADR estava com status `rejeitado` desde a r01 (offline só leitura); a aprovação foi lida como confirmação da rejeição |

## 3. Pedido fora da rodada

- Acompanhamento de suplementação (creatina, fibra solúvel, ômega 3, vitamina D, multivitamínico): `BL-ALI-DIARIO-01`, fora do escopo atual.

## 4. Pontos de atenção

- Os componentes EnergySummary e FoodItem foram aprovados na r02 e mudaram por causa das telas rejeitadas: voltam na r03 junto com o EnergySummaryCompact.
- Ficou pendente o resto do pedido em `RF-ALI-CARDAPIO-002`.

## 5. Rodada r03 (decidida em 2026-12-13)

O responsável respondeu no thread do projeto: "adr-47 remover foto da receita, adr-0024 adiar, remover qualquer dependencia de LLM, fora isso todos os pontos estao aprovados". O `decisoes.json` da r03 foi montado a partir do `itens.json` da rodada com essas decisões: 32 aprovados, ADR-0024 e ADR-0047 rejeitados. As rodadas r01 a r03 foram propagadas com a confirmação registrada no `estado.json`: módulo, capacidades, 71 RFs, artefatos, telas, componentes e fluxos aprovados.

- ADR-0047: a decisão 7 (foto da receita) saiu; volta na r04.
- ADR-0024: segue adiado (`ADI-001`); a coluna de plataformas da matriz deixou de citar `agente` nos RFs do módulo 02.
- ADR-0049: a propagação o marcou como aprovado por engano (a r02 o aprovou como confirmação da rejeição); voltou para `rejeitado`.

- ADR-0047 aprovado em 2026-12-13 na r04 ("Aprovado o ADR 47"); com ele, os 71 RFs do módulo ficaram prontos para desenvolvimento.

- Rodada r05 (2026-12-13, "aprovado"): módulo reconfirmado depois da mudança no texto de abertura do README; ADR-0024 segue adiado.
