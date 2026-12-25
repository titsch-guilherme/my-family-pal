---
id: MEM-LOG-2026-12-13-46
iteracao: 46
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree silly-hawking-c80b8d e worktrees por plataforma sau03-svc, sau03-web, sau03-and, sau03-ios)
pedido: thread "Projeto para criar app de gestão familiar" ([prompt](../../98-prompt/2026-12-12-001-implementar-modulo-03.md))
atualizado: 2026-12-13
resumo: "Implementação do módulo 03 (saúde e exercícios) em servico-saude, web, Android e iOS; rodadas r09 a r12 aprovadas; gate de fechamento da auditoria de dev passou com 47/47 RFs; `DEC-067` (exceção de aderência de 6 capturas iOS e decisões de plataforma)"
---

# Iteração 46 — Implementação do módulo 03 (saúde e exercícios)

## Pedido

"PR 44 mergeado implemente o modulo 03 até que a auditoria de dev fique completa."

## O que foi feito

| Área | Entrega |
|---|---|
| servico-saude | command-side (162 testes) e query-side (72 testes) |
| web-app | módulos `workouts` (116) e `goals` (59); `@mfp/ui` (48) com DateField, ListItemIcon `danger` e os componentes do 03; 106 capturas ≥ 95% |
| app-android | `:feature:workouts` e `:feature:goals`, 385 testes JVM com 200 capturas Roborazzi, Maestro 2/2; 198 comparações ≥ 95% |
| app-ios | pacotes Workouts e Goals, `verify.sh` verde, 680 capturas de snapshot, Maestro 3/3 no iPhone 18 Pro |
| Requisitos | rodadas r09 a r12 aprovadas pelo responsável e propagadas (DEC-037 a DEC-052); prontidão 47/47 |
| Validação | 47 registros `automatizado`, 157/157 cenários passando em todas as plataformas; specs `implementada` |
| Gate | `auditoria_dev.py gate 03-saude-e-exercicios --fechamento --base origin/main`: **PASSOU, 47/47 RFs** |

## Decisões tomadas sem o responsável (DEC-067)

Pela orientação "se uma decisão parecer ser a correta, siga com ela e apenas documente" (2026-12-13 03:52 UTC):

- Exceção de aderência para 6 capturas iOS de Goals (AvaliacaoCorporal protocolo e Progresso erro, registrar, um registro, medidas), todas pela métrica da DM Sans no iOS (1 a 1,5 pt); ver `excecoes_aderencia` em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/config.json`.
- 1RM pela regra de meio quilo, glifo de girar no Reativar, gráfico de progresso com eixo de tempo, resumo na ordem do treino.

## Pendências

- `?member=` nas telas de Objetivos e Treinos e nos atalhos do dependente (herança do PR 62), num PR seguinte.
- Perfil de saúde opcional (r13, RN-SAU-PROGRESSO-011), depois da aprovação.
- O verificador de frescor das capturas olha a pasta inteira do app: um merge da main que mexe em `codigo/apps/*` obriga a recapturar as três plataformas.
