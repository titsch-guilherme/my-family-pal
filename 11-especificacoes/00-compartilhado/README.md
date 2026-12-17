---
id: ESP-APP
status: gerado
deriva_de: [01-requisitos-funcionais/00-compartilhado, 10-revisoes-de-requisitos/00-compartilhado]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-17
---

# Specs de implementação — 00-compartilhado

_Gerado por `11-especificacoes/_ferramentas/especificacao.py gerar 00-compartilhado`; não edite à mão. Ajustes de mapeamento em [`config.json`](config.json)._

**53 specs** em 18 RFs, **0 prontas** para implementar (46 a atualizar, 7 a fazer).

**Filas por componente:** [`app-android`](_por-componente/app-android.md) · [`app-ios`](_por-componente/app-ios.md) · [`web-app`](_por-componente/web-app.md) · design system: [`00-design-system`](../00-design-system/README.md)

Legenda: `AF` a fazer, `EI` em implementação, `OK` implementada, `AT` a atualizar (base mudou depois de começar), `OB` obsoleta; ⛔ = bloqueada. Colunas: `and` = `app-android`, `ios` = `app-ios`, `web` = `web-app`.

| RF | Título | `and` | `ios` | `web` |
|---|---|---|---|---|
| [RF-APP-DADOS-001](dados-e-conexao/RF-APP-DADOS-001/README.md) | Abrir com o que está guardado e atualizar sozinho | [AT ⛔](dados-e-conexao/RF-APP-DADOS-001/app-android.md) | [AT ⛔](dados-e-conexao/RF-APP-DADOS-001/app-ios.md) | [AT ⛔](dados-e-conexao/RF-APP-DADOS-001/web-app.md) |
| [RF-APP-DADOS-002](dados-e-conexao/RF-APP-DADOS-002/README.md) | Puxar para atualizar | [AT ⛔](dados-e-conexao/RF-APP-DADOS-002/app-android.md) | [AT ⛔](dados-e-conexao/RF-APP-DADOS-002/app-ios.md) | [AT ⛔](dados-e-conexao/RF-APP-DADOS-002/web-app.md) |
| [RF-APP-DADOS-003](dados-e-conexao/RF-APP-DADOS-003/README.md) | Sem conexão: a tela continua legível | [AT ⛔](dados-e-conexao/RF-APP-DADOS-003/app-android.md) | [AT ⛔](dados-e-conexao/RF-APP-DADOS-003/app-ios.md) | [AT ⛔](dados-e-conexao/RF-APP-DADOS-003/web-app.md) |
| [RF-APP-DADOS-004](dados-e-conexao/RF-APP-DADOS-004/README.md) | Sem conexão: ações da família ficam indisponíveis | [AT ⛔](dados-e-conexao/RF-APP-DADOS-004/app-android.md) | [AT ⛔](dados-e-conexao/RF-APP-DADOS-004/app-ios.md) | [AT ⛔](dados-e-conexao/RF-APP-DADOS-004/web-app.md) |
| [RF-APP-DADOS-005](dados-e-conexao/RF-APP-DADOS-005/README.md) | Preferências e trabalho em andamento sem conexão | [AF ⛔](dados-e-conexao/RF-APP-DADOS-005/app-android.md) | [AF ⛔](dados-e-conexao/RF-APP-DADOS-005/app-ios.md) | [AF ⛔](dados-e-conexao/RF-APP-DADOS-005/web-app.md) |
| [RF-APP-DADOS-006](dados-e-conexao/RF-APP-DADOS-006/README.md) | Voltar de uma criação atualiza a tela de origem | [AT ⛔](dados-e-conexao/RF-APP-DADOS-006/app-android.md) | [AT ⛔](dados-e-conexao/RF-APP-DADOS-006/app-ios.md) | [AT ⛔](dados-e-conexao/RF-APP-DADOS-006/web-app.md) |
| [RF-APP-NAV-001](navegacao-principal/RF-APP-NAV-001/README.md) | Destinos principais e ordem padrão | [AT ⛔](navegacao-principal/RF-APP-NAV-001/app-android.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-001/app-ios.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-001/web-app.md) |
| [RF-APP-NAV-002](navegacao-principal/RF-APP-NAV-002/README.md) | Forma da navegação pela largura da janela | [AT ⛔](navegacao-principal/RF-APP-NAV-002/app-android.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-002/app-ios.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-002/web-app.md) |
| [RF-APP-NAV-003](navegacao-principal/RF-APP-NAV-003/README.md) | Trocar de destino sem perder o lugar | [AT ⛔](navegacao-principal/RF-APP-NAV-003/app-android.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-003/app-ios.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-003/web-app.md) |
| [RF-APP-NAV-004](navegacao-principal/RF-APP-NAV-004/README.md) | Destino atual visível e anunciado | [AT ⛔](navegacao-principal/RF-APP-NAV-004/app-android.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-004/app-ios.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-004/web-app.md) |
| [RF-APP-NAV-005](navegacao-principal/RF-APP-NAV-005/README.md) | Onde a navegação aparece e onde some | [AT ⛔](navegacao-principal/RF-APP-NAV-005/app-android.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-005/app-ios.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-005/web-app.md) |
| [RF-APP-NAV-006](navegacao-principal/RF-APP-NAV-006/README.md) | Selo de atenção num destino | [AT ⛔](navegacao-principal/RF-APP-NAV-006/app-android.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-006/app-ios.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-006/web-app.md) |
| [RF-APP-NAV-007](navegacao-principal/RF-APP-NAV-007/README.md) | Seções dentro de um destino, com voltar entre seções | [AT ⛔](navegacao-principal/RF-APP-NAV-007/app-android.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-007/app-ios.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-007/web-app.md) |
| [RF-APP-NAV-008](navegacao-principal/RF-APP-NAV-008/README.md) | Mesma navegação para o dependente | [AT ⛔](navegacao-principal/RF-APP-NAV-008/app-android.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-008/app-ios.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-008/web-app.md) |
| [RF-APP-NAV-009](navegacao-principal/RF-APP-NAV-009/README.md) | Endereços no navegador e "voltar" | [AT ⛔](navegacao-principal/RF-APP-NAV-009/app-android.md) |  | [AT ⛔](navegacao-principal/RF-APP-NAV-009/web-app.md) |
| [RF-APP-NAV-010](navegacao-principal/RF-APP-NAV-010/README.md) | Ordem dos destinos configurável e item "Mais" | [AT ⛔](navegacao-principal/RF-APP-NAV-010/app-android.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-010/app-ios.md) | [AT ⛔](navegacao-principal/RF-APP-NAV-010/web-app.md) |
| [RF-APP-TELA-001](teclado-e-folhas/RF-APP-TELA-001/README.md) | Teclado aberto: campo e ação principal visíveis | [AF ⛔](teclado-e-folhas/RF-APP-TELA-001/app-android.md) | [AF ⛔](teclado-e-folhas/RF-APP-TELA-001/app-ios.md) | [AT ⛔](teclado-e-folhas/RF-APP-TELA-001/web-app.md) |
| [RF-APP-TELA-002](teclado-e-folhas/RF-APP-TELA-002/README.md) | Folha que fecha ao arrastar e acompanha o teclado | [AF ⛔](teclado-e-folhas/RF-APP-TELA-002/app-android.md) | [AF ⛔](teclado-e-folhas/RF-APP-TELA-002/app-ios.md) | [AT ⛔](teclado-e-folhas/RF-APP-TELA-002/web-app.md) |
