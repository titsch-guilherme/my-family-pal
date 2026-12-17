---
id: ADR-0079
status: aprovado
deriva_de: [01-requisitos-funcionais/00-compartilhado, ADR-0025, ADR-0027, RNF-USAB-002, RNF-USAB-003, DEC-528, DEC-571, DEC-572]
afeta: [05-design/design-system/tokens, app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-16
aprovado_em: 2026-12-16   # revisão holística (00-compartilhado)
---

# ADR-0079 — Tema escuro mais claro

## Contexto

- O tema escuro foi considerado escuro demais no uso diário (`FB-PLT-07`), e o responsável decidiu rever a paleta (`DEC-528`).
- Hoje o fundo é `#14140F`, quase preto; os cartões (`#201F18`) e as folhas (`#2F2E25`) ficam a pouca distância dele, e as cores de estado e de módulo usam o passo 900 das rampas, que quase some no fundo.

## Decisão

1. **Subir a base inteira, não só o fundo:** fundo, cartão, folha, bordas e trilhas sobem juntos, para manter a distância entre as camadas. O tom quente da marca (ADR-0027) continua.
2. **Cores de estado, módulo e avatar** passam do passo 900 para o 800, ou do 800 para o 700, para voltarem a aparecer.
3. **O tema claro não muda**, nem os botões principais e as cores de texto principal.
4. **Só os valores mudam:** os nomes dos tokens ficam iguais. Os valores novos entram como passos da rampa neutra em `tokens.json`, e as telas não são editadas.
5. **Vale a opção B**, a mais clara, com fundo `#282820` (escolha do responsável em 2026-12-17, `DEC-571`). A opção A fica registrada como alternativa. Comparação lado a lado: [página da proposta](../../../05-design/design-system/propostas/2026-12-16-tema-escuro/index.html).
6. **O app segue o tema do sistema por padrão.** O membro pode escolher Sistema, Claro ou Escuro na nova tela de configurações do membro, que é do módulo 01 (`DEC-572`, `BL-IDF-TEMA-01`). A paleta não espera por essa tela.

### Valores

| Token (escuro) | Hoje | Opção A (não escolhida) | **Opção B (vale)** |
|---|---|---|---|
| `bg-app` | `#14140F` | `#1E1E18` | `#282820` |
| `bg-surface` | `#201F18` | `#2A2921` | `#34332A` |
| `bg-subtle` | `#2F2E25` | `#37362C` | `#424136` |
| `bg-brand` | `#384129` | `#4A5539` | `#4A5539` |
| `text-secondary` | `#A29E8F` | `#BDB9AA` | `#C7C3B5` |
| `text-disabled` | `#5A5849` | `#7A7869` | `#7A7869` |
| `border-default` | `#444336` | `#4C4B3E` | `#57564A` |
| `border-strong` | `#5A5849` | `#66645A` | `#726F62` |
| `action-secondary-bg` | `#112419` | `#234032` | `#234032` |
| `accent-bg` | `#421C23` | `#5F2A33` | `#5F2A33` |
| `success-bg` | `#272E1D` | `#384129` | `#384129` |
| `warning-bg` | `#2F2613` | `#483B1B` | `#483B1B` |
| `danger-bg` | `#471015` | `#5A1A20` | `#5A1A20` |
| `info-bg` | `#1A283A` | `#263A53` | `#263A53` |
| `module-alimentacao-bg` | `#272E1D` | `#384129` | `#384129` |
| `module-saude-bg` | `#1A283A` | `#263A53` | `#263A53` |
| `module-assistente-bg` | `#112419` | `#234032` | `#234032` |
| `bg-surface-raised` | `#2F2E25` | `#37362C` | `#424136` |
| `border-control` | `#A29E8F` | `#A29E8F` | `#ACA899` |
| `progress-track` | `#2F2E25` | `#444336` | `#504E42` |
| `avatar-1-bg` | `#384129` | `#4A5539` | `#4A5539` |
| `avatar-2-bg` | `#263A53` | `#324C6B` | `#324C6B` |
| `avatar-3-bg` | `#3E2F25` | `#55403A` | `#55403A` |
| `avatar-4-bg` | `#1B3626` | `#274936` | `#274936` |

### Contraste

Calculado com a fórmula do WCAG 2.2 para 29 pares de cada opção; todos passam do mínimo. Os que mais importam:

| Par | Mínimo | Hoje | A | **B** |
|---|---|---|---|---|
| text-primary sobre bg-app | 4,5 | 16,97 | 15,38 | 13,63 |
| text-secondary sobre bg-surface | 4,5 | 6,16 | 7,43 | 7,20 |
| text-secondary sobre bg-surface-raised | 4,5 | 5,09 | 6,19 | 5,83 |
| action-primary-bg sobre bg-surface-raised | 3 | 5,09 | 4,53 | 3,83 |
| border-control sobre bg-surface-raised | 3 | 5,09 | 4,53 | 4,32 |
| success-fg sobre success-bg | 4,5 | 8,77 | 6,70 | 6,70 |
| danger-fg sobre danger-bg | 4,5 | 11,54 | 9,74 | 9,74 |
| progress-fill sobre progress-track | 3 | 6,18 | 4,52 | 3,79 |

## Alternativas

- **Opção A, fundo `#1E1E18`:** era a recomendada, com mais contraste, mas clareia menos.
- **Cinza neutro do Material 3:** perde o tom quente que a marca usa nos dois temas.
- **Só clarear o fundo:** aproxima fundo e cartão, e as camadas somem.
- **Só oferecer o seletor de tema:** deixa o problema para quem usa o escuro.

## Consequências

- Muda a aparência escura de **todas as telas**, então as capturas escuras de todos os módulos precisam ser refeitas. Por isso entra num PR próprio, sem outra mudança visual junto.
- `adaptatividade.md`, a referência visual e os números de contraste dos componentes são atualizados com a opção B.
