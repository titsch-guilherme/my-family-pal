---
id: RN-INI-PASSOS
status: proposto
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-22
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-INI-PASSOS-001 | Os primeiros passos são, nesta ordem: **Adicionar membros** (abre Família), **Cadastrar a primeira receita** (abre Alimentação → Receitas, criar receita), **Cadastrar o primeiro treino** (abre Saúde → Treinos, criar treino) e **Falar com o assistente** (abre o Assistente com o foco no campo). "Adicionar membros" só aparece para administradores (quem pode convidar e adicionar membros, módulo 01); os outros três, para qualquer adulto. O passo de treino entrou na revisão r01. (decidido em 2026-12-10, INI-P-01) | `VIS-JOR-01`; `RF-IDF-FAMILIA-001` | RF-INI-PASSOS-001 |
| RN-INI-PASSOS-002 | Um passo está **feito** quando a família passa a ter: outro membro (adulto convidado ou dependente) para "Adicionar membros"; pelo menos uma receita para "Cadastrar a primeira receita"; pelo menos um treino de quem está usando para "Cadastrar o primeiro treino"; pelo menos uma conversa de quem está usando com o assistente para "Falar com o assistente". A condição é lida dos módulos donos a cada abertura do Início; nada é guardado em duplicidade. A área some quando todos os passos estão feitos. (decidido em 2026-12-10, INI-P-01) | — | RF-INI-PASSOS-001, RF-INI-PASSOS-002 |
| RN-INI-PASSOS-003 | **Dispensar** esconde a área de primeiros passos para o membro que dispensou, em todos os aparelhos dele, de forma permanente. Não afeta os outros membros. (decidido em 2026-12-10, INI-P-01) | — | RF-INI-PASSOS-003 |
| RN-INI-PASSOS-004 | **Guia por módulo:** o Início mostra o componente `SetupGuide` com uma aba por módulo, nesta ordem: **Família** ("Adicionar membros", só para administradores, e "Falar com o assistente"), **Alimentação** ("Meta de cada adulto", "Receitas por refeição", "Gerar o primeiro cardápio", "Registrar a primeira refeição no diário") e **Saúde** ("Cadastrar o primeiro treino", "Montar o plano de treino", "Criar um objetivo", "Registrar o primeiro progresso"). Cada passo tem a contagem e uma ação que abre a tela que o resolve. Os passos de Alimentação usam as mesmas contagens do guia do cardápio (`RN-ALI-CARDAPIO-014`). Abre na primeira aba com passos por fazer. Uma aba some quando todos os passos dela estão feitos; o guia some quando não sobra aba. Substitui a lista de `RN-INI-PASSOS-001`. (decidido em 2026-12-20, INI-P-16) | feedback INI-01; `BL-INI-GUIA-01`; PR 394 | RF-INI-PASSOS-004 |
| RN-INI-PASSOS-005 | **Passo feito** no guia por módulo: "Adicionar membros" com outro membro na família; "Falar com o assistente" como em `RN-INI-PASSOS-002`; "Meta de cada adulto" como no guia do cardápio; "Receitas por refeição" quando os três passos de receita daquele guia estão feitos, com a contagem somada, cada passo até o mínimo dele (café da manhã 2, almoço e jantar 3, lanche 2: "4 de 7 receitas") (decidido em 2026-12-23, INI-P-26); "Gerar o primeiro cardápio" com algum cardápio na família, atual ou removido, mesmo que o guia do cardápio tenha sido dispensado; "Registrar a primeira refeição no diário" com um registro de quem está usando; "Cadastrar o primeiro treino" com um treino de quem está usando; "Montar o plano de treino" com um plano de quem está usando; "Criar um objetivo" com um objetivo de quem está usando; "Registrar o primeiro progresso" com um registro de progresso ou medida de quem está usando. Dispensar segue `RN-INI-PASSOS-003` e esconde o guia inteiro. | feedback INI-01 | RF-INI-PASSOS-004 |

## Mensagens ao usuário

| Situação | Texto (sugerido) |
|---|---|
| Título da área | "Primeiros passos" |
| Passos | "Adicionar membros" · "Cadastrar a primeira receita" · "Cadastrar o primeiro treino" · "Falar com o assistente" |
| Ação para esconder | "Dispensar" |
| Guia por módulo | Abas "Família" · "Alimentação" · "Saúde"; passos "Meta de cada adulto" · "Receitas por refeição" · "Gerar o primeiro cardápio" · "Registrar a primeira refeição no diário" · "Cadastrar o primeiro treino" · "Montar o plano de treino" · "Criar um objetivo" · "Registrar o primeiro progresso"; ações "Adicionar" · "Calcular" · "Gerar" · "Registrar" · "Criar" · "Montar" |
