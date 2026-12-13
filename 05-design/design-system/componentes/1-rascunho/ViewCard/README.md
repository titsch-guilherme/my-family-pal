---
id: DS-COMP-VIEWCARD
status: rascunho
deriva_de: [05-design/design-system/README, 05-design/conversa-com-assistente/README, 01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao (RF-IA-CONVERSA-016), 03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# ViewCard

Cartão de **visualização** na conversa: a resposta de uma consulta mostrada com a mesma forma que o dado tem nas telas do app, no lugar de uma lista em texto. Pedido do responsável na rodada r01 do módulo 04 ("revisar quais outras funcionalidades integradas podem se beneficiar de um card de visualização específica").

Diferença para os outros cartões da conversa: o [cartão de resultado](../../3-aprovado/ChatBubble/README.md) diz que uma **ação foi feita**; o [ConfirmCard](../../3-aprovado/ConfirmCard/README.md) e o [ProposalCard](../ProposalCard/README.md) pedem uma **decisão**; o ViewCard só **mostra**, e leva à tela com "Abrir".

Regras de origem do conteúdo:

- **Todo número e todo nome vêm do serviço**, pela parte `view_card` do contrato ([ADR-0056](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md)). O modelo escolhe qual consulta fazer; não escreve nada dentro do cartão.
- **Rótulos fixos vêm do catálogo de textos** (`assistant.view.*`).
- **O cartão não tem ação de escrita.** A exceção é "Começar treino", que abre o modo treino e só acontece com o toque.

Prévia: [`preview.html`](preview.html) (gerada por `05-design/_ferramentas/gerar_prototipos_assistente.py`). Classes em [`../../mfp-components.css`](../../mfp-components.css), seção "Assistente: ViewCard".

## Variantes

| Variante | `kind` | Conteúdo | Botões |
|---|---|---|---|
| Resumo do dia | `day_summary` | Anel de calorias com a meta, três macros com barra, refeições do dia (as não registradas aparecem apagadas) | "Abrir diário" |
| Cardápio da semana | `week_menu` | Um dia por linha, com as refeições | "Abrir cardápio" |
| Treino de hoje | `todays_workout` | Número de exercícios e tempo estimado ([StatGroup](../../3-aprovado/StatGroup/README.md)); exercícios numerados | **"Começar treino"** e "Abrir treino" |
| Guia do exercício | `exercise_guide` | Músculos e equipamento ([Badge](../../3-aprovado/Badge/README.md)); passos numerados da biblioteca | "Abrir exercício" |
| Treino concluído | `workout_summary` | Duração, volume, séries e recordes; linha de cada recorde; marca "Não sincronizado" quando foi concluído sem conexão | "Abrir resumo" |
| Evolução | `measure_trend` | Valor mais recente, variação no período e gráfico de linha | "Abrir medidas" |

## Anatomia

```
┌────────────────────────────────────────────┐
│ [ícone] RESUMO DO DIA      [Não sincronizado]│ ← cabeçalho: o que é
│ Hoje                                       │ ← título, vindo do serviço
│ terça, 8 de dezembro                       │ ← subtítulo
│ (L) Lia                                    │ ← alvo, só quando não é o usuário do chat
│ ◔ 1.420 kcal / 2.100 kcal                  │ ← corpo, conforme a variante
│ Carboidratos   Proteína   Gordura          │
│ Café da manhã                    420 kcal  │
│ Abrir diário                               │
└────────────────────────────────────────────┘
```

## Estados

| Estado | Como aparece |
|---|---|
| Padrão | Dados do momento em que a consulta foi feita. O cartão não se atualiza sozinho depois |
| Vazio | Texto curto no lugar do corpo ("Nada registrado hoje.") e o botão "Abrir" |
| De outro membro | Faixa com o avatar e o nome |
| Não sincronizado | Selo de atenção no cabeçalho (só no treino concluído) |

## Tamanhos de tela

Até 88% da largura da conversa em tela compacta; no máximo 520 px a partir da média. Os indicadores ficam em duas colunas em todos os tamanhos.

## Acessibilidade

- `section` rotulada pelo título. Indicadores em lista de definição; linhas em lista (numerada no treino).
- O gráfico é decorativo: o valor mais recente e a variação estão em texto.
- Barras de macro têm o valor e a meta em texto ao lado; cor nunca é o único sinal.

## O que ficou para depois

Receita, alimento, objetivos e recordes pessoais: hoje são respondidos em texto com o botão "Abrir". Restrições, membros da família e ações do dia continuam em texto: são listas curtas, sem forma própria (`IA-P-23`).

## Requisitos

`RF-IA-CONVERSA-016`; `RN-IA-CONVERSA-021`; `RF-IA-TREINO-001`, `-005`, `-007`.
