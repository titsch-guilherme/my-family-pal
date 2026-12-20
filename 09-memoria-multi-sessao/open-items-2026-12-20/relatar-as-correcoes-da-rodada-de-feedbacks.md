---
status: ativo
atualizado: 2026-12-20
---

# Thread "Relatar as correções da rodada de feedbacks": estado no congelamento de 2026-12-20

## O que esta thread fez

Esta thread mantém o relatório de progresso dos 69 itens da primeira rodada de feedbacks. Houve checkpoints em 18/12, 19/12 e 20/12, publicados no artefato "Progresso dos feedbacks" (https://claude.ai/artifact/6hykZNtseP6oqUA8U6pofE).

No congelamento, o relatório deixou de existir só no Mac. Agora ele está versionado em `08-governanca/backlog/revisoes/2026-12-20-progresso-da-primeira-rodada/`:

- `gerar.py` tem os dados de cada item: situação, onde está, thread dona e próximo passo.
- `modelo.html` é o modelo do relatório.
- `index.html` é o relatório gerado.

Ao rodar, o `gerar.py` também escreve o índice `00-indice-rodada-de-feedbacks.md` nesta pasta e confere quais arquivos de thread citam cada item.

Também juntei aqui os arquivos de thread que estavam em outros lugares de `09-memoria-multi-sessao`:

- `threads-2026-12-20/adr-0078-saude-e-alimentacao.md`;
- `threads-2026-12-20/redesenhar-inicio-widgets.md`;
- `thread-feedbacks-02-alimentacao.md`, que agora se chama `atender-os-feedbacks-da-alimentacao.md`.

Escrevi `ajustar-a-tela-de-treinos.md` porque essa thread não registrou o próprio estado.

## Itens fechados cuja thread dona não tem arquivo aqui

| Item | Situação | Onde |
|---|---|---|
| EXR-04 | main | Exercícios do CSV no catálogo, 1.414 no total (r27, DEC-646, PR 356) |
| CAR-03 | main | 842 exercícios revisados e busca por relevância (PRs 243 a 246), mais o CSV (PR 356) |
| CFG-02 | main | Idioma escolhido pelo membro nas três plataformas (PRs 334, 354 e 355) |
| CFG-03 | main | Zona de perigo no perfil nas três plataformas (PRs 334, 354 e 355) |

O CFG-01 ainda não fechou. O que falta dele está no índice: a carga em lb no iPhone fica com a thread da execução, e as unidades da alimentação nos apps ficam com a thread da alimentação. A thread "Atender os feedbacks de configuração" foi encerrada em 2026-12-20.

## Em andamento

Nada.

## Próximos passos

1. Ao retomar a rodada, atualizar `SECOES` no `gerar.py` com os PRs que entrarem.
2. Rodar `python3 -I gerar.py` na pasta do relatório.
3. Atualizar o artefato com o `index.html`.
