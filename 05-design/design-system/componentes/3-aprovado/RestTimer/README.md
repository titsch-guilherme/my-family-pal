---
id: DS-COMP-RESTTIMER
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2027-01-01
aprovado_em: 2026-12-10
---

# RestTimer

Painel de **descanso** entre séries (`RF-SAU-EXECUCAO-004`, `RN-SAU-EXECUCAO-005`): começa sozinho ao registrar a série, conta para baixo, aceita ±15 s e some com "Pular descanso" (botão da ActionDock). Ancorado acima da ActionDock, sem bloquear a tabela de séries. **Rascunho.**

Prévia: [`preview.html`](preview.html). Classes `mfp-rest-timer` (`--done`, `--paused`), `__adjust`, `__center`, `__label`, `__time`, `__next`, `__track`, `__actions`, `__action`, `__fill` (fração restante em `--mfp-rest-value`).

## Anatomia

```
╭───────────────────────────────────────────╮
│ (−15 s)        DESCANSO         (+15 s)   │   bg-brand (sálvia escura): calma, não urgência
│                 00:58                     │   Fraunces 48 px, tabular-nums
│        Depois: série 2 · 14 kg × 12       │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │   trilho com a fração restante
╰───────────────────────────────────────────╯
```

Cor escolhida de propósito: o descanso é uma pausa, então usa `bg-brand`/`text-on-brand` (sálvia), nunca o rosé (acento) nem o latão (atenção). Ao terminar, passa a `success-bg`/`success-fg` por alguns segundos.

## Forma baixa (celular deitado, `DEC-2413`)

```
╭──────────────────────────────────────────────────────────────╮
│ (−15 s) (+15 s) (Pausar)          DESCANSO  00:58            │   uma linha, sem trilho nem próxima série
╰──────────────────────────────────────────────────────────────╯
```

- Quando: janela com 600 dp ou mais de largura e menos de 480 dp de altura, com o teclado fechado (`RN-SAU-EXECUCAO-019`). Em pé, no tablet e com o teclado aberto, nada muda.
- −15 s, +15 s e "Pausar" ficam à esquerda, sempre no mesmo lugar; o tempo, à direita deles. Tocar num botão não move os outros nem muda a altura da faixa.
- "Usar {tempo} sempre" vai para o começo da ActionDock, ao lado de trocar e "Pular descanso".
- Com a fonte grande, o tempo nunca corta. Se o rótulo "Descanso" não couber inteiro, ele some, sem reticências ((decidido em 2027-01-01, SAU-P-57), DIV-2731); o leitor de tela continua dizendo "Descanso".

Na tela: [ExecucaoTreino](../../../../telas/3-aprovado/saude-e-exercicios/ExecucaoTreino/README.md), estado `deitado`.

## Estados

| Estado | Como aparece |
|---|---|
| Contando | Tempo restante e próxima série |
| Ajustado | ±15 s, entre 0 e 10 min; botões com 48 px de altura |
| Acabou | `--done` (sálvia clara), vibração e som do aparelho; aviso local se o app estiver em segundo plano (`SAU-P-20`) |
| Em pausa (proposto, FB-EXE-02) | "Descanso em pausa", tempo parado e mais claro, "Retomar" no lugar de "Pausar"; sem som nem aviso |
| Depois de ajustar (proposto, FB-EXE-15) | Ação "Usar {tempo} sempre" ao lado de "Pausar"; não aparece em superset |
| Superset | Só aparece depois do último exercício do grupo |
| Movimento reduzido | Contagem sem animação do trilho |

## Acessibilidade

- `role="timer"` com `aria-live="off"` durante a contagem (não anunciar cada segundo); no fim, uma região `aria-live="assertive"` anuncia "Descanso acabou. Série 2 de Pullover com halter".
- Botões com nome completo ("Mais 15 segundos").
- Contraste do texto sobre `bg-brand`: o mesmo do cartão da marca (`text-on-brand`).

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | Composable ancorado no `Scaffold`; contagem com `SystemClock.elapsedRealtime`; aviso por notificação local agendada |
| iOS | `safeAreaInset(edge: .bottom)`; `Text(timerInterval:)`; notificação local (`UNUserNotificationCenter`) e Live Activity como evolução |
| Web | Painel fixo acima da ActionDock; contagem por `Date.now()` (não por `setInterval` acumulado) |
