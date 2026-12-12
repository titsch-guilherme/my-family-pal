---
id: ESP-RF-IDF-AUTH-004
status: gerado
rf: RF-IDF-AUTH-004
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google]
afeta: [servico-identidade-familia]
atualizado: 2026-12-11
---

# RF-IDF-AUTH-004 — Criação da conta no primeiro acesso

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-IDF-AUTH-004](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-004--criação-da-conta-no-primeiro-acesso) · capacidade `autenticacao-google` · revisão: aprovado em 2026-12-08-r02 · registro de validação: `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-google/RF-IDF-AUTH-004.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-identidade-familia` | [servico-identidade-familia.md](servico-identidade-familia.md) | implementada | pronta |

## Contratos (costura entre componentes)

`CMD-RegisterUserAccount` ([RegisterUserAccount.v1.json](../../../../codigo/contratos/family/commands/RegisterUserAccount.v1.json)), `EVT-UserAccountRegistered` ([UserAccountRegistered.v1.json](../../../../codigo/contratos/family/events/UserAccountRegistered.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-identidade-familia`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

[Login](../../../../05-design/telas/3-aprovado/identidade-e-familia/Login/README.md) · fluxos: [01-entrada](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/01-entrada/README.md) · componentes do design system: Banner, Button
