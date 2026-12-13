---
id: DS-COMP-ACCORDION
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/marca/README, 05-design/telas/landing-page.md, 01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app]
afeta: [landing-page, app-android, app-ios, web-app]
atualizado: 2026-12-13
aprovado_em: 2026-12-09
---
# Accordion

Lista de itens recolhíveis, para **perguntas frequentes** da landing e do app (tela Sobre o app, `RF-IDF-SOBRE-006`) e para o **sumário** compacto da página de texto longo. Usa `<details>`/`<summary>` nativos: funciona sem JavaScript, com teclado e leitor de tela. **Rascunho.**

Prévia: [`preview.html`](preview.html). Classes `mfp-accordion`, `__item` (o `<details>`), `__summary`, `__icon`, `__panel`.

## Anatomia

```
───────────────────────────────────────────
 Pergunta em DM Sans 700 17 px          (v)   ← summary, mínimo 60 px
 Resposta em 16/1,6, até 68 caracteres        ← panel (aberto)
───────────────────────────────────────────
```

Divisórias `border-default` em cima e entre os itens; ícone de seta num disco `bg-subtle`, que gira 180° quando abre.

## Estados

| Estado | Como aparece |
|---|---|
| Fechado / aberto | Seta para baixo / para cima; atributo `open` |
| Hover | Camada `state-hover` na linha da pergunta |
| Foco | Anel `border-focus` na linha da pergunta |
| Movimento reduzido | Seta troca sem animação |

## Tokens usados

`border-default`, `bg-subtle`, `text-primary`, `text-secondary`, `state-hover`, `border-focus`, `type-title-*`, `duration-base`, `easing-standard`, `radius-sm`, `radius-full`.

## Acessibilidade

- O `<summary>` é o botão: Enter/Espaço abrem e fecham, e o leitor anuncia "recolhido/expandido".
- Itens independentes (vários podem ficar abertos). Para uma âncora direta (`#pergunta`), abrir o item correspondente.
- A pergunta é o nome acessível; não coloque links dentro do `<summary>`.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Web (landing e web-app) | `<details>`/`<summary>` estilizados; sem dependência de JS |
| Android | Item expansível em Compose (`AnimatedVisibility` sob uma linha clicável com `Role.Button` e estado expandido/recolhido para o TalkBack), com as mesmas medidas, divisórias e seta |
| iOS | `DisclosureGroup` do SwiftUI com estilo próprio (pergunta em DM Sans 700 17, seta no disco `bg-subtle`); o VoiceOver anuncia recolhido/expandido |
