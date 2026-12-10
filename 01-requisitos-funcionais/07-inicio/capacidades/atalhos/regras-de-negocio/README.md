---
id: RN-INI-ATALHO
status: proposto
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/atalhos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-INI-ATALHO-001 | O Início mostra **até quatro atalhos**, na ordem escolhida pelo membro, abaixo do próximo treino. Um atalho aponta para um destino (ex.: Calendário) ou para uma seção de um destino (ex.: Receitas, Medidas) e abre-o como a navegação faria (`RN-APP-NAV-004`, `RN-APP-NAV-008`). Sem atalhos, a área não aparece. (decidido em 2026-12-10, INI-P-09) | revisão r01 (APP-P-05) | RF-INI-ATALHO-001 |
| RN-INI-ATALHO-002 | Os atalhos são escolhidos em **"Personalizar navegação"**, a mesma tela que ordena os destinos (`RN-APP-NAV-013`). A escolha é do membro, vale em todos os aparelhos dele e segue o padrão de preferências do ADR-0042 (vale na hora, sincroniza quando houver conexão). (decidido em 2026-12-10, APP-P-07) | revisão r01 (decidido em 2026-12-10, APP-P-05) | RF-INI-ATALHO-002 |
| RN-INI-ATALHO-003 | **Atalhos padrão:** enquanto o membro não escolher, os atalhos são os destinos que estão em "Mais" (até quatro, na ordem do membro). Com cinco destinos ou menos, não há atalho padrão. "Restaurar padrão" em "Personalizar navegação" volta também os atalhos ao padrão. (decidido em 2026-12-10, INI-P-09) | — | RF-INI-ATALHO-003 |
| RN-INI-ATALHO-004 | Um atalho para um destino ou seção que deixou de existir some do Início sem aviso. | — | RF-INI-ATALHO-001 |

## Mensagens ao usuário

| Situação | Texto (sugerido) |
|---|---|
| Título da área | "Atalhos" |
| Na tela de configuração | "Atalhos no Início" · "Até 4 atalhos" |
