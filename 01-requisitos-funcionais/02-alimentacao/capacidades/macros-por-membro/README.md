---
id: CAP-ALI-MACRO
status: aprovado   # aprovado na r03 (2026-12-13)
deriva_de: [01-requisitos-funcionais/02-alimentacao, 01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2026-12-13
---

# macros-por-membro

## Resumo

Meta **diária** de macronutrientes (proteína, carboidrato, gordura, em gramas) de cada membro, que pode ser definida também por **calorias e distribuição em %** e, para adultos, **calculada a partir do objetivo de peso** (referência de funcionalidade: Lifesum; (decidido em 2026-12-12, ALI-P-23) e (decidido em 2026-12-12, ALI-P-24)). É opcional e individual: o [cardápio semanal](../cardapio-semanal/README.md) considera apenas os membros que têm meta. A meta de um dependente é definida e alterada pelo responsável, com autonomia total (`RN-IDF-MEMBRO-005`). **Metas são dados de saúde.**

## Atores

Membro adulto (própria meta e meta de outros adultos, PQ-028), responsável, que é qualquer adulto da família (meta do dependente), dependente com conta vinculada (vê e altera a própria (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08)), assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-ALI-MACRO-001 | Definir a própria meta de macros | pedido (iteração 1) | aprovado |
| RF-ALI-MACRO-002 | Definir a meta de macros de um dependente | pedido (iterações 1 e 3) | aprovado |
| RF-ALI-MACRO-003 | Ver meta de macros | pedido (iteração 1) | aprovado |
| RF-ALI-MACRO-004 | Alterar meta de macros | derivado; (decidido em 2026-12-12, ALI-P-16) | aprovado |
| RF-ALI-MACRO-005 | Remover meta de macros | derivado | aprovado |
| RF-ALI-MACRO-006 | Adulto vê e edita a meta de outro adulto (sem delegação) | (decidido em 2026-12-07, PQ-028 e PQ-144) | aprovado |
| RF-ALI-MACRO-007 | Visibilidade da meta entre membros | (decidido em 2026-12-07, PQ-028 e PQ-144) | aprovado |
| RF-ALI-MACRO-008 | Histórico de alterações da meta | (decidido em 2026-12-12, ALI-P-16) | aprovado |
| RF-ALI-MACRO-009 | Definir a meta por calorias e distribuição em % | referência Lifesum ("Adjust calories", "Adjust macronutrients"); (decidido em 2026-12-12, ALI-P-23) | aprovado |
| RF-ALI-MACRO-010 | Calcular uma meta sugerida a partir do objetivo de peso | referência Lifesum ("My goal", ritmo por semana); (decidido em 2026-12-12, ALI-P-24), (decidido em 2026-12-12, ALI-P-25) | aprovado |
| RF-ALI-MACRO-011 | Restaurar a distribuição padrão | referência Lifesum ("Set to original", "Reset to default"); (decidido em 2026-12-12, ALI-P-23) | aprovado |
| RF-ALI-MACRO-012 | Avisar quando a meta sugerida ficou antiga | derivado; (decidido em 2026-12-12, ALI-P-24) | aprovado |
| RF-ALI-MACRO-013 | Alimentos do dia a dia, descontados da meta no cardápio | feedback ALI-06; (decidido em 2026-12-19, resposta 1A da rodada r18) | proposto |


## Backlog

| ID | Capacidade futura | Motivo |
|---|---|---|
| BL-ALI-MACRO-01 | Somar à meta do dia o gasto calórico extra das atividades físicas registradas no módulo 03 | Decidido em 2026-12-12 (revisão r01 do 02, ALI-P-16): por enquanto a meta é única para todos os dias da semana; o gasto extra por atividade fica no backlog |
## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Matriz de permissões e dependente: `01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio` (`RN-IDF-MEMBRO-005`, `-007`, `-012`).
- Design: o perfil do dependente (`05-design/telas/3-aprovado/identidade-e-familia/Dependente/Dependente.dc.html`) traz o atalho "Metas diárias de macros". A tela de metas de macros não existe nos protótipos atuais (lacuna de design).
- **Dado sensível (saúde; dependentes):** `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
- Objetivo de peso e peso atual: `01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos` (`RN-SAU-OBJETIVO-002`) e `progresso`; a meta calculada não cria um segundo "objetivo" no módulo 02.
- Artefato: `_artefatos/catalogo-de-objetivos-nutricionais` (objetivos, ritmos, níveis de atividade, fórmula, pisos e distribuições padrão).
- Perguntas em aberto: `ALI-P-23` a `ALI-P-25`, `ALI-P-02`, `ALI-P-15`, `ALI-P-16` (decididas: `ALI-P-17`, `ALI-P-19`, PQ-028) no [README do módulo](../../README.md#perguntas-em-aberto).
