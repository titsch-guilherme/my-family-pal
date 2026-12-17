---
id: DS-COMP-STEPPROGRESS
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-16
aprovado_em: 2026-12-10
---

# StepProgress

Barra de progresso **segmentada** da sessão guiada: um segmento por exercício, com o atual em destaque. Cada segmento é um botão que leva ao exercício (`RF-SAU-EXECUCAO-005`). Diferente do [ProgressBar](../ProgressBar/README.md), que mostra uma fração contínua. **Rascunho.**

Prévia: [`preview.html`](preview.html). Classes `mfp-step-progress`, `__step` (`--done`, `--current`, `--skipped`, `--partial`, `--pending`, `--summary`), `__btn`, `__label` em [`../../mfp-components.css`](../../mfp-components.css) (seção "Treinos").

## Anatomia

```
[████][████][████][▬▬▬▬][    ][    ][    ]   segmentos de 4 px (atual 6 px), 4 px de espaço
Exercício 4 de 7 · 1 pulado                   ← rótulo obrigatório (texto, não só cor)
```

Área de toque de 24 px de altura por segmento; abaixo de 7 exercícios por linha, o segmento passa de 44 px de largura no celular.

## Estados

| Estado | Como aparece | Token |
|---|---|---|
| Feito | Preenchido | `success-fg` |
| Atual | Mais alto (6 px) e na cor de ação | `action-primary-bg` |
| Pendente | Trilho | `progress-track` |
| Pulado | Tracejado | `border-strong` |
| Com registro, não concluído (proposto, FB-EXE-17) | Metade preenchida, metade trilho | `success-fg` e `progress-track` |
| Resumo, última página (proposto, DEC-560) | Segmento curto (24 px), contornado; atual fica preenchido | `border-strong` / `action-primary-bg` |
| Foco | Anel `border-focus` em volta do segmento | `border-focus` |

## Acessibilidade

- Lista ordenada (`<ol>`) com um botão por exercício; nome acessível "Exercício 4 de 7: Pullover com halter (atual)", e `aria-current="step"` no atual.
- O rótulo de texto abaixo da barra repete a posição: a cor nunca é o único sinal (feito, atual e pulado também mudam forma ou altura).
- Com mais de 12 exercícios, a barra rola na horizontal e o segmento atual fica visível.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | `Row` de `Box` clicáveis em Compose, com `semantics { stateDescription }` |
| iOS | `HStack` de botões em SwiftUI, `accessibilityValue` com a posição |
| Web | `<ol>` com `<button>`; classes acima |
