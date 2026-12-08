---
id: DS-COMP-ACCORDION
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/marca/README, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---
# Accordion

Lista de itens recolhíveis, para **perguntas frequentes** da landing e para o **sumário** compacto da página de texto longo. Usa `<details>`/`<summary>` nativos: funciona sem JavaScript, com teclado e leitor de tela. **Rascunho.**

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
| Web | `<details>`/`<summary>` estilizados; sem dependência de JS |
| Android / iOS | Não previsto (se um dia houver ajuda no app, usar os padrões nativos de lista expansível) |
