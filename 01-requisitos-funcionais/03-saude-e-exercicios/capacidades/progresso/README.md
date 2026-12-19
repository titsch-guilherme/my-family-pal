---
id: CAP-SAU-PROGRESSO
status: aprovado
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design/_arquivo/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude]
atualizado: 2026-12-10
aprovado_em: 2026-12-10   # revisão r03 do módulo 03
---

# progresso

## Resumo

Registro de **progresso** (peso, medidas, desempenho) de um membro **ligado a um objetivo**: valor, data e nota opcional, com histórico e gráfico. É a capacidade de uso mais frequente do módulo, em especial pelo assistente ("Registra que o Pedro pesou 54,2 kg hoje"). **Dado de saúde.**

## Atores

Membro adulto e administrador (o próprio progresso), responsável (progresso do dependente), dependente com conta vinculada (registra o **próprio** progresso (decidido em 2026-12-07, PQ-026)), assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-SAU-PROGRESSO-001 | Registrar progresso em um objetivo | pedido (iteração 1: "inserir progress para um objetivo"), protótipo `Objetivo` | aprovado |
| RF-SAU-PROGRESSO-002 | Ver histórico e gráfico de progresso | protótipo `Objetivo` | aprovado |
| RF-SAU-PROGRESSO-003 | Editar registro | derivado | aprovado |
| RF-SAU-PROGRESSO-004 | Excluir registro | derivado | aprovado |
| RF-SAU-PROGRESSO-005 | Registrar medida sem objetivo | protótipo `Assistente`; (decidido em 2026-12-09, SAU-P-07) | aprovado |
| RF-SAU-PROGRESSO-006 | Registrar progresso de um dependente e do próprio dependente com conta | pedido (iteração 3); (decidido em 2026-12-07, PQ-026) | aprovado |
| RF-SAU-PROGRESSO-007 | Registrar uma avaliação corporal (várias medidas na mesma data; 3 ou 7 dobras, circunferências) | pedido (2026-12-10, revisão r02 do módulo) | aprovado |
| RF-SAU-PROGRESSO-008 | Gordura corporal estimada pelas dobras | pedido (2026-12-10, revisão r02 do módulo) | aprovado |
| RF-SAU-PROGRESSO-009 | Peso e medidas na unidade do usuário | 1ª rodada de feedbacks (CFG-02, unidades no treino); ADR-0082 | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/_arquivo/0-prototipo-inicial/Objetivo.dc.html` (gráfico de barras "8 semanas atrás — hoje", formulário "Registrar progresso": valor e data, "Salvar registro") e `Assistente.dc.html`.
- Depende de: `01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos`.
- Medidas oferecidas: catálogo anexo [`_artefatos/catalogo-de-medidas`](../../../_artefatos/catalogo-de-medidas/README.md) (`ART-MEDIDAS`): peso, gordura corporal, 16 circunferências e 7 dobras cutâneas, com os protocolos de 3 e 7 dobras.
- **Dado sensível (saúde; dependentes):** `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
- Perguntas do módulo: `SAU-P-07` e `SAU-P-08` (decididas em 2026-12-09, revisão r01); `SAU-P-01` e `SAU-P-09` (decididas, PQ-028 e PQ-147) no [README do módulo](../../README.md#perguntas-em-aberto).
