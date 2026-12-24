---
id: CAP-ONB-NOVIDADE
status: aprovado
deriva_de: [01-requisitos-funcionais/09-onboarding]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# novidades

## Resumo

Depois de uma atualização, a pessoa vê só a página do módulo que ganhou algo novo ou que acabou de ser liberado, e só se ainda não viu.

## Atores

Qualquer membro com conta, num aparelho que já mostrou a apresentação.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-ONB-NOVIDADE-001 | Ver só o módulo que mudou | pedido de 2026-12-24 (`DEC-1372`) | aprovado |
| RF-ONB-NOVIDADE-002 | Conhecer um módulo novo | pedido de 2026-12-24 (`DEC-1372`); liberação posterior: (decidido em 2026-12-24, ONB-P-07) | aprovado |
| RF-ONB-NOVIDADE-003 | Juntar as novidades de quem ficou versões sem atualizar | (decidido em 2026-12-24, ONB-P-06) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Conteúdo: artefato [apresentacoes](../../../_artefatos/apresentacoes/README.md).
- Design: [ApresentacaoModulos](../../../../05-design/telas/3-aprovado/onboarding/ApresentacaoModulos/README.md).
- RNF: `RNF-USAB-011`, `RNF-USAB-015`, `RNF-I18N-001`.
- Arquitetura: ADR-0091. Sem contrato: nada passa pelos serviços.
- Validação: `06-qualidade/validacoes/09-onboarding/novidades/`.
