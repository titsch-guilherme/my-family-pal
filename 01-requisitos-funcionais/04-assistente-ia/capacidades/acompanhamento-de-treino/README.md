---
id: CAP-IA-TREINO
status: aprovado
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 10-revisoes-de-requisitos/04-assistente-ia/revisoes/2026-12-12-r01/decisoes.json, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios]
afeta: [api-agente, app-android, app-ios, web-app, servico-saude]
atualizado: 2026-12-13
---

# acompanhamento-de-treino

## Resumo

**Modo treino do assistente:** a pessoa faz o treino com o assistente ao lado. Um **painel grande e fixo** mostra o exercício, a série e o alvo, registra a série com um toque e conta o descanso. Pela conversa, por texto ou por voz, ela registra o que fez ("fiz dez com trinta"), tira dúvida do exercício e conclui o treino.

Pedido do responsável na rodada r01 do módulo (2026-12-13): "Adicione um modo de execução do assistente para acompanhar o treino em andamento, tirar dúvida do exercício, fazer registro de execução, finalizar treino. Faça um componente visual especializado para o acompanhamento do treino, ele deve ser de fácil utilização e com o visual para facilitar a interação em ambiente de academia que o membro não estará 100% focado no celular."

A sessão é a mesma da tela de execução do módulo 03 (`execucao-de-treino`): o modo treino é outra forma de conduzi-la, não uma sessão diferente.

O que é do sistema e o que é do modelo:

| Parte | Quem garante |
|---|---|
| Painel, registro por toque, descanso, pular exercício, concluir, descartar, funcionamento sem rede nos apps | O app, com as regras do módulo 03. **Não chama o modelo** (ADR-0065) |
| Limites de carga e repetições, permissões, uma sessão por membro, resumo | O `servico-saude` e as regras do módulo 03 |
| Entender "fiz dez com trinta", responder dúvida com os dados da biblioteca, perceber dor e parar de orientar | O modelo, observado em uso (sinais `SIN-IA-16`, `SIN-IA-07` e `SIN-IA-05`) |

## Atores

Membro adulto, administrador, responsável (conduz o treino do dependente), dependente com conta vinculada (o próprio treino), assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IA-TREINO-001 | Entrar e sair do modo treino | pedido (2026-12-13, rodada r01 do módulo 04) | aprovado |
| RF-IA-TREINO-002 | Painel do treino em andamento | pedido (2026-12-13, rodada r01 do módulo 04) | aprovado |
| RF-IA-TREINO-003 | Registrar a série por toque, por fala ou por texto | pedido (2026-12-13, rodada r01 do módulo 04); `RF-SAU-EXECUCAO-002` | aprovado |
| RF-IA-TREINO-004 | Descanso entre séries | pedido (2026-12-13, rodada r01 do módulo 04); `RF-SAU-EXECUCAO-004` | aprovado |
| RF-IA-TREINO-005 | Tirar dúvida do exercício | pedido (2026-12-13, rodada r01 do módulo 04); `RF-SAU-EXERCICIO-002` | aprovado |
| RF-IA-TREINO-006 | Andamento do treino e troca de exercício | pedido (2026-12-13, rodada r01 do módulo 04); `RF-SAU-EXECUCAO-005` (decidido em 2026-12-13, IA-P-24) | aprovado |
| RF-IA-TREINO-007 | Concluir ou descartar o treino | pedido (2026-12-13, rodada r01 do módulo 04); `RF-SAU-EXECUCAO-007`, `-008` | aprovado |
| RF-IA-TREINO-008 | Modo treino sem conexão e retomada | derivado; `RF-SAU-EXECUCAO-009`; ADR-0065 | aprovado |

Documentos: [histórias](historias-de-usuario/README.md) · [regras](regras-de-negocio/README.md) · [fluxos](fluxos/README.md) · [uso via assistente](uso-via-assistente/README.md).

## Relações

- Sessão, série, descanso, resumo e retomada: `01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino` (`RN-SAU-EXECUCAO-001` a `-013`). Este módulo não muda essas regras.
- Biblioteca de exercícios e passos: `01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios`.
- Ditado por voz: `RF-IA-CONVERSA-015`. Limites em temas de saúde: `RF-IA-LIMITES-014`.
- Design: tela `Assistente` (estados `treino-*`) e componente [`WorkoutCoach`](../../../../05-design/design-system/componentes/3-aprovado/WorkoutCoach/README.md), em `05-design/telas/assistente-ia.md`.
- Arquitetura: ADR-0065 (o painel é do app e a sessão é a do aparelho), ADR-0064 (ditado), ADR-0038 e ADR-0039 (sessão no aparelho e segundo plano).
- RNF: `RNF-AGENTE-USAB-001` (uso com pouca atenção), `RNF-AGENTE-DESEMP-002` (registro sem esperar o modelo), `RNF-USAB-010`.
- **Dado sensível (saúde; dependentes):** `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
