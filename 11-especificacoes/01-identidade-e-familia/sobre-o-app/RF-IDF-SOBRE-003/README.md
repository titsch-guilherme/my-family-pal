---
id: ESP-RF-IDF-SOBRE-003
status: gerado
rf: RF-IDF-SOBRE-003
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app]
afeta: [servico-identidade-familia, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# RF-IDF-SOBRE-003 — Termos de Uso e Política de Privacidade a partir do app

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-SOBRE-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario/README.md#rf-idf-sobre-003--termos-de-uso-e-política-de-privacidade-a-partir-do-app) · capacidade `sobre-o-app` · revisão: aprovado em 2026-12-13-r13 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/sobre-o-app/RF-IDF-SOBRE-003.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | a fazer | pronta |
| `app-android` | [app-android.md](app-android.md) | em implementação | pronta |
| `app-ios` | [app-ios.md](app-ios.md) | em implementação | pronta |
| `web-app` | [web-app.md](web-app.md) | em implementação | pronta |

## Contratos (costura entre componentes)

— (versão aceita de RN-IDF-AUTH-011)

## Ordem e paralelismo

Sem contrato: os componentes (`servico-identidade-familia`, `app-android`, `app-ios`, `web-app`) são independentes entre si.

## Design

[SobreApp](../../../../05-design/telas/2-em-revisao/identidade-e-familia/SobreApp/README.md) · componentes do design system: Accordion, Button, Card, IconButton, ListItem, NavigationRail, Snackbar, TabBar, TopBar
