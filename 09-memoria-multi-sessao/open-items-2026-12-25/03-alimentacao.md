---
status: ativo
atualizado: 2026-12-25
---

# Alimentação (módulo 02): estado em 2026-12-25, 05:00 UTC

## PRs abertos

Entraram na `main` em 2026-12-25 os PRs [672](https://github.com/titsch-guilherme/my-family-pal/pull/672), [698](https://github.com/titsch-guilherme/my-family-pal/pull/698), [699](https://github.com/titsch-guilherme/my-family-pal/pull/699) e [701](https://github.com/titsch-guilherme/my-family-pal/pull/701).

| PR | O que é | Estado | O que falta |
|---|---|---|---|
| [501](https://github.com/titsch-guilherme/my-family-pal/pull/501) | Jornadas da alimentação no Android e no iPhone | Bloqueado; é da thread de E2E, que continua | Suíte do Android, 13 capturas, portão e nova revisão |
| [402](https://github.com/titsch-guilherme/my-family-pal/pull/402) | Visual do iPhone e feedbacks do dia 20 | Aberto, com conflito | Rodada 2 no MacBook Air, `main` e portão |
| [528](https://github.com/titsch-guilherme/my-family-pal/pull/528) | Esqueleto de carregamento no Android | Rascunho | Espera o 501; depois, `main` e jornadas 00 e 02 |
| [601](https://github.com/titsch-guilherme/my-family-pal/pull/601) | Lista de compras no Android | Rascunho | `main` e duas jornadas Maestro no emulador |

## Pronto ou começado, sem PR

| Trabalho | Onde está | Próximo passo |
|---|---|---|
| Jornada web 17 (receitas do app) e lista que lê todas as páginas | branch `claude/project-thread-2eoqjc` | Rodar a 17 e a suíte E2E do 02 em dev, portão e PR. Até lá, família com mais de 50 receitas não vê as últimas |
| Cardápio com ingrediente flexível no web | `/mnt/project-files/ingrediente-flexivel/web-cardapio.patch` | Livre para seguir; a jornada 18 ainda não passa |
| Android: visual de seis telas, alimentos do dia a dia e receitas do app | `/mnt/project-files/itens-da-alimentacao-android/android.bundle` | Três PRs, livres para seguir. O visual encerra a DEC-1720 |
| Jornada web 17 dos produtos de marca | `/mnt/project-files/produtos-de-marca/` | Com o 698 em dev. Renumerar: há outra jornada 17 |

Os fluxos corrigidos das jornadas 02/01 e 02/02 do Android estão sem commit em worktrees do MacBook Air (`jornadas-620` e, provavelmente, `exciting-poincare-3c6e90`). Não apague essas pastas antes de levá-los ao 501.

## Falhas conhecidas e provas em dev

- A jornada web 02 falha contra dev depois do deploy do PR 699: a linha 150 espera o nome do alimento no título, e a tela diz "Ingrediente". O conserto está pronto com a thread das jornadas da alimentação no web.
- Carga dos produtos de marca (PR 698): conferir em dev o log com `finished: true` e 721.930 itens, e o tempo da busca.

## Sem dono ou não começado

| Item | Observação |
|---|---|
| Produtos de marca no Android e no iPhone | DEC-1712 |
| Produtos de marca em prod | Falta a cópia aberta para baixar e o link em "Licenças e atribuições" (rodada do 01) |
| Receitas do app, composto e dia a dia no iPhone | O serviço e o web já estão na `main` |
| Ingrediente flexível no Android, no iPhone e no cartão do assistente | O cartão espera texto aprovado |
| Lista de compras no iPhone | Era da mesma thread do 601 |
| Meta sugerida no Android (RF-ALI-MACRO-010) | Prende a tela da meta abaixo de 95% |
| Aviso de alimento não marcado para a refeição, na troca do cardápio | Achado do backoffice |
| Conferir em dev as 36 receitas do app | RF-ALI-RECEITA-011 C04 |
