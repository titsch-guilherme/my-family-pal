---
id: TELAS-SAU
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design/design-system, 05-design/design-system/componentes, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-09
---

# Telas de saúde e exercícios: treinos (rascunho)

Protótipo navegável da área de **treinos** do módulo [`03-saude-e-exercicios`](../../01-requisitos-funcionais/03-saude-e-exercicios/README.md), feito a pedido do responsável em 2026-12-09 para expandir os requisitos e o design de treinos. As funcionalidades de um app de musculação de mercado (JEFIT) serviram de **referência de funcionalidades**: plano com dias, alvo por série, trocar e superset, registro por série com descanso de ±15 s, resumo com volume, recordes e mapa muscular. Marca, imagens, ilustrações, cores e layout são **próprios** do My Family Pal: design system em abeto (ações), sálvia (sucesso e descanso), porcelana (módulo saúde e músculos) e rosé só como acento de conquista; silhuetas desenhadas do zero em formas simples; nenhuma foto ou vídeo de exercício.

Design é nível 4: o protótipo **não cria requisitos**. As perguntas `SAU-P-NN` que o protótipo desenha foram decididas na revisão r01 do módulo (2026-12-09); o selo da barra do protótipo cita a decisão de cada estado.

## Como abrir

```sh
cd 05-design                      # a partir da raiz do repositório
python3 -I -m http.server 8000
```

Abra `http://localhost:8000/telas/1-rascunho/saude-e-exercicios/TreinosPlano/TreinosPlano.dc.html`. Parâmetros: `?state=<id>&theme=system|light|dark&size=compact|medium|expanded|large`. A aba **Saúde** das outras telas ainda aponta para o protótipo arquivado; daqui, "Iniciar treino" leva à execução, que leva ao resumo.

## Telas

| # | Tela | O que mostra | Estados | Requisitos |
|---|---|---|---|---|
| 1 | [TreinosPlano](1-rascunho/saude-e-exercicios/TreinosPlano/README.md) | Plano com dias (visão geral e detalhe do dia), seletor de membro, ações do exercício, séries e descanso, trocar, copiar para a família | 11 | RF-SAU-TREINO-001, -002, -005, -006, -008, -010 a -016 |
| 2 | [ExecucaoTreino](1-rascunho/saude-e-exercicios/ExecucaoTreino/README.md) | Execução guiada: barra por exercício, séries com valores sugeridos, descanso com ±15 s, superset, peso corporal, ações na hora, histórico, treino do dependente, retomada | 10 | RF-SAU-EXECUCAO-001 a -006, -009, -010 |
| 3 | [ResumoTreino](1-rascunho/saude-e-exercicios/ResumoTreino/README.md) | Treino concluído: duração, volume, séries, recordes, mapa muscular, séries por exercício, salvar ou descartar | 6 | RF-SAU-EXECUCAO-007 a -009; RF-SAU-EXERCICIO-006 |
| 4 | [BibliotecaExercicios](1-rascunho/saude-e-exercicios/BibliotecaExercicios/README.md) | Busca e filtros, escolher vários, trocar, criar exercício da família, detalhe com músculos, histórico com 1RM estimado e recordes | 7 | RF-SAU-EXERCICIO-001 a -006; RF-SAU-TREINO-003, -014 |

Componentes novos, em [`design-system/componentes/1-rascunho`](../design-system/componentes/1-rascunho/README.md): [StepProgress](../design-system/componentes/1-rascunho/StepProgress/README.md), [SetRow](../design-system/componentes/1-rascunho/SetRow/README.md), [RestTimer](../design-system/componentes/1-rascunho/RestTimer/README.md), [MuscleMap](../design-system/componentes/1-rascunho/MuscleMap/README.md) e [StatGroup](../design-system/componentes/1-rascunho/StatGroup/README.md). Fluxos: [01. Montar o plano](../fluxos/1-rascunho/saude-e-exercicios/01-montar-plano/README.md) e [02. Fazer um treino guiado](../fluxos/1-rascunho/saude-e-exercicios/02-fazer-treino-guiado/README.md).

## Direção visual

- **Calma, não cobrança.** O descanso usa `bg-brand` (sálvia escura), não verde-limão nem vermelho; recorde é rosé como acento afetivo, nunca botão; nada pisca.
- **Um toque por série.** Os valores sugeridos já vêm na série atual; "Registrar série" é a ação principal na ActionDock (`RNF-USAB-010`).
- **Família em primeiro plano.** Chips de membro no topo de Treinos, faixa `info` quando o responsável conduz o treino do dependente, cópia de plano entre membros.
- **Números legíveis.** Fraunces para o tempo do descanso e os números do resumo; `tabular-nums` em séries, cargas e repetições; unidade sempre escrita ("kg por halter").

## Rastreabilidade

| Requisito | Tela e estado |
|---|---|
| RF-SAU-TREINO-010 Plano por estrutura (ciclo com folgas) | TreinosPlano `visaoGeral`, `vazio` |
| RF-SAU-TREINO-011 Alvo por série | TreinosPlano `dia`, `series` |
| RF-SAU-TREINO-012 Reordenar | TreinosPlano `dia` (alça de arrastar), `acoes` (mover) |
| RF-SAU-TREINO-013 Superset | TreinosPlano `dia`; ExecucaoTreino `superset` |
| RF-SAU-TREINO-014 Trocar | TreinosPlano `trocar`; BibliotecaExercicios `trocar` |
| RF-SAU-TREINO-015 Descanso e duração estimada | TreinosPlano `series`, `visaoGeral` |
| RF-SAU-TREINO-016 Copiar para outro membro | TreinosPlano `copiar`, `copiado` |
| RF-SAU-TREINO-008 Treinos do dependente | TreinosPlano `dependente` |
| RF-SAU-EXERCICIO-001 a -004 | BibliotecaExercicios `lista`, `filtro`, `vazio`, `criar`, `detalhe` |
| RF-SAU-EXERCICIO-005 Histórico | BibliotecaExercicios `historico`; ExecucaoTreino `historico` |
| RF-SAU-EXERCICIO-006 Recordes | ExecucaoTreino `descanso`; ResumoTreino `resumo`; BibliotecaExercicios `historico` |
| RF-SAU-EXECUCAO-001 Iniciar | TreinosPlano (ActionDock); ExecucaoTreino `serie` |
| RF-SAU-EXECUCAO-002, -003 Registrar e ajustar séries | ExecucaoTreino `serie`, `descanso`, `pesoCorporal` |
| RF-SAU-EXECUCAO-004 Descanso | ExecucaoTreino `permissao`, `descanso`, `descansoFim` |
| RF-SAU-EXECUCAO-005 Navegar, trocar, adicionar, pular | ExecucaoTreino `menu` |
| RF-SAU-EXECUCAO-006 Notas | ExecucaoTreino `serie` (nota da última vez); ResumoTreino `resumo` |
| RF-SAU-EXECUCAO-007, -008 Resumo, salvar, descartar | ResumoTreino `resumo`, `incompleto`, `descartar`, `salvo`, `semRecorde` |
| RF-SAU-EXECUCAO-009 Retomar | ExecucaoTreino `retomar`; TreinosPlano `emAndamento`; ResumoTreino `semRede` |
| RF-SAU-EXECUCAO-010 Dependente | ExecucaoTreino `dependente` |

## A confirmar

| Ponto | Onde | Pergunta |
|---|---|---|
| Plano em sequência como padrão | TreinosPlano | `SAU-P-15` / PQ-240 |
| Execução guiada | ExecucaoTreino, ResumoTreino | `SAU-P-16` / PQ-125 |
| Biblioteca, ilustrações e curadoria | BibliotecaExercicios | `SAU-P-17` / PQ-126, PQ-242 |
| Fórmula do 1RM e "—" acima de 12 repetições | ExecucaoTreino, ResumoTreino, BibliotecaExercicios | `SAU-P-18` / PQ-241 |
| Volume com halteres em par | ResumoTreino | `SAU-P-19` / PQ-243 |
| Aviso de descanso e pedido de permissão | ExecucaoTreino `permissao` | `SAU-P-20` / PQ-245 |
| Tipos de recorde e quem vê | ResumoTreino, BibliotecaExercicios | `SAU-P-21` / PQ-244 |
| Copiar plano entre membros | TreinosPlano `copiar` | `SAU-P-22` / PQ-246 |
| Retomada e treino esquecido (6 h) | ExecucaoTreino `retomar` | `SAU-P-24` / PQ-248 |
| Papel de cor `muscle-secondary` | MuscleMap | novo token a criar antes de aprovar |
| Biblioteca no web: tela própria ou Sheet lateral | Fluxo 01 | decisão de design |

## Fora destas telas (desta vez)

Frequência cardíaca e calorias de relógio (`SAU-P-13`), planos gerados por IA (`SAU-P-14`), treinar junto num só aparelho (`SAU-P-23`), vídeos de execução, compartilhamento externo do resumo e objetivos e progresso (ainda só no protótipo arquivado).
