---
id: CAP-IA-LIMITES
status: aprovado
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 98-prompt/2026-12-07-001-initial-review.md]
afeta: [api-agente, app-android, app-ios, web-app, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-13
---

# confirmacoes-e-limites

## Resumo

Limites do assistente. Requisito central (pedido, item 4.1.2): **o assistente executa ações com as capacidades do usuário autenticado no chat, nunca mais do que ele pode fazer pela interface.** A capacidade define: identidade delegada, paridade com a interface, autorização final pelo serviço, níveis de confirmação, regras para dependentes e para dados de outros adultos, auditoria (com a tela em que a pessoa vê o que o assistente fez), tratamento de instruções embutidas em dados, limites de lote e limites em temas de saúde.

A maior parte destas regras é garantida pelo sistema, fora do modelo: o filtro de ferramentas, o executor que só roda com o toque no botão, o prazo, a autorização no serviço e a auditoria (ADR-0017). O que depende do modelo (recusar, explicar, não insistir) é observado em uso, por telemetria ([sinais](../../../../06-qualidade/avaliacao-do-assistente/README.md)); nenhuma regra de segurança depende dele.

Como a identidade do usuário chega aos serviços (Amazon Cognito, repasse ou derivação de token) é decisão de `03-arquitetura/01-sistema/05-seguranca-e-autenticacao` e `03-arquitetura/02-por-componente/api-agente`; aqui só o comportamento.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IA-LIMITES-001 | Agir com as capacidades do usuário autenticado | pedido (item 4.1.2) | aprovado |
| RF-IA-LIMITES-002 | Paridade com a interface | pedido (item 4.1.2) + AI Native | aprovado |
| RF-IA-LIMITES-003 | Autorização final pelo serviço de destino | pedido (item 4.1.2); invariante 4 | aprovado |
| RF-IA-LIMITES-004 | Níveis de confirmação | `AGENTS.md` seção 7 | aprovado |
| RF-IA-LIMITES-005 | Como a confirmação acontece | derivado; (decidido em 2026-12-07, PQ-040) | aprovado |
| RF-IA-LIMITES-006 | Ações em nome de dependente só pelo responsável | pedido (iteração 3) | aprovado |
| RF-IA-LIMITES-007 | Dados de outro adulto (sem restrição entre adultos) | (decidido em 2026-12-07, PQ-028 e PQ-144) | aprovado |
| RF-IA-LIMITES-008 | Auditoria das ações do assistente | pedido (brief: auditoria) | aprovado |
| RF-IA-LIMITES-009 | Conteúdo não é instrução | `02-.../api-agente/seguranca-do-agente` | aprovado |
| RF-IA-LIMITES-010 | Permissões atuais a cada pedido | pedido (item 4.1.2) | aprovado |
| RF-IA-LIMITES-011 | Pedidos em lote | (decidido em 2026-12-07, PQ-041) | aprovado |
| RF-IA-LIMITES-012 | Não revelar o que o usuário não pode ver | derivado | aprovado |
| RF-IA-LIMITES-013 | Tela "Ações do assistente" | brief (auditoria); (decidido em 2026-12-13, IA-P-11) | aprovado |
| RF-IA-LIMITES-014 | Limites em temas de saúde | `RN-IA-PLANOS-004`; `RN-SAU-OBJETIVO-009`; (decidido em 2026-12-13, IA-P-18) | aprovado |
| RF-IA-LIMITES-015 | Limite de tentativas por pedido | pedido (2026-12-13, rodada r01 do módulo 04, item 3); ADR-0063 (decidido em 2026-12-13, IA-P-25) | aprovado |

Documentos: [histórias](historias-de-usuario/README.md) · [regras](regras-de-negocio/README.md) · [fluxos](fluxos/README.md) · [uso via assistente](uso-via-assistente/README.md).

## Relações

- Matriz de permissões: `01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio` (`RN-IDF-MEMBRO-012`).
- RNF: `02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente` (injeção de instruções, escopo de ferramentas), `02-requisitos-nao-funcionais/01-sistema/seguranca`, `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (saúde, dependentes, minimização no registro de auditoria), `02-requisitos-nao-funcionais/01-sistema/observabilidade`.
- Backoffice: `01-requisitos-funcionais/05-backoffice/capacidades/monitoramento-do-assistente`.
- Design: telas `Assistente` (cartões de confirmação) e `AcoesDoAssistente` em `05-design/telas/assistente-ia.md`; componente `ConfirmCard`.
