---
id: MEM-LOG-2026-12-07-08
iteracao: 08
status: ativo
data: 2026-12-07
executado_por: agente (Claude Opus 5.5)
pedido: 98-prompt/2026-12-07-004-cor-acoes-primarias.md
atualizado: 2026-12-07
resumo: "Cor das ações primárias: de rosé para abeto"
---

# Iteração 08 — Cor das ações primárias: de rosé para abeto

## Pedido

O responsável achou que o rosé das ações primárias passava sensação de urgência ou de ação sem volta. Pediu uma alternativa (comparação temporária fora do repo), escolheu a **opção B (abeto)** e pediu o PR com tudo o que fosse necessário. Prompt bruto em [`98-prompt/2026-12-07-004-cor-acoes-primarias.md`](../../98-prompt/2026-12-07-004-cor-acoes-primarias.md).

## O que foi feito

| Pasta | Mudança |
|---|---|
| `05-design/design-system/tokens` | `action-primary-*`, `action-secondary-*` e `action-inverse` passam para a rampa `abeto` nos dois temas; novos papéis `accent-bg`/`accent-fg` (rosé); `success-*` passa de abeto para sálvia, para não se confundir com o botão primário. Descrições das rampas `abeto` e `rose` atualizadas. |
| `05-design/design-system` | README (regras 2, 4 e 5, tabela de contraste recalculada, tokens novos, questão em aberto), `adaptatividade.md`, `plataformas.md`, guias e prévias de componentes que citavam o rosé, cópia de `tokens.css` e tabela de contraste em `referencia-visual.html`. |
| `05-design/marca`, `05-design/prototipos/1-auth-e-convite` | Cor das ações e acento rosé. |
| `codigo/apps/app-android` | `MfpColorTokens.kt` (valores claro/escuro) e `MfpColors.kt` (campos `accentBg`/`accentFg`); comentário do `MfpTheme.kt`. |
| `codigo/apps/app-ios` | `Tokens.swift` (valores e `accentBg`/`accentFg`); comentários de `Components.swift` e `AppDependencies.swift`. |
| `03-arquitetura` | ADR-0027: a decisão não muda; texto e nota sobre o novo valor do `tint`. |
| `02-requisitos-nao-funcionais`, `08-governanca/backlog` | Menções à paleta (RNF do Android e PQ-091). |

O CSS dos componentes (`mfp-components.css`), o `MfpTheme.kt` e o pacote web `@mfp/ui` não mudaram: já consomem os papéis.

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Ações primárias em abeto (`abeto.600` claro, `abeto.300` escuro) | Responsável (opção B) | `05-design/design-system/README.md` regra 2 |
| Rosé vira acento afetivo (`accent-*`), nunca em botão | Proposta do agente, aceita com a opção B | idem |
| Sucesso passa para sálvia (`salvia.50/700`; escuro `salvia.900/200`) | Proposta do agente, incluída no PR a pedido de "ajustar tudo" | idem, regra 5 |
| Assistente continua em abeto (mesma rampa da ação) | Proposta do agente | idem, regra 5 |

## Perguntas em aberto

- PQ-091 continua aguardando aprovação formal da paleta, agora com abeto como ação.

## Próximos passos sugeridos

- Rodar as verificações locais de Android e iOS (build e prévias) e anexar capturas ao PR.
- Usar `accent-*` nas telas de receitas favoritas e metas atingidas quando forem desenhadas.

## Observações para a próxima sessão

- O botão primário e o módulo Assistente agora compartilham a rampa abeto; o sucesso usa sálvia, a mesma família do módulo Alimentação (tons diferentes).
- Os arquivos de `05-design/backup-claude-artifacts`, os logs anteriores e as atas não foram alterados (registro histórico).
