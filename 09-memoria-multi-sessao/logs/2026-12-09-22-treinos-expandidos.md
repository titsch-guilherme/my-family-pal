---
id: MEM-LOG-2026-12-09-22
iteracao: 22
status: ativo
data: 2026-12-09
executado_por: Claude (Opus 5.5)
pedido: 98-prompt/2026-12-09-001-treinos-expandidos.md
atualizado: 2026-12-09
resumo: "Treinos expandidos (referência de funcionalidades: JEFIT): plano com dias, biblioteca de exercícios, execução guiada, resumo e recordes; 23 RFs e 4 telas em rascunho"
---

# Iteração 22: requisitos e design expandidos da área de treinos

## Pedido

O responsável pediu para expandir os requisitos e o design da área de treinos usando as funcionalidades do JEFIT como inspiração (9 capturas anexas).

## O que foi feito

| Pasta | Mudança |
|---|---|
| `01-requisitos-funcionais/03-saude-e-exercicios/` | `treinos`: RF-SAU-TREINO-010 a -016 (plano em sequência, alvo por série, reordenar, superset, trocar, descanso e duração estimada, copiar para outro membro) e RN-SAU-TREINO-010 a -016; RN-003, -005 e -006 revistas (biblioteca, plano, séries). Capacidades novas `exercicios` (RF-SAU-EXERCICIO-001 a -006: biblioteca base e da família, histórico, 1RM estimado, recordes) e `execucao-de-treino` (RF-SAU-EXECUCAO-001 a -010: sessão guiada, registro por série, descanso com ±15 s, mudanças na hora, notas, resumo, salvar ou descartar, retomada, dependente). Perguntas SAU-P-15 a SAU-P-24; SAU-P-04 e SAU-P-05 revistas. |
| `01-requisitos-funcionais/04-assistente-ia/.../catalogo-de-ferramentas` | 15 ferramentas novas (plano, cópia, biblioteca, histórico, recordes, sessão em andamento e registro de série). |
| `00-visao/glossario` | Termos: plano de treino, série, superset, descanso, biblioteca de exercícios, execução guiada, volume, 1RM estimado, recorde pessoal. O glossário estava aprovado: os termos novos precisam de revisão. |
| `08-governanca/backlog` | PQ-240 a PQ-248; sugestões de PQ-125 e PQ-126 revistas. |
| `06-qualidade` | 23 linhas novas na matriz (coluna Tela com `R1 <Tela>`); índice de validações do módulo regerado (45 RFs). |
| `05-design/design-system/componentes/1-rascunho/` | StepProgress, SetRow, RestTimer, MuscleMap e StatGroup, com README e prévia; classes na seção "Treinos" de `mfp-components.css`. |
| `05-design/telas/1-rascunho/saude-e-exercicios/` | TreinosPlano, ExecucaoTreino, ResumoTreino, BibliotecaExercicios (34 estados, claro e escuro, quatro tamanhos); índice `telas/saude-e-exercicios.md`. |
| `05-design/fluxos/1-rascunho/saude-e-exercicios/` | 01-montar-plano e 02-fazer-treino-guiado. |

## Decisões tomadas na iteração (todas como sugestão, a confirmar)

- JEFIT só como referência de funcionalidades; silhuetas do mapa muscular, ícones e layout desenhados do zero no design system (abeto nas ações, sálvia no descanso, rosé só em recordes).
- Registro rápido (`RF-SAU-TREINO-007`) mantido ao lado da execução guiada.
- Contexto familiar: seletor de membro em Treinos, cópia de plano entre membros, responsável conduz o treino do dependente; "treinar junto" fica fora (SAU-P-23).

## Pendências

- Specs em `11-especificacoes` **não** foram geradas: o módulo 03 está em `rascunho` com a revisão adiada (ADI-006), e a spec só nasce de RF pronto em `10-revisoes`.
- Contratos do `servico-saude` (catálogo CQRS) continuam pendentes; a curadoria da biblioteca base no backoffice depende de PQ-242.
- Token `muscle-secondary` a criar antes de aprovar o MuscleMap.
