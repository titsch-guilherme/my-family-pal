---
status: ativo
atualizado: 2026-12-25
---

# Alimentação (módulo 02): estado em 2026-12-25, 04:15 UTC

## PRs abertos

| PR | O que é | Estado | O que falta |
|---|---|---|---|
| [698](https://github.com/titsch-guilherme/my-family-pal/pull/698) | Ligar em dev a carga dos produtos de marca | Em revisão, CI verde | Fim da revisão e merge |
| [699](https://github.com/titsch-guilherme/my-family-pal/pull/699) | Ingrediente flexível nas receitas, no web | Em revisão | Fim da revisão. A jornada web 02 espera o nome do alimento no título, e a tela agora diz "Ingrediente" |
| [672](https://github.com/titsch-guilherme/my-family-pal/pull/672) | Android: esperar a versão gravada em Alimentos, Receitas, Cardápio e Início | A autora diz que jornadas e portão passaram em `04479e80e`; o log da revisão ainda diz "bloqueado" | Nova passada da revisão e merge |
| [501](https://github.com/titsch-guilherme/my-family-pal/pull/501) | Jornadas da alimentação no Android e no iPhone | Bloqueado; é da thread de E2E, que continua | Suíte do Android, 13 capturas, portão e nova revisão |
| [402](https://github.com/titsch-guilherme/my-family-pal/pull/402) | Visual do iPhone e feedbacks do dia 20 | Aberto, com conflito | Rodada 2 no MacBook Air, `main` e portão |
| [528](https://github.com/titsch-guilherme/my-family-pal/pull/528) | Esqueleto de carregamento no Android | Rascunho | Espera o 501; depois, `main` e jornadas 00 e 02 |
| [601](https://github.com/titsch-guilherme/my-family-pal/pull/601) | Lista de compras no Android | Rascunho | `main` e duas jornadas Maestro no emulador |

## Pronto ou começado, sem PR

| Trabalho | Onde está | Próximo passo |
|---|---|---|
| Jornada web 17 (receitas do app) e lista que lê todas as páginas | branch `claude/project-thread-2eoqjc` | Rodar a 17 e a suíte E2E do 02 em dev, portão e PR. Até lá, família com mais de 50 receitas não vê as últimas |
| Cardápio com ingrediente flexível no web | `/mnt/project-files/ingrediente-flexivel/web-cardapio.patch` | Depois do 699; a jornada 18 ainda não passa |
| Android: visual de seis telas, alimentos do dia a dia e receitas do app | `/mnt/project-files/itens-da-alimentacao-android/android.bundle` | Três PRs, depois do 672. O visual encerra a DEC-1720 |
| Jornada web 17 dos produtos de marca | `/mnt/project-files/produtos-de-marca/` | Depois do 698 em dev. Renumerar: há outra jornada 17 |

Os fluxos corrigidos das jornadas 02/01 e 02/02 do Android estão sem commit em worktrees do MacBook Air (`jornadas-620` e, provavelmente, `exciting-poincare-3c6e90`). Não apague essas pastas antes de levá-los ao 501.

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
