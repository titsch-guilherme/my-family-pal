---
id: ARQ-DIAGRAMAS
status: aprovado
deriva_de: [03-arquitetura/01-sistema/01-contexto-e-visao-geral]
afeta: [03-arquitetura]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Diagramas

| Arquivo | Páginas | Como abrir |
|---|---|---|
| `arquitetura-macro.drawio` | 1. Contexto (C4 nível 1) · 2. Containers e AWS por ambiente · 3. Identidade e assistente | [diagrams.net](https://app.diagrams.net) (Arquivo → Abrir) ou extensão draw.io do VS Code |

Regras:
- XML não comprimido (diff legível no git). Ao salvar no diagrams.net, desmarque "Compressed" em Arquivo → Propriedades.
- Ícones AWS da biblioteca `mxgraph.aws4` (habilite "AWS 2025"/"AWS 4" em Mais formas).
- O texto e os diagramas Mermaid de [`../README.md`](../README.md) são a referência; ao mudar um container, atualize os dois.
