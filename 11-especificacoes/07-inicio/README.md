---
id: ESP-INI
status: gerado
deriva_de: [01-requisitos-funcionais/07-inicio, 10-revisoes-de-requisitos/07-inicio]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-17
---

# Specs de implementação — 07-inicio

_Gerado por `11-especificacoes/_ferramentas/especificacao.py gerar 07-inicio`; não edite à mão. Ajustes de mapeamento em [`config.json`](config.json)._

**42 specs** em 14 RFs, **3 prontas** para implementar (7 a atualizar, 35 a fazer).

**Filas por componente:** [`app-android`](_por-componente/app-android.md) · [`app-ios`](_por-componente/app-ios.md) · [`web-app`](_por-componente/web-app.md) · design system: [`00-design-system`](../00-design-system/README.md)

Legenda: `AF` a fazer, `EI` em implementação, `OK` implementada, `AT` a atualizar (base mudou depois de começar), `OB` obsoleta; ⛔ = bloqueada. Colunas: `and` = `app-android`, `ios` = `app-ios`, `web` = `web-app`.

| RF | Título | `and` | `ios` | `web` |
|---|---|---|---|---|
| [RF-INI-ATALHO-001](atalhos/RF-INI-ATALHO-001/README.md) | Atalhos no Início | [AF ⛔](atalhos/RF-INI-ATALHO-001/app-android.md) | [AF ⛔](atalhos/RF-INI-ATALHO-001/app-ios.md) | [AF ⛔](atalhos/RF-INI-ATALHO-001/web-app.md) |
| [RF-INI-ATALHO-002](atalhos/RF-INI-ATALHO-002/README.md) | Escolher os atalhos junto com a navegação | [AF](atalhos/RF-INI-ATALHO-002/app-android.md) | [AF](atalhos/RF-INI-ATALHO-002/app-ios.md) | [AF](atalhos/RF-INI-ATALHO-002/web-app.md) |
| [RF-INI-ATALHO-003](atalhos/RF-INI-ATALHO-003/README.md) | Atalhos padrão | [AF ⛔](atalhos/RF-INI-ATALHO-003/app-android.md) | [AF ⛔](atalhos/RF-INI-ATALHO-003/app-ios.md) | [AF ⛔](atalhos/RF-INI-ATALHO-003/web-app.md) |
| [RF-INI-PASSOS-001](primeiros-passos/RF-INI-PASSOS-001/README.md) | Sugerir os primeiros passos | [AF ⛔](primeiros-passos/RF-INI-PASSOS-001/app-android.md) | [AF ⛔](primeiros-passos/RF-INI-PASSOS-001/app-ios.md) | [AT ⛔](primeiros-passos/RF-INI-PASSOS-001/web-app.md) |
| [RF-INI-PASSOS-002](primeiros-passos/RF-INI-PASSOS-002/README.md) | Passo feito some da lista | [AF ⛔](primeiros-passos/RF-INI-PASSOS-002/app-android.md) | [AF ⛔](primeiros-passos/RF-INI-PASSOS-002/app-ios.md) | [AF ⛔](primeiros-passos/RF-INI-PASSOS-002/web-app.md) |
| [RF-INI-PASSOS-003](primeiros-passos/RF-INI-PASSOS-003/README.md) | Dispensar os primeiros passos | [AF ⛔](primeiros-passos/RF-INI-PASSOS-003/app-android.md) | [AF ⛔](primeiros-passos/RF-INI-PASSOS-003/app-ios.md) | [AF ⛔](primeiros-passos/RF-INI-PASSOS-003/web-app.md) |
| [RF-INI-RESUMO-001](resumo-do-dia/RF-INI-RESUMO-001/README.md) | Saudação com o nome e a data | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-001/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-001/app-ios.md) | [AT ⛔](resumo-do-dia/RF-INI-RESUMO-001/web-app.md) |
| [RF-INI-RESUMO-002](resumo-do-dia/RF-INI-RESUMO-002/README.md) | Pilha de avisos que pedem ação | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-002/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-002/app-ios.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-002/web-app.md) |
| [RF-INI-RESUMO-003](resumo-do-dia/RF-INI-RESUMO-003/README.md) | Próxima refeição da família | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-003/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-003/app-ios.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-003/web-app.md) |
| [RF-INI-RESUMO-004](resumo-do-dia/RF-INI-RESUMO-004/README.md) | Próximo treino de quem está usando | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-004/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-004/app-ios.md) | [AT ⛔](resumo-do-dia/RF-INI-RESUMO-004/web-app.md) |
| [RF-INI-RESUMO-005](resumo-do-dia/RF-INI-RESUMO-005/README.md) | Atalho para o assistente | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-005/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-005/app-ios.md) | [AT ⛔](resumo-do-dia/RF-INI-RESUMO-005/web-app.md) |
| [RF-INI-RESUMO-006](resumo-do-dia/RF-INI-RESUMO-006/README.md) | Sem módulos "em breve" no app | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-006/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-006/app-ios.md) | [AT ⛔](resumo-do-dia/RF-INI-RESUMO-006/web-app.md) |
| [RF-INI-RESUMO-007](resumo-do-dia/RF-INI-RESUMO-007/README.md) | Carregamento, erro e sem conexão | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-007/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-007/app-ios.md) | [AT ⛔](resumo-do-dia/RF-INI-RESUMO-007/web-app.md) |
| [RF-INI-RESUMO-008](resumo-do-dia/RF-INI-RESUMO-008/README.md) | Layout por tamanho de tela | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-008/app-android.md) | [AF ⛔](resumo-do-dia/RF-INI-RESUMO-008/app-ios.md) | [AT ⛔](resumo-do-dia/RF-INI-RESUMO-008/web-app.md) |
