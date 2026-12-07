---
id: COMP-TEMPLATE-COMPONENTE-DOCS-DECISOES
status: aprovado
deriva_de: [04-componentes/README]
afeta: [04-componentes]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# decisoes

Decisões locais de implementação, que **não afetam outros componentes** (ex.: biblioteca de formulários, estrutura de módulos internos). Decisões que afetam mais de um componente são ADRs em `03-arquitetura/01-sistema/02-decisoes-adr`.

Formato sugerido, um arquivo por decisão (`NNNN-titulo-em-kebab.md`):

```markdown
---
id: DEC-<componente>-NNNN
status: proposto
deriva_de: []
afeta: [<componente>]
atualizado: AAAA-MM-DD
---
# Título
## Contexto
## Decisão
## Alternativas consideradas
## Consequências
```
