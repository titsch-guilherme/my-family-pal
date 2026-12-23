---
id: ARQ-CQRS-DIAGRAMAS
status: proposto
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, servico-lista-de-espera]
atualizado: 2026-12-21
---

# Diagramas do CQRS

| Arquivo | Páginas | Como abrir |
|---|---|---|
| `cqrs-detalhado.drawio` | 1. Cadeia completa · 2. Eventos entre serviços · 3. Dentro de um serviço · 4. Infra, falhas e observabilidade | [diagrams.net](https://app.diagrams.net) (Arquivo → Abrir) ou extensão draw.io do VS Code |

Regras:
- Os números `[1]` a `[34]` são os da [`narrativa-cqrs.md`](../narrativa-cqrs.md). Ao mudar um elo, atualize os dois.
- XML não comprimido, para o diff ser legível. Ao salvar no diagrams.net, desmarque "Compressed" em Arquivo → Propriedades.
- Ícones da biblioteca `mxgraph.aws4`.
