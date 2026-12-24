---
id: CAP-ONB-REGISTRO
status: proposto
deriva_de: [01-requisitos-funcionais/09-onboarding]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# registro-no-aparelho

## Resumo

O aparelho guarda, módulo por módulo, a maior revisão já vista. Esse registro decide o que a apresentação mostra e some junto com o app.

## Atores

O app, em nome de quem o usa naquele aparelho.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-ONB-REGISTRO-001 | Gravar no aparelho o que foi visto | pedido de 2026-12-24 (`DEC-1371`) | proposto |
| RF-ONB-REGISTRO-002 | Ver de novo ao reinstalar ou entrar por outro canal | pedido de 2026-12-24 (`DEC-1371`) | proposto |
| RF-ONB-REGISTRO-003 | Continuar de onde parou | consequência de `DEC-1372` ("que ele não viu") | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Conteúdo: artefato [apresentacoes](../../../_artefatos/apresentacoes/README.md).
- Design: [ApresentacaoModulos](../../../../05-design/telas/2-em-revisao/onboarding/ApresentacaoModulos/README.md).
- RNF: `RNF-PRIV-004`, `RNF-USAB-015`.
- Arquitetura: ADR-0091. Sem contrato: nada passa pelos serviços.
- Validação: `06-qualidade/validacoes/09-onboarding/registro-no-aparelho/`.
