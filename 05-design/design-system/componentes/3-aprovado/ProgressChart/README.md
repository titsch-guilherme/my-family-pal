---
id: DS-COMP-PROGRESSCHART
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
aprovado_em: 2026-12-10
---

# ProgressChart

Gráfico de linha do **valor de uma medida ao longo do tempo** (peso, cintura, dobra, desempenho), com o **alvo** do objetivo como referência (`RF-SAU-PROGRESSO-002`, `RF-SAU-OBJETIVO-003`). **Em revisão.**

Prévia: [`preview.html`](preview.html). Classes `mfp-progress-chart` e elementos `__head`, `__title`, `__frame`, `__y`, `__plot`, `__grid`, `__line`, `__target`, `__target-label`, `__point` (`--last`), `__hit`, `__crosshair`, `__tooltip`, `__x` e `__table`.

## Anatomia

```
Peso                                   Últimos 2 meses   ← __head: título (o que mostra) e período
86,0 ┤●
     │  ●─●                                              ← __line: 2 px, cor do módulo saúde
     │       ●─●─●                                       ← __point: 8 px com anel de 2 px da superfície
     │              ●─●─◉                                ← __point--last: o valor atual, 12 px
78,0 ┤- - - - - - - - - - - - - - -  Alvo 78,0 kg        ← __target: tracejado neutro, rótulo direto
     13 out   3 nov   24 nov   8 dez                     ← __x: 4 datas
```

## Regras

- **Uma série só**, na cor do módulo saúde (`module-saude-fg`, porcelana). Sem legenda: o título diz qual é a medida, e o alvo tem rótulo direto. Contraste da linha com a superfície ≥ 3:1 nos dois temas (verificado em 2026-12-10).
- **Um eixo só**, com a unidade da preferência da pessoa (métrico ou imperial, PQ-147) no rótulo do alvo, no foco e na tabela. O eixo vertical vai do menor ao maior valor, com o alvo incluído; não começa em zero, porque o que importa é a variação.
- **Período:** por padrão, os últimos 2 meses (ou o que houver); o SegmentedControl acima do gráfico amplia para 6 meses, 1 ano ou tudo (`RN-SAU-PROGRESSO-005`).
- **Foco:** cada ponto tem área de toque de 44 px (`__hit`), alcançável por teclado; o foco mostra a linha vertical (`__crosshair`) e o valor com a data (`__tooltip`). Sem animação de entrada; com movimento reduzido, nada se move.
- **Nada de número em cada ponto.** O valor atual fica no StatGroup da tela, não no gráfico.
- **Sem alvo** (registro sem objetivo, `RF-SAU-PROGRESSO-005`): sem a linha tracejada.
- **Um registro só:** um ponto e o texto "Registre de novo para ver a evolução", sem linha.

## Acessibilidade

- O `__plot` tem nome acessível com o resumo ("Peso: de 85,4 kg em 13 out a 81,4 kg em 8 dez; alvo 78,0 kg").
- Cada ponto é um botão com o rótulo "8 dez: 81,4 kg".
- **Alternativa em tabela** (`__table`): a mesma série em data e valor, aberta pelo botão "Ver como tabela" e sempre presente para leitores de tela. O histórico da tela já lista todos os registros.
- Em cores forçadas, a linha e os pontos usam `CanvasText`, e o alvo usa `GrayText`, sem depender da cor.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | Compose `Canvas` (linha e pontos), com `semantics` por ponto; sem biblioteca de gráfico |
| iOS | Swift Charts (`LineMark`, `PointMark`, `RuleMark` para o alvo) com `accessibilityLabel` por ponto |
| Web | SVG para a linha e a grade, com `vector-effect: non-scaling-stroke`; pontos e áreas de toque em HTML posicionadas por porcentagem |
