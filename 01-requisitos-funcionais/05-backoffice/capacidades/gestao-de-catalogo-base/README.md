---
id: CAP-BKO-CATBASE
status: proposto
deriva_de: [01-requisitos-funcionais/05-backoffice, 98-prompt/2026-12-13-007-backoffice-v1.md, 01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos, ADR-0046]
afeta: [web-admin-app, mcp-backoffice, servico-alimentacao]
atualizado: 2026-12-13
---

# gestao-de-catalogo-base

## Resumo

Manter o **catálogo base de alimentos** que todas as famílias usam (módulo 02). Na v1, o trabalho em volume vai pela API de gestão e pelo MCP (pedido: "fazer alterações em bulk das informações do sistema como catálogo de alimentos"): um **lote** em CSV ou JSON Lines cria, atualiza, desativa ou verifica itens, sempre com **prévia** antes de aplicar, acompanhamento do processamento, relatório por linha e **desfazer**. O frontend mostra o catálogo, os lotes e a fila de sugestões, e permite a correção pontual de um item.

Mantém o caminho e o prefixo `CATBASE` da versão de 2026-12-07, porque o módulo 02 aponta para esta capacidade (`RN-ALI-ALIMENTO-009`, `-017`, `RF-ALI-ALIMENTO-006`, `-017`). Fontes e licenças do catálogo: ADR-0046.

## Atores

Curador de catálogo e Administrador da plataforma (alteram); Suporte e Leitura (consultam).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-BKO-CATBASE-001 | Consultar o catálogo base | versão de 2026-12-07 | proposto |
| RF-BKO-CATBASE-002 | Enviar um lote e ver a prévia | pedido (2026-12-13): "alterações em bulk"; [sugestão BKO-P-21] | proposto |
| RF-BKO-CATBASE-003 | Aplicar o lote e acompanhar o processamento | pedido (2026-12-13); [sugestão BKO-P-21] | proposto |
| RF-BKO-CATBASE-004 | Desativar, reativar e verificar itens em lote | pedido (2026-12-13); (decidido em 2026-12-12, ALI-P-32) | proposto |
| RF-BKO-CATBASE-005 | Corrigir um item pela tela | versão de 2026-12-07 | proposto |
| RF-BKO-CATBASE-006 | Revisar sugestões de produtos das famílias | versão de 2026-12-07; `RN-ALI-ALIMENTO-008` | proposto |
| RF-BKO-CATBASE-007 | Desfazer um lote aplicado | derivado; [sugestão BKO-P-21] | proposto |
| RF-BKO-CATBASE-008 | Histórico do item e dos lotes | versão de 2026-12-07 | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Consumido por `01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos` (`RN-ALI-ALIMENTO-001`, `-003`, `-009`, `-017`, `-019`).
- Carga inicial (uma vez, fora do backoffice): `RF-ALI-ALIMENTO-017`; depois dela, toda mudança é feita aqui.
- Arquitetura: ADR-0046 (cópia própria e versionada, partição Open Food Facts), ADR-0061 (lotes assíncronos).
