---
id: CAP-IA-PLANOS
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 01-requisitos-funcionais/03-saude-e-exercicios/README.md, 10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-09-r01/decisoes.json]
afeta: [api-agente, app-android, app-ios, web-app, servico-saude]
atualizado: 2026-12-09
---

# planos-de-treino

## Resumo

O assistente **sugere e monta planos de treino** quando a pessoa pede ("monta um treino de 3 dias para mim"), usando os treinos, o histórico e a biblioteca de exercícios do membro. É requisito **próprio do assistente**, com cronograma desacoplado da interface: o módulo `03-saude-e-exercicios` só define o que um plano é e como ele é salvo (decidido em 2026-12-09, `SAU-P-14`, revisão r01 do módulo 03).

O assistente **propõe**; a pessoa revisa e decide. Nada é salvo sem confirmação, e a sugestão nunca é apresentada como orientação de profissional de saúde.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IA-PLANOS-001 | Sugerir e montar um plano de treino | pedido (2026-12-09, revisão r01 do módulo 03, `SAU-P-14`) [sugestão IA-P-13] | rascunho |

Documentos: [histórias](historias-de-usuario/README.md) · [regras](regras-de-negocio/README.md) · [fluxos](fluxos/README.md) · [uso via assistente](uso-via-assistente/README.md).

## Relações

- O que é um plano, os dois modelos (semanal e por estrutura) e as permissões: `01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos` (`RN-SAU-TREINO-002`, `-005`, `-010`).
- Exercícios sugeridos vêm da biblioteca: `01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios` e o catálogo base em `01-requisitos-funcionais/_artefatos/catalogo-de-exercicios`.
- Confirmação e limites: [`confirmacoes-e-limites`](../confirmacoes-e-limites/README.md).
- Dados de saúde: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
