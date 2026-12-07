---
id: RNF-SISTEMA-INDICE
status: aprovado
deriva_de: [02-requisitos-nao-funcionais/README]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---
# 01-sistema

RNF compartilhados por todo o sistema. Cada pasta é um atributo de qualidade, no formato de [`_template-atributo`](../_template-atributo/README.md). IDs: `RNF-<ATRIBUTO>-NNN`.

São o **piso** de qualidade: os RNF de [`../02-por-componente/`](../02-por-componente/README.md) só podem igualar ou restringir o que está aqui.

Atributos: compatibilidade, custos, desempenho, disponibilidade-e-resiliencia, escalabilidade, internacionalizacao, manutenibilidade, observabilidade, privacidade-e-conformidade, seguranca, usabilidade-e-acessibilidade. A lista com prefixos está em [`../README.md`](../README.md).

Decisões de arquitetura que realizam estes requisitos ficam em `03-arquitetura/01-sistema/`.
