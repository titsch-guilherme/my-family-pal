---
id: CAP-BKO-API
status: proposto
deriva_de: [01-requisitos-funcionais/05-backoffice, 98-prompt/2026-12-13-007-backoffice-v1.md]
afeta: [web-admin-app, mcp-backoffice, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-13
---

# api-de-gestao

## Resumo

Integração via API para gerir os dados dos membros e da família (pedido: "integração via API, para gerir dados dos membros, como cardápio, receitas, etc."). A API de gestão é a **API administrativa** do backoffice, publicada em `admin.my-family-pal.com/api/*`, com o mesmo login do operador (`RF-BKO-ACESSO-003`). Ela expõe as consultas das fichas, as ações de família e, como espelho administrativo dos comandos do app, a leitura e a alteração de cardápio, receitas, alimentos da família, metas, restrições, treinos e objetivos de qualquer família, sempre com motivo e como operador.

A API é a fonte única das operações do backoffice: o frontend e o servidor MCP a chamam (princípio P1). As alterações em lote do catálogo base estão em [`gestao-de-catalogo-base`](../gestao-de-catalogo-base/README.md). Decisão técnica: ADR-0061.

## Atores

Operador (Suporte ou Administrador da plataforma para alterar dados de membros; Leitura só consulta); integração (script ou sistema) que usa o token de um operador.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-BKO-API-001 | Acessar a API com o login do operador | pedido (2026-12-13); [sugestão BKO-P-17] | proposto |
| RF-BKO-API-002 | Consultar usuários, famílias e dados dos membros pela API | pedido (2026-12-13); [sugestão BKO-P-14] | proposto |
| RF-BKO-API-003 | Gerir o cardápio de uma família pela API | pedido (2026-12-13): "cardápio"; [sugestão BKO-P-15] | proposto |
| RF-BKO-API-004 | Gerir as receitas de uma família pela API | pedido (2026-12-13): "receitas"; [sugestão BKO-P-15] | proposto |
| RF-BKO-API-005 | Gerir alimentos, metas e restrições pela API | pedido (2026-12-13): "etc."; [sugestão BKO-P-15] | proposto |
| RF-BKO-API-006 | Executar as ações de família pela API | princípio P1 | proposto |
| RF-BKO-API-007 | Contrato publicado e versionado | derivado (integração) | proposto |
| RF-BKO-API-008 | Erros, limites e repetição segura | derivado (integração) | proposto |
| RF-BKO-API-009 | Gerir treinos e objetivos de um membro pela API | pedido (2026-12-13): "etc."; [sugestão BKO-P-14], [sugestão BKO-P-15] | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Contratos espelhados: `03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md`, `catalogo-saude-exercicios.md`, `catalogo-identidade-familia.md`; convenção das rotas administrativas na seção 2.2 do catálogo CQRS.
- Regras de domínio que continuam valendo: `01-requisitos-funcionais/02-alimentacao` e `03-saude-e-exercicios` (validações, recálculo de receitas, cardápio aprovado, restrições).
- RNF: RNF-ADMIN-API-001 a -004, RNF-PRIV-013, RNF-OBS-007.
- **Dados de saúde e de dependentes:** `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
