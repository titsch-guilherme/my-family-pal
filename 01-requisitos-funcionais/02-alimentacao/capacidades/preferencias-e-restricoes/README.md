---
id: CAP-ALI-RESTRICAO
status: aprovado   # aprovado na r03 (2026-12-13)
deriva_de: [01-requisitos-funcionais/02-alimentacao, 98-prompt/2026-12-12-001-alimentacao-lifesum.md]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2026-12-13
---

# preferencias-e-restricoes

## Resumo

Cada membro pode ter uma **dieta** (vegetariana, vegana, pescetariana) e **alergias e intolerâncias** permanentes. Os alimentos guardam os alérgenos e as dietas compatíveis. Com isso, o **cardápio único da família** deixa de fora receitas que alguém que come aquela refeição não pode comer, e o diário, o alimento e a receita avisam quando há conflito.

Referência de funcionalidade: "Dietary needs & preferences" do Lifesum. A diferença é o contexto familiar: as restrições valem para o planejamento de todos, não só para um usuário. **Muda a sugestão `ALI-P-06`** (restrições permanentes fora desta fase): (decidido em 2026-12-12, ALI-P-26). A lista de dietas e alérgenos é o artefato `_artefatos/catalogo-de-restricoes-alimentares`.

**Dado de saúde** (alergia e intolerância), e de dependente: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Atores

Membro adulto (as próprias e, pela regra de adultos, as de outro adulto); responsável, que é qualquer adulto da família (as do dependente); dependente com conta vinculada (vê as próprias; altera as próprias, como a meta); assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-ALI-RESTRICAO-001 | Definir a dieta do membro | referência Lifesum ("Food preferences"); (decidido em 2026-12-12, ALI-P-26) | aprovado |
| RF-ALI-RESTRICAO-002 | Definir alergias e intolerâncias do membro | referência Lifesum ("Allergies"); (decidido em 2026-12-12, ALI-P-26) | aprovado |
| RF-ALI-RESTRICAO-003 | Restrições de um dependente | contexto familiar; `RN-IDF-MEMBRO-005` | aprovado |
| RF-ALI-RESTRICAO-004 | Cardápio respeita as restrições de quem come | derivado do cardápio único da família; (decidido em 2026-12-12, ALI-P-26) | aprovado |
| RF-ALI-RESTRICAO-005 | Avisos de restrição no alimento, na receita e no diário | derivado | aprovado |
| RF-ALI-RESTRICAO-006 | Marcar alérgenos e dietas de um alimento da família | derivado | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Artefato: `_artefatos/catalogo-de-restricoes-alimentares` (dietas, alérgenos e o que cada dieta exclui).
- Usado por: [`cardapio-semanal`](../cardapio-semanal/README.md) (pedidos pontuais por geração no backlog, `BL-ALI-CARDAPIO-01`), [`diario-alimentar`](../diario-alimentar/README.md), [`catalogo-de-alimentos`](../catalogo-de-alimentos/README.md), [`catalogo-de-receitas`](../catalogo-de-receitas/README.md).
- Catálogo base: alérgenos vêm da fonte do catálogo base quando ela os informa (`ALI-P-12`, backoffice `gestao-de-catalogo-base`).
