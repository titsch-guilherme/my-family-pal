# 2026-12-13 — Implementar o módulo 07-inicio

Pedido do Guilherme no chat do projeto:

> Inicie uma nova thread para implementar os reqs de início, já use a branch de saúde como base e garanta que os Test cases estão mapeados para os reqs

Contexto passado pelo coordenador: implementar os RF-INI-* nos três apps (web, Android, iOS) e no serviço que precisar; trabalhar no Mac, numa worktree do clone principal; base a branch do módulo 03 (PR 68) ou a `main` se ele já tiver sido mergeado (foi, em 2026-12-13, então a base é a `main` em `9e5fd61c`); cada RF com a tabela "Casos de teste" e cada caso ligado a um teste na camada declarada, com o G0 passando; E2E caixa preta contra dev, sem mock (ADR-0066/0067), coordenando a matriz `cobertura-e2e.json` com a thread do E2E; a InicioDependente foi adiada do 01 para o 07 (DEC-020); se requisito aprovado contradiz o protótipo, sincronizar o protótipo e levar à reaprovação; revisões publicadas como artefato; etapas curtas; o emulator-5554 é compartilhado; faixa de decisões DEC-310 a DEC-329; revisão e merge pela thread "Revisar código dos PRs abertos".

Restrição temporária do coordenador (2026-12-14 01:27 UTC): Mac em carga alta e o E2E tem prioridade no emulador; só leitura e planejamento, sem Gradle, xcodebuild, simuladores nem suítes até novo aviso.
