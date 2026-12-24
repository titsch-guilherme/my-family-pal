---
id: CAP-ONB-MODULOS
status: aprovado
deriva_de: [01-requisitos-funcionais/09-onboarding]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# apresentacao-dos-modulos

## Resumo

O fluxo animado que apresenta os módulos do app, uma página de cada vez. Abre sozinho por cima do Início quando há algo que o aparelho ainda não mostrou.

## Atores

Qualquer membro com conta: adulto ou dependente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-ONB-MODULOS-001 | Ver a apresentação na primeira abertura | pedido de 2026-12-24 (`DEC-1370`); momento: (decidido em 2026-12-24, ONB-P-01) | aprovado |
| RF-ONB-MODULOS-002 | Avançar e voltar entre as páginas | pedido de 2026-12-24 ("fazer um fluxo") | aprovado |
| RF-ONB-MODULOS-003 | Pular a apresentação | `VIS-JOR-01` ("pedir mais do que o necessário afasta"); efeito: (decidido em 2026-12-24, ONB-P-02) | aprovado |
| RF-ONB-MODULOS-004 | Ver a animação de cada módulo | pedido de 2026-12-24 ("animações para introduzir cada um dos módulos") | aprovado |
| RF-ONB-MODULOS-005 | Usar em qualquer tela e com leitor de tela | `RNF-USAB-005`, `RNF-USAB-006`, `RNF-USAB-007` | aprovado |
| RF-ONB-MODULOS-006 | Ver a apresentação de novo | (decidido em 2026-12-24, ONB-P-09) | aprovado |
| RF-ONB-MODULOS-007 | Não interromper o que a pessoa foi fazer | `VIS-JOR-02`; `RN-SAU-EXECUCAO-010` | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Conteúdo: artefato [apresentacoes](../../../_artefatos/apresentacoes/README.md).
- Design: [ApresentacaoModulos](../../../../05-design/telas/3-aprovado/onboarding/ApresentacaoModulos/README.md).
- RNF: `RNF-USAB-001`, `RNF-USAB-005` a `-009`, `RNF-USAB-015`, `RNF-I18N-001`, `RNF-DESEMP-005`, `RNF-DESEMP-007`.
- Arquitetura: ADR-0091. Sem contrato: nada passa pelos serviços.
- Validação: `06-qualidade/validacoes/09-onboarding/apresentacao-dos-modulos/`.
