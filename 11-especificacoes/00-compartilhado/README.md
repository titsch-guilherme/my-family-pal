---
id: ESP-APP
status: gerado
deriva_de: [01-requisitos-funcionais/00-compartilhado, 10-revisoes-de-requisitos/00-compartilhado]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
---

# Specs de implementação — 00-compartilhado

_Gerado por `11-especificacoes/_ferramentas/especificacao.py gerar 00-compartilhado`; não edite à mão. Ajustes de mapeamento em [`config.json`](config.json)._

**44 specs** em 15 RFs, **41 prontas** para implementar (3 a fazer, 41 implementada).

**Filas por componente:** [`app-android`](_por-componente/app-android.md) · [`app-ios`](_por-componente/app-ios.md) · [`web-app`](_por-componente/web-app.md) · design system: [`00-design-system`](../00-design-system/README.md)

Legenda: `AF` a fazer, `EI` em implementação, `OK` implementada, `AT` a atualizar (base mudou depois de começar), `OB` obsoleta; ⛔ = bloqueada. Colunas: `and` = `app-android`, `ios` = `app-ios`, `web` = `web-app`.

| RF | Título | `and` | `ios` | `web` |
|---|---|---|---|---|
| [RF-APP-DADOS-001](dados-e-conexao/RF-APP-DADOS-001/README.md) | Abrir com o que está guardado e atualizar sozinho | [OK](dados-e-conexao/RF-APP-DADOS-001/app-android.md) | [OK](dados-e-conexao/RF-APP-DADOS-001/app-ios.md) | [OK](dados-e-conexao/RF-APP-DADOS-001/web-app.md) |
| [RF-APP-DADOS-002](dados-e-conexao/RF-APP-DADOS-002/README.md) | Puxar para atualizar | [OK](dados-e-conexao/RF-APP-DADOS-002/app-android.md) | [OK](dados-e-conexao/RF-APP-DADOS-002/app-ios.md) | [OK](dados-e-conexao/RF-APP-DADOS-002/web-app.md) |
| [RF-APP-DADOS-003](dados-e-conexao/RF-APP-DADOS-003/README.md) | Sem conexão: a tela continua legível | [OK](dados-e-conexao/RF-APP-DADOS-003/app-android.md) | [OK](dados-e-conexao/RF-APP-DADOS-003/app-ios.md) | [OK](dados-e-conexao/RF-APP-DADOS-003/web-app.md) |
| [RF-APP-DADOS-004](dados-e-conexao/RF-APP-DADOS-004/README.md) | Sem conexão: ações da família ficam indisponíveis | [OK](dados-e-conexao/RF-APP-DADOS-004/app-android.md) | [OK](dados-e-conexao/RF-APP-DADOS-004/app-ios.md) | [OK](dados-e-conexao/RF-APP-DADOS-004/web-app.md) |
| [RF-APP-DADOS-005](dados-e-conexao/RF-APP-DADOS-005/README.md) | Preferências e trabalho em andamento sem conexão | [AF ⛔](dados-e-conexao/RF-APP-DADOS-005/app-android.md) | [AF ⛔](dados-e-conexao/RF-APP-DADOS-005/app-ios.md) | [AF ⛔](dados-e-conexao/RF-APP-DADOS-005/web-app.md) |
| [RF-APP-NAV-001](navegacao-principal/RF-APP-NAV-001/README.md) | Destinos principais e ordem padrão | [OK](navegacao-principal/RF-APP-NAV-001/app-android.md) | [OK](navegacao-principal/RF-APP-NAV-001/app-ios.md) | [OK](navegacao-principal/RF-APP-NAV-001/web-app.md) |
| [RF-APP-NAV-002](navegacao-principal/RF-APP-NAV-002/README.md) | Forma da navegação pela largura da janela | [OK](navegacao-principal/RF-APP-NAV-002/app-android.md) | [OK](navegacao-principal/RF-APP-NAV-002/app-ios.md) | [OK](navegacao-principal/RF-APP-NAV-002/web-app.md) |
| [RF-APP-NAV-003](navegacao-principal/RF-APP-NAV-003/README.md) | Trocar de destino sem perder o lugar | [OK](navegacao-principal/RF-APP-NAV-003/app-android.md) | [OK](navegacao-principal/RF-APP-NAV-003/app-ios.md) | [OK](navegacao-principal/RF-APP-NAV-003/web-app.md) |
| [RF-APP-NAV-004](navegacao-principal/RF-APP-NAV-004/README.md) | Destino atual visível e anunciado | [OK](navegacao-principal/RF-APP-NAV-004/app-android.md) | [OK](navegacao-principal/RF-APP-NAV-004/app-ios.md) | [OK](navegacao-principal/RF-APP-NAV-004/web-app.md) |
| [RF-APP-NAV-005](navegacao-principal/RF-APP-NAV-005/README.md) | Onde a navegação aparece e onde some | [OK](navegacao-principal/RF-APP-NAV-005/app-android.md) | [OK](navegacao-principal/RF-APP-NAV-005/app-ios.md) | [OK](navegacao-principal/RF-APP-NAV-005/web-app.md) |
| [RF-APP-NAV-006](navegacao-principal/RF-APP-NAV-006/README.md) | Selo de atenção num destino | [OK](navegacao-principal/RF-APP-NAV-006/app-android.md) | [OK](navegacao-principal/RF-APP-NAV-006/app-ios.md) | [OK](navegacao-principal/RF-APP-NAV-006/web-app.md) |
| [RF-APP-NAV-007](navegacao-principal/RF-APP-NAV-007/README.md) | Seções dentro de um destino, com voltar entre seções | [OK](navegacao-principal/RF-APP-NAV-007/app-android.md) | [OK](navegacao-principal/RF-APP-NAV-007/app-ios.md) | [OK](navegacao-principal/RF-APP-NAV-007/web-app.md) |
| [RF-APP-NAV-008](navegacao-principal/RF-APP-NAV-008/README.md) | Mesma navegação para o dependente | [OK](navegacao-principal/RF-APP-NAV-008/app-android.md) | [OK](navegacao-principal/RF-APP-NAV-008/app-ios.md) | [OK](navegacao-principal/RF-APP-NAV-008/web-app.md) |
| [RF-APP-NAV-009](navegacao-principal/RF-APP-NAV-009/README.md) | Endereços no navegador e "voltar" | [OK](navegacao-principal/RF-APP-NAV-009/app-android.md) |  | [OK](navegacao-principal/RF-APP-NAV-009/web-app.md) |
| [RF-APP-NAV-010](navegacao-principal/RF-APP-NAV-010/README.md) | Ordem dos destinos configurável e item "Mais" | [OK](navegacao-principal/RF-APP-NAV-010/app-android.md) | [OK](navegacao-principal/RF-APP-NAV-010/app-ios.md) | [OK](navegacao-principal/RF-APP-NAV-010/web-app.md) |
