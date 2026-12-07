---
id: DS-COMP-PROGRESSBAR
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/backup-claude-artifacts/design-system/components/MealCard, 05-design/prototipos/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ProgressBar (MacroBar e Spinner)

Três indicadores da mesma família:

- **ProgressBar linear:** quanto de algo foi feito ou atingido. Determinado (objetivo "62% concluído", treinos da semana) ou indeterminado (operação de duração desconhecida, como "Gerando o cardápio da semana…").
- **MacroBar:** composição de nutrientes (proteína, carboidrato, gordura) que somam 100 %. Usada no [MealCard](../MealCard/README.md) e nas metas do membro.
- **Spinner:** espera curta e localizada (dentro de botão, linha de status do assistente).

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../mfp-components.css`](../mfp-components.css).

## Anatomia

```
Rótulo (fora da barra)
[██████████████░░░░░░░░]   trilho progress-track, preenchimento progress-fill, cantos radius-full
62% concluído        faltam 1,1 kg      ← mfp-progress-label (texto obrigatório)

[proteína|carboidrato|gordura]  segmentos com 2 px de separação
● Proteína 28%  ● Carboidrato 42%  ● Gordura 30%   ← legenda sempre visível
```

## Variantes

| Variante | Classe | Uso | Tokens |
|---|---|---|---|
| Determinado | `mfp-progress` + `__fill`, valor em `--mfp-progress-value` | Metas e objetivos (8 px) | `progress-track`, `progress-fill` |
| Destaque | `mfp-progress--lg` (12 px) | Progresso principal da tela (objetivo do membro) | idem |
| Saúde / Assistente | `mfp-progress--saude`, `--assistente` | Progresso dentro do módulo | `module-saude-fg`, `module-assistente-fg` |
| Indeterminado | `mfp-progress--indeterminate` | Duração desconhecida (> 1 s) | idem |
| MacroBar | `mfp-macro-bar` + `__seg--proteina|carboidrato|gordura`, valor em `--mfp-macro-value`; legenda `mfp-macro-legend` | Distribuição de nutrientes | `macro-proteina`, `macro-carboidrato`, `macro-gordura` |
| Spinner | `mfp-spinner` (herda `currentColor`) | Espera curta dentro de outro componente | cor do contexto |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Valor atual | `aria-valuenow` |
| Hover / pressionado / foco | Não se aplicam: não é interativo. Se a barra abre um detalhe, o elemento clicável é o cartão em volta | — |
| Desativado | Não se aplica. Sem dado, mostre "Sem registros ainda" no lugar da barra | — |
| Carregando | Variante indeterminada ou Spinner; com movimento reduzido, a barra fica estática a 50 % de opacidade | `prefers-reduced-motion` |
| Erro | Não há barra "de erro". Falha na operação troca o indicador por [Banner](../Banner/README.md) ou [Snackbar](../Snackbar/README.md) de erro | — |
| Acima de 100 % | Barra cheia e o texto diz o excedente ("102% da meta") | `aria-valuetext` |

## Tokens usados

`progress-track`, `progress-fill`, `module-saude-fg`, `module-assistente-fg`, `macro-proteina`, `macro-carboidrato`, `macro-gordura`, `radius-full`, `duration-slow`, `easing-standard`.

## Acessibilidade

- Preenchimento contra o trilho (UI, mínimo 3:1): padrão 4,79 (claro) / 6,18 (escuro); Saúde 7,40 / 7,97; Assistente 8,43 / 7,36. Contra a superfície: 5,70 / 7,48.
- Segmentos da MacroBar contra o trilho: carboidrato 3,97 e gordura 3,97 (claro); proteína 6,18, carboidrato 5,59 e gordura 5,74 (escuro). A separação de 2 px e a **legenda com nome e porcentagem** garantem que a cor nunca é o único sinal.
- Barra determinada: `role="progressbar"` com `aria-valuemin/max/now` e `aria-valuetext` legível ("62% concluído, faltam 1,1 kg"). Indeterminada: sem `aria-valuenow`. MacroBar: `role="img"` com `aria-label` listando os três valores (a legenda visual fica `aria-hidden`).
- Spinner sempre acompanhado de texto ("Carregando receitas…", "Salvando…").

## Tema escuro e telas grandes

- No escuro o trilho vai para `neutro-800` e o preenchimento clareia (`salvia-300`, rampas 200–300 nos macros); sem brilho nem gradiente.
- Em telas largas a barra acompanha a largura do cartão; não ultrapasse `size-content-max`. Em listas densas do web-admin, use 8 px.
- O texto do valor fica sempre fora da barra (escala com Dynamic Type/fonte do sistema sem ser cortado).

## Mapeamento por plataforma

| Variante | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Determinado | `LinearProgressIndicator(progress = { 0.62f }, color = MfpColors.progressFill, trackColor = MfpColors.progressTrack, strokeCap = StrokeCap.Round, gapSize = 0.dp, drawStopIndicator = {})` | `ProgressView(value: 0.62)` com `ProgressViewStyle` próprio (trilho e preenchimento dos tokens) | `<ProgressBar value={62}>` (React Aria `ProgressBar`; para metas, `Meter`) → `.mfp-progress` |
| Indeterminado | `LinearProgressIndicator(color = ..., trackColor = ...)` | `ProgressView()` em estilo linear próprio | `isIndeterminate` → `.mfp-progress--indeterminate` |
| MacroBar | `Row` com `Box(Modifier.weight(p))` por segmento e `Spacer(2.dp)` | `HStack(spacing: 2)` com `GeometryReader` ou `containerRelativeFrame` | `<MacroBar protein carbs fat>` → `.mfp-macro-bar` |
| Spinner | `CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp)` | `ProgressView().controlSize(.small)` | `<Spinner>` → `.mfp-spinner` |
