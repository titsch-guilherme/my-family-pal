---
id: FL-XXX-CAP                  # conjunto de fluxos: FL-<SIGLA>-<CAP>
status: rascunho
deriva_de: [01-requisitos-funcionais/NN-modulo/capacidades/<capacidade>]
afeta: []
atualizado: AAAA-MM-DD
---

# fluxos

Sequência de passos entre ator e sistema. Descreve comportamento, não telas finais (as telas ficam em `05-design`).

## Regras de escrita

- Um fluxo por seção, com ID `FL-<SIGLA>-<CAP>-NN`.
- Sempre: pré-condições, gatilho, **caminho feliz** numerado, **caminhos alternativos** (`A1`, `A2`...) e **erros** (`E1`, `E2`...), pós-condições.
- Alternativos e erros indicam o passo em que se desviam (ex.: "A1 — no passo 3, ...").
- Quando um diagrama ajudar, use mermaid (`flowchart` ou `sequenceDiagram`).

---

## Modelo

~~~markdown
### FL-<SIGLA>-<CAP>-01 — <nome do fluxo>

- Ator principal: ...
- Requisitos: RF-...
- Pré-condições: ...
- Gatilho: ...

**Caminho feliz**
1. ...
2. ...

**Caminhos alternativos**
- A1 — no passo N, <condição>: ...

**Erros**
- E1 — no passo N, <falha>: <o que o usuário vê e o estado final>.

**Pós-condições**
- ...
~~~
