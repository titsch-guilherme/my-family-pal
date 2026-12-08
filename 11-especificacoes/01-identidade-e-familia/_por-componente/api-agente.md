---
id: ESP-FILA-AGENTE-IDF
status: gerado
afeta: [api-agente]
atualizado: 2026-12-08
---

# Fila de `api-agente` — 01-identidade-e-familia

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Tudo o que `api-agente` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, marque `em implementação` com o seu nome (`especificacao.py status <RF> api-agente "em implementação" --responsavel <quem>`) e siga a spec.

## Pré-requisitos

- Criar o código da `api-agente` (hoje só README): esqueleto hexagonal como o dos serviços, autenticação própria e o registro de ferramentas (ADR-0017, ADR-0024 adiado: o provedor de LLM fica atrás de uma porta).

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-IDF-FAMILIA-002 | Tela Família (gerenciar membros) | [spec](../gestao-de-familia/RF-IDF-FAMILIA-002/api-agente.md) | a fazer | pronta |  |
| 2 | RF-IDF-FAMILIA-003 | Nome da família | [spec](../gestao-de-familia/RF-IDF-FAMILIA-003/api-agente.md) | a fazer | pronta |  |
| 3 | RF-IDF-FAMILIA-004 | Promover membro a administrador | [spec](../gestao-de-familia/RF-IDF-FAMILIA-004/api-agente.md) | a fazer | pronta |  |
| 4 | RF-IDF-FAMILIA-005 | Deixar de ser administrador (rebaixar) | [spec](../gestao-de-familia/RF-IDF-FAMILIA-005/api-agente.md) | a fazer | pronta |  |
| 5 | RF-IDF-FAMILIA-006 | Remover membro adulto | [spec](../gestao-de-familia/RF-IDF-FAMILIA-006/api-agente.md) | a fazer | pronta |  |
| 6 | RF-IDF-FAMILIA-007 | Remover perfil de dependente | [spec](../gestao-de-familia/RF-IDF-FAMILIA-007/api-agente.md) | a fazer | pronta |  |
| 7 | RF-IDF-FAMILIA-008 | Sair da família (item no perfil, ao lado de "Excluir conta", `RF-IDF-AUTH-010`) | [spec](../gestao-de-familia/RF-IDF-FAMILIA-008/api-agente.md) | a fazer | pronta |  |
| 8 | RF-IDF-MEMBRO-001 | Adicionar dependente (com aviso ao marcar "dependente", proposto) | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-001/api-agente.md) | a fazer | pronta |  |
| 9 | RF-IDF-MEMBRO-002 | Perfil do dependente | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-002/api-agente.md) | a fazer | pronta |  |
| 10 | RF-IDF-MEMBRO-003 | Autonomia total do responsável sobre os dados do dependente | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-003/api-agente.md) | a fazer | pronta |  |
| 11 | RF-IDF-MEMBRO-005 | Uso do app pelo dependente com conta vinculada | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-005/api-agente.md) | a fazer | pronta |  |
| 12 | RF-IDF-MEMBRO-006 | Desvincular conta Google do dependente | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-006/api-agente.md) | a fazer | pronta |  |
| 13 | RF-IDF-MEMBRO-007 | Converter perfil de dependente em adulto | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-007/api-agente.md) | a fazer | pronta |  |
| 14 | RF-IDF-MEMBRO-008 | Perfil de membro adulto | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-008/api-agente.md) | a fazer | pronta |  |
| 15 | RF-IDF-MEMBRO-009 | Editar nome de exibição | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-009/api-agente.md) | a fazer | pronta |  |
| 16 | RF-IDF-MEMBRO-010 | Ações conforme papel, em todos os canais | [spec](../cadastro-de-membros/RF-IDF-MEMBRO-010/api-agente.md) | a fazer | pronta |  |
| 17 | RF-IDF-CONVITE-001 | Adicionar membro: nome e "É dependente" (com aviso ao marcar, `RF-IDF-MEMBRO-001`) | [spec](../convites/RF-IDF-CONVITE-001/api-agente.md) | a fazer | pronta |  |
| 18 | RF-IDF-CONVITE-002 | Compartilhar convite pela folha nativa | [spec](../convites/RF-IDF-CONVITE-002/api-agente.md) | a fazer | pronta |  |
| 19 | RF-IDF-CONVITE-003 | Membro pendente após compartilhar | [spec](../convites/RF-IDF-CONVITE-003/api-agente.md) | a fazer | pronta |  |
| 20 | RF-IDF-CONVITE-006 | Compartilhar de novo um convite pendente | [spec](../convites/RF-IDF-CONVITE-006/api-agente.md) | a fazer | pronta |  |
| 21 | RF-IDF-CONVITE-007 | Cancelar convite pendente | [spec](../convites/RF-IDF-CONVITE-007/api-agente.md) | a fazer | pronta |  |
| 22 | RF-IDF-CONVITE-008 | Gerar novo convite após expirar | [spec](../convites/RF-IDF-CONVITE-008/api-agente.md) | a fazer | pronta |  |
| 23 | RF-IDF-CONVITE-014 | Convite de vínculo de conta Google a perfil de dependente | [spec](../convites/RF-IDF-CONVITE-014/api-agente.md) | a fazer | pronta |  |
