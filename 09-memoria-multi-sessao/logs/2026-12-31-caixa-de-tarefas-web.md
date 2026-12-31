---
status: ativo
data: 2026-12-31
resumo: "Tarefas retomadas: caixa de tarefas no web (RF-TAR-MODELO-001 a 003), terceira das cinco PRs do web; o arquivo de eventos de prod guarda 365 dias"
pedido: 98-prompt/2026-12-31-finalizar-tarefas.md
---

# 2026-12-31: caixa de tarefas no web

- O código estava pronto desde 2026-12-25 e foi trazido para a `main` de hoje num commit só. As capturas e o roteiro do 07 daquele trabalho saíram: a `main` já cobre o caso `RF-INI-ATALHO-001` C03 (`DEC-1698`).
- Uma tarefa com hora que não se repete mantém a hora do relógio quando muda de data (achado 6 da revisão do PR 659).
- O achado 4 da revisão do PR 607 (hora perdida com `saveAsTemplate`) não atinge o web: ele guarda o modelo com `SaveTaskTemplate`, que leva a hora local.
- `07-devops/operacao` §3.5 dizia que o arquivo do barramento de `prod` guarda 30 dias. São 365; os 30 valem só para `dev`.
- Faltam no web: estrelas, hábitos com as capturas de todas as telas (`DEC-1257`), e depois calendário, agendas e lembretes.
