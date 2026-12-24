---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-BACKOFFICE
status: em implementação
deriva_de: [04-componentes/servicos-cqrs/servico-backoffice, ADR-0060, ADR-0061, ADR-0069]
afeta: [servico-backoffice]
atualizado: 2026-12-23
---

# servico-backoffice

Funções próprias do backoffice. O que faz e os limites estão na [ficha](../../../../04-componentes/servicos-cqrs/servico-backoffice/README.md).

Há um pacote só, [`command-side`](command-side/README.md), com duas Lambdas. Não existe projeção para um lado query separado: os dois leem o mesmo pool (DEC-1013).
