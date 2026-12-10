---
id: DS-COMP-MUSCLEMAP
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
aprovado_em: 2026-12-10
---

# MuscleMap

Duas silhuetas (frente e costas), desenho **próprio** do My Family Pal em formas simples e arredondadas, com os grupos musculares trabalhados: **principal** em tom forte e **auxiliar** em tom claro. Usado no resumo do treino (`RN-SAU-EXECUCAO-008`) e no detalhe do exercício (`RF-SAU-EXERCICIO-002`). **Rascunho.**

Prévia: [`preview.html`](preview.html). Classes `mfp-muscle-map`, `mm-body`, `mm-part` (`--primary`, `--secondary`), legenda `mfp-muscle-legend`. As formas por grupo ficam em `data` de cada plataforma (mesma geometria do protótipo, `viewBox 0 0 120 256`).

## Grupos

Peito, costas, ombros, bíceps, tríceps, antebraços, abdômen, lombar, glúteos, quadríceps, posteriores de coxa, panturrilhas (lista fechada de `RN-SAU-EXERCICIO-002`; "corpo todo" e "cardio" não pintam regiões).

## Cores

| Parte | Token |
|---|---|
| Silhueta | `bg-subtle` com contorno `border-strong` |
| Grupo não trabalhado | `border-default` |
| Principal | `module-saude-fg` (porcelana) |
| Auxiliar | `module-saude-fg` a 50% sobre `bg-surface` (`color-mix`). **Proposta:** criar o papel `muscle-secondary` em `tokens.json` antes de aprovar |

Sem vermelho, latão ou rosé: o mapa informa, não alerta nem comemora.

## Acessibilidade

- Cada silhueta é `role="img"` com descrição em texto ("Costas: costas em destaque; ombros e lombar em tom claro").
- A legenda em texto é obrigatória, e a lista de exercícios ao lado repete a informação: a cor não é o único sinal.
- O contraste entre principal e auxiliar deve passar de 3:1 nos dois temas (a medir com os tokens finais).

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | `Canvas`/`ImageVector` com caminhos por grupo; cores do tema |
| iOS | `Shape`s em SwiftUI por grupo |
| Web | SVG inline com classes acima |
