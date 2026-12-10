---
id: RN-INI-PASSOS
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-INI-PASSOS-001 | Os primeiros passos são, nesta ordem: **Adicionar membros** (abre Família), **Cadastrar a primeira receita** (abre Alimentação → Receitas, criar receita) e **Falar com o assistente** (abre o Assistente com o foco no campo). "Adicionar membros" só aparece para administradores (quem pode convidar e adicionar membros, módulo 01); os outros dois, para qualquer adulto. [sugestão INI-P-01] | `VIS-JOR-01`; `RF-IDF-FAMILIA-001` | RF-INI-PASSOS-001 |
| RN-INI-PASSOS-002 | Um passo está **feito** quando a família passa a ter: outro membro (adulto convidado ou dependente) para "Adicionar membros"; pelo menos uma receita para "Cadastrar a primeira receita"; pelo menos uma conversa de quem está usando com o assistente para "Falar com o assistente". A condição é lida dos módulos donos a cada abertura do Início; nada é guardado em duplicidade. A área some quando todos os passos estão feitos. [sugestão INI-P-01] | — | RF-INI-PASSOS-001, RF-INI-PASSOS-002 |
| RN-INI-PASSOS-003 | **Dispensar** esconde a área de primeiros passos para o membro que dispensou, em todos os aparelhos dele, de forma permanente. Não afeta os outros membros. [sugestão INI-P-01] | — | RF-INI-PASSOS-003 |

## Mensagens ao usuário

| Situação | Texto (sugerido) |
|---|---|
| Título da área | "Primeiros passos" |
| Passos | "Adicionar membros" · "Cadastrar a primeira receita" · "Falar com o assistente" |
| Ação para esconder | "Dispensar" |
