# 2026-12-13 — Casos de teste e camada nos requisitos

Pedido do Guilherme no chat do projeto:

> Vamos alterar o template dos requisitos, alem das user stories, adicionar os test cases, e em qual camada ele será implementado, unitário, screenshot, mockado ou E2E
> Adicionar a validação nos 2 reports de auditoria
> E revisar todo os requisitos atuais, pode soltar PRs por módulo

Contexto passado pelo coordenador: trabalhar no Mac, numa worktree do clone principal; primeiro um PR com o template e as ferramentas de auditoria, depois um PR por módulo com os casos de teste preenchidos; itens aprovados que mudarem voltam para reaprovação, com revisões standalone publicadas como artefato para aprovar no celular; a matriz de cobertura E2E deve reaproveitar os casos de teste; faixa de decisões DEC-260 a DEC-289; revisão e merge pela thread "Revisar código dos PRs abertos".

Leitura registrada em `DEC-264`: os "2 reports de auditoria" são a auditoria de requisitos (`/auditar-requisito`) e a auditoria de desenvolvimento (`/auditar-desenvolvimento`).
