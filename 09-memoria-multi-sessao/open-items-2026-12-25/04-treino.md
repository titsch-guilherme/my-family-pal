---
status: ativo
atualizado: 2026-12-25
---

# Treino (módulo 03): estado em 2026-12-25, 04:15 UTC

## PRs abertos

| PR | O que é | Estado | O que falta |
|---|---|---|---|
| [693](https://github.com/titsch-guilherme/my-family-pal/pull/693) | Resumo do treino esperava uma versão que nunca chegava (até 15 segundos) | Aprovado | CI verde; a revisão mergeia. **Prod tem o defeito: falta o deploy** |
| [690](https://github.com/titsch-guilherme/my-family-pal/pull/690) | Web: ficar na tela depois de tirar um treino do plano | Aprovado, CI verde | A revisão mergeia depois do 693 |
| [695](https://github.com/titsch-guilherme/my-family-pal/pull/695) | "Montado por" no plano e o "Salvar" duplo no web | Mudanças pedidas; correção publicada | Depois do 690: `main`, suítes, capturas, portão e segunda revisão |
| [645](https://github.com/titsch-guilherme/my-family-pal/pull/645) | iPhone: exercício pulado e séries feitas na troca | Mudanças pedidas; testes do iPhone passaram | Rodada no Android, portão e nova revisão |
| [545](https://github.com/titsch-guilherme/my-family-pal/pull/545) | Android: treino em andamento nas telas principais | Código lido sem achado que bloqueie; conflito com a `main` | Repetir Maestro e E2E no MacBook Air, `main`, portão e log |
| [680](https://github.com/titsch-guilherme/my-family-pal/pull/680) | Android: salvar depois de trocar repetição por tempo | Rascunho; 9 de 10 jornadas passaram | Rodada completa e portão |
| [688](https://github.com/titsch-guilherme/my-family-pal/pull/688) | Carga em libras no resumo | Rascunho | Android, jornada nos celulares e portão |
| [618](https://github.com/titsch-guilherme/my-family-pal/pull/618) | Som do fim do descanso | Rascunho | Web, iPhone e Android outra vez, capturas e portão. Muda requisitos da CAP-IA-FERRAMENTAS, então a aprovação dela vence de novo |
| [540](https://github.com/titsch-guilherme/my-family-pal/pull/540) | Android: padrões de série | Rascunho | `main`, registro de validação, rodada final e portão |

O "Salvar" duplo causa uma falha intermitente na `ci-web-app` (RF-SAU-TREINO-010 C09). Ela continua na `main` até o 695 entrar.

## Pronto ou começado, sem PR

| Trabalho | Onde está | Próximo passo |
|---|---|---|
| Jornadas web 15 e 16 | branch `claude/jornadas-resumo-e-libras` | Com o 693 em dev: rodar, portão e PR |
| Superset no iPhone (RF-SAU-TREINO-013, TRE-03) | branch `claude/superset-validacao` | Validar no MacBook Air |
| Vídeo do exercício, no Android e no iPhone | branches da thread "Levar os feedbacks de treino aos apps" | Suítes no aparelho e PR |
| Android: biblioteca mais rápida e planos de treino | idem | Medir, testar e abrir os PRs |
| iPhone: filtros, registrar treino feito e planos | idem | Capturas, suítes e PR |
| iPhone: resumo e abrir sem iniciar | branches da thread "Terminar a execução de treino no iPhone" | Telas, jornadas, portão e PRs; inclui as capturas da DEC-654 |

## Sem dono ou não começado

| Item | Observação |
|---|---|
| Relógio dos exercícios por tempo no Android e no iPhone (RF-SAU-EXECUCAO-016) | Junto: DIV-1613, DIV-527 (relógio que para na tela no iPhone) e versão nova dos apps. Com o catálogo antigo, 14 exercícios são recusados |
| "Montado por" no Android e no iPhone | Depois do 695 |
| "Equipe My Family Pal" no progresso dos objetivos | `equipe-no-progresso-web.patch` e `-nativo.patch`, em `/mnt/project-files/`. Antes de a equipe criar objetivo para família real |
| Resumo do treino salvo no Android e no iPhone (RF-SAU-EXECUCAO-017) | O web está na `main` |
| Repetir no iPhone as suítes da DEC-1730 | Capturas do 00 e do 03, Maestro e E2E |
