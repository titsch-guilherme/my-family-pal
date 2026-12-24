---
id: DS-COMP-SETTIMER
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# SetTimer

Relógio da **série por tempo** (`RF-SAU-EXECUCAO-016`, `RN-SAU-EXECUCAO-017`): contagem regressiva (prancha) ou cronômetro (corrida). Fica no mesmo lugar do [RestTimer](../RestTimer/README.md), acima da ActionDock, e nunca aparece junto com ele.

Prévia: [`preview.html`](preview.html). Classes `mfp-set-timer` (`--prep`, `--paused`, `--target`), `__label`, `__time`, `__meta`, `__track`, `__fill` (fração em `--mfp-set-timer-value`), `__actions`, `__action` (`--quiet`).

## Anatomia

```
╭───────────────────────────────────────────╮
│               SÉRIE 1 DE 3                │   bg-surface: a pessoa está em esforço, não em pausa
│                  0:18                     │   Fraunces 72 px, abeto, tabular-nums: lido do chão
│                Alvo: 30 s                 │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │   contagem: fração restante; cronômetro: fração do alvo
│        (❚❚ Pausar)     ✕ Cancelar         │
╰───────────────────────────────────────────╯
  [        Parar e registrar / Concluir série        ]   ActionDock
```

Fundo claro de propósito: o descanso é sálvia escura (`bg-brand`) e o esforço é claro com dígitos em abeto, para a pessoa saber de longe em qual dos dois está.

## Estados

| Estado | Como aparece | Botão principal da ActionDock |
|---|---|---|
| Preparo (`--prep`) | "Prepare-se", 5 a 1, dígitos em tom secundário | "Começar agora" |
| Contagem regressiva | Tempo que falta; a barra diminui | "Parar e registrar" |
| Troca de lado (`--prep`) | "Troque de lado", 5 a 1 | "Começar agora" |
| Cronômetro | Tempo decorrido; a barra cresce até o alvo | "Concluir série" |
| Alvo alcançado (`--target`) | "Alvo de 20:00 alcançado" em `success`; o tempo continua | "Concluir série" |
| Em pausa (`--paused`) | "Série em pausa", dígitos em tom secundário, "Retomar" | o mesmo do estado anterior |
| Movimento reduzido | A barra muda sem animação | — |

O tempo aparece em m:ss e, a partir de 1 h, em h:mm:ss. No preparo, só o número de segundos.

## Acessibilidade

- `role="timer"` com `aria-live="off"`: não anuncia cada segundo. Uma região à parte anuncia início, metade, últimos 10 segundos e fim.
- O fim é avisado por som, vibração e texto, nunca só pela cor.
- Ações com 48 px de altura.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | Composable no lugar do RestTimer; tempo por `SystemClock.elapsedRealtime` a partir da hora de início |
| iOS | `safeAreaInset(edge: .bottom)`; `Text(timerInterval:)`; Live Activity |
| Web | Painel fixo acima da ActionDock; tempo por `Date.now()` a partir da hora de início |
