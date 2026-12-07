---
id: RF-README
status: aprovado
deriva_de: [00-visao/README.md, 00-visao/roadmap/README.md]
afeta: [02-requisitos-nao-funcionais, 03-arquitetura, 04-componentes, 06-qualidade]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# 01-requisitos-funcionais

**O que** o My Family Pal faz. Nível 1 da hierarquia: deriva de [`00-visao`](../00-visao/README.md) e tem o mesmo nível de `02-requisitos-nao-funcionais`. Não recebe escolhas de tecnologia nem metas de desempenho.

## Estrutura: módulo > capacidade > funcionalidade

| Nível | O que é | Onde fica | Exemplo |
|---|---|---|---|
| **Módulo** | Área de negócio com objetivo próprio, ligada a uma fase do [`roadmap`](../00-visao/roadmap/README.md) | `NN-nome-do-modulo/README.md` | `02-alimentacao` |
| **Capacidade** | Conjunto coeso de funcionalidades dentro do módulo | `NN-modulo/capacidades/<capacidade>/` | `cardapio-semanal` |
| **Funcionalidade** | Requisito com critério de aceite (`RF-<MODULO>-<CAPACIDADE>-NNN`), descrito por histórias, regras de negócio, fluxos e **uso via assistente** | Subpastas da capacidade: `historias-de-usuario/`, `regras-de-negocio/`, `fluxos/`, `uso-via-assistente/` | `RF-ALI-CARDAPIO-001` |

Regras:

- Toda capacidade preenche **uso via assistente** (princípio AI Native, `VIS-PRI-03`).
- Capacidades que tratam dados sensíveis (saúde, medicação, finanças, menores) apontam para [`02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`](../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md).
- Termos seguem o [`glossario`](../00-visao/glossario/README.md).
- Novo módulo: copie [`_template-modulo`](_template-modulo/README.md) com o próximo número livre e registre-o na tabela abaixo.

## Módulos atuais

| Pasta | Módulo | Capacidades | Fase do roadmap |
|---|---|---|---|
| [`01-identidade-e-familia`](01-identidade-e-familia/README.md) | Identidade e família (transversal) | autenticação Google, gestão de família, cadastro de membros (inclui perfil gerenciado de menor), convites | VIS-FASE-0 |
| [`02-alimentacao`](02-alimentacao/README.md) | Alimentação | cardápio semanal, catálogo de receitas, catálogo de alimentos, macros por membro | VIS-FASE-1 |
| [`03-saude-e-exercicios`](03-saude-e-exercicios/README.md) | Saúde e exercícios | treinos, objetivos, progresso | VIS-FASE-2 |
| [`04-assistente-ia`](04-assistente-ia/README.md) | Assistente (transversal) | conversação, catálogo de ferramentas, confirmações e limites | VIS-FASE-0 em diante |
| [`05-backoffice`](05-backoffice/README.md) | Backoffice (operação do produto) | gestão de usuários e famílias, gestão do catálogo base, monitoramento do assistente | VIS-FASE-0 em diante |

## Módulos futuros planejados

Fazem parte da visão de longo prazo (hub centralizador da casa). **Ainda sem pasta**: o número e a sigla são atribuídos quando o módulo for especificado. A ordem é hipótese (`VIS-PQ-09`).

| Módulo (nome provisório) | Escopo resumido | Fase do roadmap | Sensível |
|---|---|---|---|
| `calendario` | Calendário da família e eventos, reunindo o que vem dos outros módulos | VIS-FASE-3 | Não |
| `tarefas-e-lembretes` | Tarefas pontuais com responsável e prazo; lembretes | VIS-FASE-3 | Não |
| `tarefas-domesticas` | Tarefas domésticas (chores) recorrentes com rodízio entre membros | VIS-FASE-3 | Não |
| `medicacao` | Medicações por membro, horários, lembretes e registro de tomadas | VIS-FASE-4 | Sim (saúde) |
| `plano-de-estudo` | Plano de estudo por membro, sessões e acompanhamento | VIS-FASE-5 | Sim, quando de menor |
| `financas` | Orçamento da casa, entradas, despesas e vencimentos | VIS-FASE-6 | Sim (financeiro) |

Se calendário, tarefas e lembretes serão módulos separados ou um só, e se lembrete é um recurso comum a todos os módulos, está em aberto (`VIS-PQ-16` em [`00-visao/glossario`](../00-visao/glossario/README.md#perguntas-em-aberto)).
