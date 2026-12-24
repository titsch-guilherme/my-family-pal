---
id: CODIGO-PACOTES-WEB-ONBOARDING
status: rascunho
deriva_de: [ADR-0091, 01-requisitos-funcionais/09-onboarding, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app]
atualizado: 2026-12-24
---

# `@mfp/web-onboarding`

Regras da apresentação dos módulos, sem React: o que ainda falta ver neste navegador e o que gravar. O shell usa o pacote para decidir se abre a apresentação, sem baixar o remote; o remote [`onboarding`](../../apps/web-app/modules/onboarding/README.md) usa para desenhar as páginas e gravar.

| Arquivo | Papel |
|---|---|
| `src/tour.ts` | `pendingPages`, `allPages`, `seenAfterLeaving`, `mergeSeen`: funções puras |
| `src/opening.ts` | `nextOpening`: se a apresentação abre nesta abertura do app |
| `src/seen-store.ts` | O registro no `localStorage` (`mfp.onboarding.seen`), com a memória da aba quando o navegador não deixa gravar |
| `src/index.ts` | `TOUR`: páginas, ordem e revisões, lidas do artefato [`apresentacoes`](../../../01-requisitos-funcionais/_artefatos/apresentacoes/README.md) no build |
| `tests/casos-da-decisao.json` | A tabela de casos que o Android e o iPhone também rodam (ADR-0091, item 5) |

## Registro

`{"version":1,"seen":{"nutrition":2,"health":0}}`: a maior revisão vista de cada módulo.

- **0:** o módulo fazia parte da primeira apresentação e a pessoa saiu antes da página dele. Continua pendente, sem a etiqueta "Novo", mesmo que a revisão atual já seja a segunda (DEC-1375).
- **Ausente:** nunca foi oferecido. Aparece com "Novo" se o aparelho já viu outros módulos e a primeira apresentação terminou.
- A revisão nunca diminui, e um módulo que esta versão não conhece fica como está.

Mostrar uma novidade: no artefato, some 1 à `revision` do módulo e acrescente a entrada em `news` com os textos do catálogo. O código não muda.

Testes: `pnpm --filter @mfp/web-onboarding test`.
