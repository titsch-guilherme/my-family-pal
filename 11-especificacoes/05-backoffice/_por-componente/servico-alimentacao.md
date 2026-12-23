---
id: ESP-FILA-ALI-BKO
status: gerado
afeta: [servico-alimentacao]
atualizado: 2026-12-23
---

# Fila de `servico-alimentacao` — 05-backoffice

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Tudo o que `servico-alimentacao` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, marque `em implementação` com o seu nome (`especificacao.py status <RF> servico-alimentacao "em implementação" --responsavel <quem>`) e siga a spec.

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-BKO-API-001 | Acessar a API com o login do operador | [spec](../api-de-gestao/RF-BKO-API-001/servico-alimentacao.md) | a fazer | pronta |  |
| 2 | RF-BKO-API-002 | Consultar usuários, famílias e dados dos membros pela API | [spec](../api-de-gestao/RF-BKO-API-002/servico-alimentacao.md) | a fazer | pronta |  |
| 3 | RF-BKO-API-003 | Gerir o cardápio de uma família pela API | [spec](../api-de-gestao/RF-BKO-API-003/servico-alimentacao.md) | a fazer | pronta |  |
| 4 | RF-BKO-API-004 | Gerir as receitas de uma família pela API | [spec](../api-de-gestao/RF-BKO-API-004/servico-alimentacao.md) | a fazer | pronta |  |
| 5 | RF-BKO-API-005 | Gerir alimentos, metas e restrições pela API | [spec](../api-de-gestao/RF-BKO-API-005/servico-alimentacao.md) | a fazer | pronta |  |
| 6 | RF-BKO-API-006 | Executar as ações de família pela API | [spec](../api-de-gestao/RF-BKO-API-006/servico-alimentacao.md) | a fazer | pronta |  |
| 7 | RF-BKO-API-007 | Contrato publicado e versionado | [spec](../api-de-gestao/RF-BKO-API-007/servico-alimentacao.md) | a fazer | pronta |  |
| 8 | RF-BKO-API-008 | Erros, limites e repetição segura | [spec](../api-de-gestao/RF-BKO-API-008/servico-alimentacao.md) | a fazer | pronta |  |
| 9 | RF-BKO-API-009 | Gerir treinos e objetivos de um membro pela API | [spec](../api-de-gestao/RF-BKO-API-009/servico-alimentacao.md) | a fazer | pronta |  |
| 10 | RF-BKO-CATBASE-001 | Consultar o catálogo base | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-001/servico-alimentacao.md) | a fazer | pronta |  |
| 11 | RF-BKO-CATBASE-002 | Enviar um lote e ver a prévia | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-002/servico-alimentacao.md) | a fazer | pronta |  |
| 12 | RF-BKO-CATBASE-003 | Aplicar o lote e acompanhar o processamento | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-003/servico-alimentacao.md) | a fazer | pronta |  |
| 13 | RF-BKO-CATBASE-004 | Desativar, reativar e verificar itens em lote | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-004/servico-alimentacao.md) | a fazer | pronta |  |
| 14 | RF-BKO-CATBASE-005 | Corrigir um item pela tela | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-005/servico-alimentacao.md) | a fazer | pronta |  |
| 15 | RF-BKO-CATBASE-006 | Revisar sugestões de produtos das famílias | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-006/servico-alimentacao.md) | a fazer | pronta |  |
| 16 | RF-BKO-CATBASE-007 | Desfazer um lote aplicado | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-007/servico-alimentacao.md) | a fazer | pronta |  |
| 17 | RF-BKO-CATBASE-008 | Histórico do item e dos lotes | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-008/servico-alimentacao.md) | a fazer | pronta |  |
| 18 | RF-BKO-AUDIT-001 | Registrar leituras e ações de todos os canais | [spec](../trilha-de-auditoria/RF-BKO-AUDIT-001/servico-alimentacao.md) | a fazer | pronta |  |
| 19 | RF-BKO-AUDIT-002 | Consultar a trilha | [spec](../trilha-de-auditoria/RF-BKO-AUDIT-002/servico-alimentacao.md) | a fazer | pronta |  |
| 20 | RF-BKO-AUDIT-003 | Trilha imutável e com retenção definida | [spec](../trilha-de-auditoria/RF-BKO-AUDIT-003/servico-alimentacao.md) | a fazer | pronta |  |
| 21 | RF-BKO-VISAO-001 | Buscar usuário ou família | [spec](../visao-do-usuario-e-da-familia/RF-BKO-VISAO-001/servico-alimentacao.md) | a fazer | pronta |  |
| 22 | RF-BKO-VISAO-002 | Ficha do usuário | [spec](../visao-do-usuario-e-da-familia/RF-BKO-VISAO-002/servico-alimentacao.md) | a fazer | pronta |  |
| 23 | RF-BKO-VISAO-003 | Ficha da família | [spec](../visao-do-usuario-e-da-familia/RF-BKO-VISAO-003/servico-alimentacao.md) | a fazer | bloqueada |  |
| 24 | RF-BKO-VISAO-004 | Dados do membro em cada módulo | [spec](../visao-do-usuario-e-da-familia/RF-BKO-VISAO-004/servico-alimentacao.md) | a fazer | bloqueada |  |
| 25 | RF-BKO-VISAO-005 | Revelar dado sensível com motivo | [spec](../visao-do-usuario-e-da-familia/RF-BKO-VISAO-005/servico-alimentacao.md) | a fazer | bloqueada |  |
| 26 | RF-BKO-VISAO-006 | Linha do tempo da conta e da família | [spec](../visao-do-usuario-e-da-familia/RF-BKO-VISAO-006/servico-alimentacao.md) | a fazer | pronta |  |
