---
id: CAP-BKO-ASSIST
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice, 01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites]
afeta: [web-admin-app, api-agente]
atualizado: 2026-12-07
---

# monitoramento-do-assistente

## Resumo

Revisão do **uso e da qualidade do assistente** a partir do registro de auditoria definido em `RN-IA-LIMITES-010`: painel de indicadores agregados, consulta das ações executadas, tentadas e recusadas, sinais de tentativas suspeitas e revisão por amostra. **Somente leitura** e **sem o texto das conversas** (`RN-BKO-ASSIST-003`).

## Atores

Operador com papel Auditor do assistente ou Administrador da plataforma (detalhe); Suporte vê só o painel agregado.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-BKO-ASSIST-001 | Painel de uso e qualidade do assistente | stub inicial ("revisão de uso e qualidade do agente"); [sugestão BKO-P-11] | rascunho |
| RF-BKO-ASSIST-002 | Consultar a auditoria de ações do assistente | `RN-IA-LIMITES-010`, `IA-P-11` | rascunho |
| RF-BKO-ASSIST-003 | Ver recusas e tentativas suspeitas | `RN-IA-LIMITES-004`, `-011` | rascunho |
| RF-BKO-ASSIST-004 | Revisão de qualidade por amostra | [sugestão BKO-P-08] | rascunho |
| RF-BKO-ASSIST-005 | Acesso restrito e registro das consultas | derivado; [sugestão BKO-P-10] | rascunho |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Fonte dos dados: `01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites` (`RF-IA-LIMITES-008`, `RN-IA-LIMITES-010`, `IA-P-11`).
- Avaliação do assistente: `06-qualidade` (conjuntos de avaliação).
- **Dados sensíveis (saúde, dependentes) minimizados:** `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`; `02-requisitos-nao-funcionais/01-sistema/observabilidade` (auditoria); `02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente`.
- Arquitetura: `03-arquitetura/02-por-componente/api-agente`, `03-arquitetura/02-por-componente/web-admin-app`.
- Perguntas em aberto: `BKO-P-08`, `BKO-P-10`, `BKO-P-11` no [README do módulo](../../README.md#perguntas-em-aberto).
