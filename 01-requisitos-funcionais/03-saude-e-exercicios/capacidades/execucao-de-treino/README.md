---
id: CAP-SAU-EXECUCAO
status: aprovado
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 98-prompt/2026-12-09-001-treinos-expandidos.md]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude]
atualizado: 2026-12-24
aprovado_em: 2026-12-10   # revisão r03 do módulo 03
---

# execucao-de-treino

## Resumo

**Execução guiada** de um treino: o membro inicia a sessão, registra cada série (carga e repetições, ou duração), descansa com um timer que começa sozinho, troca ou acrescenta exercícios na hora, e no fim vê o **resumo** (duração, volume, recordes, mapa muscular e séries) antes de salvar ou descartar. A sessão sobrevive a app fechado e falta de rede. **Dado de saúde.**

Criada em 2026-12-09 a partir do pedido de expandir a área de treinos (referência de funcionalidades: JEFIT, telas de registro de série, descanso com ±15 s e "Workout Complete"). Revê a sugestão de que "Iniciar treino" só registraria a sessão (`SAU-P-04` → `SAU-P-16`). O registro rápido sem execução (`RF-SAU-TREINO-007`) continua valendo.

## Atores

Membro adulto e administrador (as próprias sessões e, sem delegação, as de outro adulto), responsável (conduz a sessão do dependente), dependente com conta vinculada (as próprias sessões, PQ-026), assistente (registra séries na sessão em andamento).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-SAU-EXECUCAO-001 | Iniciar sessão guiada | pedido (2026-12-09; referência "Start Workout"); (decidido em 2026-12-09, SAU-P-16) | aprovado |
| RF-SAU-EXECUCAO-002 | Registrar série | pedido (2026-12-09; referência "Log Set", "Per DB") | aprovado |
| RF-SAU-EXECUCAO-003 | Ajustar séries durante a sessão | pedido (2026-12-09; referência "+", "Delete") | aprovado |
| RF-SAU-EXECUCAO-004 | Timer de descanso | pedido (2026-12-09; referência "Rest", "−15s", "+15s", "Skip Rest"); (decidido em 2026-12-09, SAU-P-20) | aprovado |
| RF-SAU-EXECUCAO-005 | Navegar, trocar, adicionar e pular exercícios durante a sessão | pedido (2026-12-09; referência barra de progresso, "Swap", "Add exercise") | aprovado |
| RF-SAU-EXECUCAO-006 | Anotações da sessão | pedido (2026-12-09; referência botão de nota) | aprovado |
| RF-SAU-EXECUCAO-007 | Resumo do treino concluído | pedido (2026-12-09; referência "Workout Complete": duração, volume, recordes, mapa muscular); (decidido em 2026-12-09, SAU-P-19), (decidido em 2026-12-09, SAU-P-21) | aprovado |
| RF-SAU-EXECUCAO-008 | Salvar ou descartar a sessão e atualizar o treino | pedido (2026-12-09; referência "End & Save Workout", lixeira) | aprovado |
| RF-SAU-EXECUCAO-009 | Retomar sessão interrompida | derivado; (decidido em 2026-12-09, SAU-P-24) | aprovado |
| RF-SAU-EXECUCAO-010 | Sessão guiada de um dependente | derivado (contexto familiar); `RN-SAU-TREINO-002` | aprovado |
| RF-SAU-EXECUCAO-011 | Pausar e retomar o treino | 1ª rodada de feedbacks (FB-EXE-02); DEC-528 | aprovado |
| RF-SAU-EXECUCAO-012 | Indicação de aumentar, manter ou diminuir a carga | 1ª rodada de feedbacks (FB-EXE-11); DEC-528 | aprovado |
| RF-SAU-EXECUCAO-013 | Carga na unidade do usuário | 1ª rodada de feedbacks (CFG-02, unidades no treino); ADR-0082 | aprovado |
| RF-SAU-EXECUCAO-014 | Escolher o som do fim do descanso | Pedido do Guilherme em 2026-12-19 (revisão r29) | aprovado |
| RF-SAU-EXECUCAO-015 | Treino em andamento à vista nas telas principais | 1ª rodada de feedbacks (TRE-04) | aprovado |
| RF-SAU-EXECUCAO-016 | Marcar a série por tempo com cronômetro ou contagem regressiva | pedido (2026-12-24) | aprovado |
| RF-SAU-EXECUCAO-017 | Atualizar o treino pelo resumo de um treino já salvo | derivado (`RF-IA-TREINO-007` C06); decidido em 2026-12-24, PQ-1532 | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design (rascunho): [`ExecucaoTreino`](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ExecucaoTreino/README.md), [`ResumoTreino`](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ResumoTreino/README.md); componentes [`SetRow`](../../../../05-design/design-system/componentes/3-aprovado/SetRow/README.md), [`RestTimer`](../../../../05-design/design-system/componentes/3-aprovado/RestTimer/README.md), [`StepProgress`](../../../../05-design/design-system/componentes/3-aprovado/StepProgress/README.md), [`MuscleMap`](../../../../05-design/design-system/componentes/3-aprovado/MuscleMap/README.md); fluxo [`02-fazer-treino-guiado`](../../../../05-design/fluxos/3-aprovado/saude-e-exercicios/02-fazer-treino-guiado/README.md).
- Treinos e plano: [`treinos`](../treinos/README.md). Biblioteca, 1RM e recordes: [`exercicios`](../exercicios/README.md).
- RNF: sessão sem rede e retomada (`RNF-DISP-007`, `RNF-ANDROID-DISP-001`), poucos toques por série (`RNF-USAB-010`), aviso local de descanso (`02-requisitos-nao-funcionais/02-por-componente/app-android` e `app-ios`, permissão de notificação, PQ-245).
- **Dado sensível (saúde; dependentes):** `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
- Perguntas em aberto: `SAU-P-16`, `SAU-P-19`, `SAU-P-20`, `SAU-P-21`, `SAU-P-23`, `SAU-P-24` no [README do módulo](../../README.md#perguntas-em-aberto).
