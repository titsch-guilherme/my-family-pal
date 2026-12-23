---
id: ESP-INI
status: gerado
deriva_de: [01-requisitos-funcionais/07-inicio, 10-revisoes-de-requisitos/07-inicio]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-22
---

# Specs de implementação — 07-inicio

_Gerado por `11-especificacoes/_ferramentas/especificacao.py gerar 07-inicio`; não edite à mão. Ajustes de mapeamento em [`config.json`](config.json)._

**81 specs** em 27 RFs, **3 prontas** para implementar (7 a atualizar, 74 a fazer).

**Filas por componente:** [`app-android`](_por-componente/app-android.md) · [`app-ios`](_por-componente/app-ios.md) · [`web-app`](_por-componente/web-app.md) · design system: [`00-design-system`](../00-design-system/README.md)

Legenda: `AF` a fazer, `EI` em implementação, `OK` implementada, `AT` a atualizar (base mudou depois de começar), `OB` obsoleta; ⛔ = bloqueada. Colunas: `and` = `app-android`, `ios` = `app-ios`, `web` = `web-app`.

| RF | Título | `and` | `ios` | `web` |
|---|---|---|---|---|
| [RF-INI-ATALHO-001](atalhos/RF-INI-ATALHO-001/README.md) | Atalhos no Início | [AF ⛔](atalhos/RF-INI-ATALHO-001/app-android.md) | [AF ⛔](atalhos/RF-INI-ATALHO-001/app-ios.md) | [AF ⛔](atalhos/RF-INI-ATALHO-001/web-app.md) |
| [RF-INI-ATALHO-002](atalhos/RF-INI-ATALHO-002/README.md) | Escolher os atalhos junto com a navegação | [AF](atalhos/RF-INI-ATALHO-002/app-android.md) | [AF](atalhos/RF-INI-ATALHO-002/app-ios.md) | [AF](atalhos/RF-INI-ATALHO-002/web-app.md) |
| [RF-INI-ATALHO-003](atalhos/RF-INI-ATALHO-003/README.md) | Atalhos padrão | [AF ⛔](atalhos/RF-INI-ATALHO-003/app-android.md) | [AF ⛔](atalhos/RF-INI-ATALHO-003/app-ios.md) | [AF ⛔](atalhos/RF-INI-ATALHO-003/web-app.md) |
| [RF-INI-PAINEL-001](painel-da-familia/RF-INI-PAINEL-001/README.md) | Painel de widgets em três formatos | [AF ⛔](painel-da-familia/RF-INI-PAINEL-001/app-android.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-001/app-ios.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-001/web-app.md) |
| [RF-INI-PAINEL-002](painel-da-familia/RF-INI-PAINEL-002/README.md) | Widget Diário da família | [AF ⛔](painel-da-familia/RF-INI-PAINEL-002/app-android.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-002/app-ios.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-002/web-app.md) |
| [RF-INI-PAINEL-003](painel-da-familia/RF-INI-PAINEL-003/README.md) | Widget Cardápio de hoje | [AF ⛔](painel-da-familia/RF-INI-PAINEL-003/app-android.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-003/app-ios.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-003/web-app.md) |
| [RF-INI-PAINEL-004](painel-da-familia/RF-INI-PAINEL-004/README.md) | Widget Treino de hoje | [AF ⛔](painel-da-familia/RF-INI-PAINEL-004/app-android.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-004/app-ios.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-004/web-app.md) |
| [RF-INI-PAINEL-005](painel-da-familia/RF-INI-PAINEL-005/README.md) | Widget Semana de treinos | [AF ⛔](painel-da-familia/RF-INI-PAINEL-005/app-android.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-005/app-ios.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-005/web-app.md) |
| [RF-INI-PAINEL-006](painel-da-familia/RF-INI-PAINEL-006/README.md) | Widget Objetivos | [AF ⛔](painel-da-familia/RF-INI-PAINEL-006/app-android.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-006/app-ios.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-006/web-app.md) |
| [RF-INI-PAINEL-007](painel-da-familia/RF-INI-PAINEL-007/README.md) | Dia completo de cada membro | [AF ⛔](painel-da-familia/RF-INI-PAINEL-007/app-android.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-007/app-ios.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-007/web-app.md) |
| [RF-INI-PAINEL-008](painel-da-familia/RF-INI-PAINEL-008/README.md) | Sequência de dias completos | [AF ⛔](painel-da-familia/RF-INI-PAINEL-008/app-android.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-008/app-ios.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-008/web-app.md) |
| [RF-INI-PAINEL-009](painel-da-familia/RF-INI-PAINEL-009/README.md) | Estados vazio, em andamento e feito | [AF ⛔](painel-da-familia/RF-INI-PAINEL-009/app-android.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-009/app-ios.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-009/web-app.md) |
| [RF-INI-PAINEL-010](painel-da-familia/RF-INI-PAINEL-010/README.md) | Dados de todos os membros que o usuário pode ver | [AF ⛔](painel-da-familia/RF-INI-PAINEL-010/app-android.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-010/app-ios.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-010/web-app.md) |
| [RF-INI-PAINEL-011](painel-da-familia/RF-INI-PAINEL-011/README.md) | Resumo do dia de quem está usando | [AF ⛔](painel-da-familia/RF-INI-PAINEL-011/app-android.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-011/app-ios.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-011/web-app.md) |
| [RF-INI-PAINEL-012](painel-da-familia/RF-INI-PAINEL-012/README.md) | Widget Cardápio da semana | [AF ⛔](painel-da-familia/RF-INI-PAINEL-012/app-android.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-012/app-ios.md) | [AF ⛔](painel-da-familia/RF-INI-PAINEL-012/web-app.md) |
| [RF-INI-PASSOS-001](primeiros-passos/RF-INI-PASSOS-001/README.md) | Sugerir os primeiros passos | [AF ⛔](primeiros-passos/RF-INI-PASSOS-001/app-android.md) | [AF ⛔](primeiros-passos/RF-INI-PASSOS-001/app-ios.md) | [AT ⛔](primeiros-passos/RF-INI-PASSOS-001/web-app.md) |
| [RF-INI-PASSOS-002](primeiros-passos/RF-INI-PASSOS-002/README.md) | Passo feito some da lista | [AF ⛔](primeiros-passos/RF-INI-PASSOS-002/app-android.md) | [AF ⛔](primeiros-passos/RF-INI-PASSOS-002/app-ios.md) | [AF ⛔](primeiros-passos/RF-INI-PASSOS-002/web-app.md) |
| [RF-INI-PASSOS-003](primeiros-passos/RF-INI-PASSOS-003/README.md) | Dispensar os primeiros passos | [AF ⛔](primeiros-passos/RF-INI-PASSOS-003/app-android.md) | [AF ⛔](primeiros-passos/RF-INI-PASSOS-003/app-ios.md) | [AF ⛔](primeiros-passos/RF-INI-PASSOS-003/web-app.md) |
| [RF-INI-PASSOS-004](primeiros-passos/RF-INI-PASSOS-004/README.md) | Guia por módulo no Início | [AF ⛔](primeiros-passos/RF-INI-PASSOS-004/app-android.md) | [AF ⛔](primeiros-passos/RF-INI-PASSOS-004/app-ios.md) | [AF ⛔](primeiros-passos/RF-INI-PASSOS-004/web-app.md) |
| [RF-INI-RESUMO-001](resumo-do-dia/RF-INI-RESUMO-001/README.md) | Saudação com o nome e a data | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-001/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-001/app-ios.md) | [AT ⛔](resumo-do-dia/RF-INI-RESUMO-001/web-app.md) |
| [RF-INI-RESUMO-002](resumo-do-dia/RF-INI-RESUMO-002/README.md) | Pilha de avisos que pedem ação | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-002/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-002/app-ios.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-002/web-app.md) |
| [RF-INI-RESUMO-003](resumo-do-dia/RF-INI-RESUMO-003/README.md) | Próxima refeição da família | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-003/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-003/app-ios.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-003/web-app.md) |
| [RF-INI-RESUMO-004](resumo-do-dia/RF-INI-RESUMO-004/README.md) | Próximo treino de quem está usando | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-004/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-004/app-ios.md) | [AT ⛔](resumo-do-dia/RF-INI-RESUMO-004/web-app.md) |
| [RF-INI-RESUMO-005](resumo-do-dia/RF-INI-RESUMO-005/README.md) | Atalho para o assistente | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-005/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-005/app-ios.md) | [AT ⛔](resumo-do-dia/RF-INI-RESUMO-005/web-app.md) |
| [RF-INI-RESUMO-006](resumo-do-dia/RF-INI-RESUMO-006/README.md) | Sem módulos "em breve" no app | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-006/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-006/app-ios.md) | [AT ⛔](resumo-do-dia/RF-INI-RESUMO-006/web-app.md) |
| [RF-INI-RESUMO-007](resumo-do-dia/RF-INI-RESUMO-007/README.md) | Carregamento, erro e sem conexão | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-007/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-007/app-ios.md) | [AT ⛔](resumo-do-dia/RF-INI-RESUMO-007/web-app.md) |
| [RF-INI-RESUMO-008](resumo-do-dia/RF-INI-RESUMO-008/README.md) | Layout por tamanho de tela | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-008/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-008/app-ios.md) | [AT ⛔](resumo-do-dia/RF-INI-RESUMO-008/web-app.md) |
