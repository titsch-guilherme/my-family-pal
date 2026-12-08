---
id: VIS-ROADMAP
status: aprovado
deriva_de: [00-visao/README.md, 00-visao/proposta-de-valor/README.md, 00-visao/personas-e-jornadas/README.md]
afeta: [01-requisitos-funcionais, 08-governanca/backlog]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Roadmap

Fases do My Family Pal, do alicerce aos módulos de longo prazo. Cada fase tem objetivo, escopo, critério de sucesso e o módulo correspondente em `01-requisitos-funcionais`. Sem datas: a duração de cada fase é decidida em `08-governanca/backlog`.

**Status das fases:**

- Fases 0, 1 e 2: ordem **decidida** pelo responsável pelo produto.
- Fases 3 em diante: módulos **decididos** como parte da visão de longo prazo; a **ordem é hipótese** (`VIS-HIP-08`, `VIS-PQ-09`) e será revista ao fim da fase 2.
- Mercado e idioma (decidido em 2026-12-07, `VIS-PQ-01` e `VIS-PQ-04`): EUA primário e Brasil secundário; en-US e pt-BR desde a fase 0, com unidade de medida configurável e catálogo de alimentos dos EUA inicialmente.
- Critérios de sucesso são qualitativos; as metas numéricas estão em aberto (`VIS-PQ-02`).

## Visão geral

```
Fase 0  Fundação ─ identidade, família, convites, dependentes, assistente
   │
Fase 1  Alimentação ─ cardápio semanal único, receitas, alimentos, metas de macros
   │
Fase 2  Saúde e exercícios ─ treinos, objetivos, progresso
   │
   ├─ Fase 3  Organização da casa ─ calendário, tarefas, lembretes, tarefas domésticas   (hipótese de ordem)
   ├─ Fase 4  Medicação                                                                (hipótese de ordem)
   ├─ Fase 5  Plano de estudo                                                          (hipótese de ordem)
   └─ Fase 6  Finanças                                                                 (hipótese de ordem)
```

Em todas as fases: o assistente ganha as ferramentas do módulo entregue (princípio VIS-PRI-03), e o backoffice ganha o que for preciso para operar o módulo.

## Fases

### VIS-FASE-0 — Fundação: identidade, família e assistente

| | |
|---|---|
| Objetivo | Permitir que uma família exista no produto: entrar, criar a família, trazer os membros e conversar com o assistente. Sustenta todos os módulos. |
| Escopo | Introdução e login com Google (aceite de termos de uso e política de privacidade; excluir conta e sair da família no perfil); criação da família; convite por link compartilhado pelo celular; aceite; perfil gerenciado de dependente com vínculo opcional de conta; papéis (membro, administrador, responsável); assistente com as ações desta fase; página comercial em `my-family-pal.com`; backoffice mínimo para operar usuários e famílias (proposta), com dashboard de custos (proposta, PQ-038); en-US e pt-BR desde o início. |
| Personas e jornadas | VIS-PER-01 a 04; VIS-JOR-01, VIS-JOR-02, VIS-JOR-04 |
| Critério de sucesso | Uma família consegue, sem ajuda: criar a família, convidar um adulto que aceita e entra, adicionar um dependente sem conta e fazer pelo assistente as mesmas ações de família que faz nas telas. Nenhuma ação do assistente ultrapassa as permissões de quem pede. |
| Hipóteses validadas aqui | VIS-HIP-01, VIS-HIP-05, VIS-HIP-06, VIS-HIP-07 |
| Módulos em `01` | `01-identidade-e-familia`, `04-assistente-ia`, `05-backoffice` |

### VIS-FASE-1 — Alimentação

| | |
|---|---|
| Objetivo | Tirar da cabeça de quem organiza o trabalho de planejar o que a família come na semana. |
| Escopo | Catálogo de receitas da família; catálogo de alimentos com catálogo base e busca por código de barras; metas de macros por membro (inclusive para dependentes, definidas pelo responsável); cardápio semanal único que usa as receitas da família e busca atender as metas de todos os membros com meta; tudo também pelo assistente. |
| Personas e jornadas | VIS-PER-01, VIS-PER-02, VIS-PER-03; VIS-JOR-03 (planejamento e refeições), VIS-JOR-04 |
| Critério de sucesso | Famílias geram e usam o cardápio semanal por várias semanas seguidas, e a maioria das refeições planejadas vem do catálogo de receitas da família. (Número de semanas e proporções a definir.) |
| Hipóteses validadas aqui | VIS-HIP-02, VIS-HIP-03 |
| Módulo em `01` | `02-alimentacao` |
| Dados sensíveis | Metas de macros são dados de saúde: ver [`privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md). |

### VIS-FASE-2 — Saúde e exercícios

| | |
|---|---|
| Objetivo | Dar a cada membro um lugar para seus treinos e objetivos, ligado à rotina da família. |
| Escopo | Cadastro de treinos; objetivos com valor-alvo; registro de progresso (peso e medidas) ligado aos objetivos; tudo também pelo assistente. |
| Personas e jornadas | VIS-PER-02, VIS-PER-04, VIS-PER-01; VIS-JOR-03 (saúde), VIS-JOR-04 |
| Critério de sucesso | Membros adultos registram progresso com regularidade, boa parte pelo assistente, e continuam usando o cardápio da fase 1. (Frequência e proporções a definir.) |
| Hipóteses validadas aqui | VIS-HIP-04, VIS-HIP-09 (início) |
| Módulo em `01` | `03-saude-e-exercicios` |
| Dados sensíveis | Peso, medidas e objetivos: ver [`privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md). Adultos veem e editam as informações uns dos outros (decidido em 2026-12-07, PQ-028); dependentes ficam com os responsáveis. |

### VIS-FASE-3 — Organização da casa: calendário, tarefas, lembretes e tarefas domésticas *(ordem: hipótese)*

| | |
|---|---|
| Objetivo | Tornar o produto o lugar único dos compromissos e afazeres da casa e distribuir o trabalho entre os membros. É o passo que mais aproxima o produto da visão de hub. |
| Escopo (a especificar) | Calendário da família com eventos; tarefas pontuais com responsável e prazo; lembretes; tarefas domésticas recorrentes com rodízio; o que foi planejado nas fases 1 e 2 (refeições, treinos) aparece no calendário. |
| Critério de sucesso (proposta) | Famílias deixam de usar outra ferramenta para a agenda e os afazeres da casa; as tarefas domésticas são distribuídas entre mais de um membro. |
| Decisão pendente | Fontes externas (agendas de fora) entram ou não (`VIS-PQ-05`); lembrete é módulo próprio ou recurso comum (`VIS-PQ-16`). |
| Módulos em `01` (planejados) | `calendario`, `tarefas-e-lembretes`, `tarefas-domesticas` (nomes provisórios; ver [`01-requisitos-funcionais/README.md`](../../01-requisitos-funcionais/README.md)) |

### VIS-FASE-4 — Medicação *(ordem: hipótese)*

| | |
|---|---|
| Objetivo | Ninguém da família esquece um remédio, e o responsável acompanha os remédios dos dependentes. |
| Escopo (a especificar) | Medicações por membro com dose e horários; lembretes; registro de tomadas; acompanhamento pelo responsável. O produto não prescreve. |
| Critério de sucesso (proposta) | Famílias que usam o módulo registram as tomadas com regularidade e relatam menos esquecimentos. |
| Dados sensíveis | Dado de saúde de alta sensibilidade: ver [`privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md). |
| Decisão pendente | Escopo (receitas médicas, estoque) em aberto (`VIS-PQ-12`). |
| Módulo em `01` (planejado) | `medicacao` |

### VIS-FASE-5 — Plano de estudo *(ordem: hipótese)*

| | |
|---|---|
| Objetivo | Organizar e acompanhar a rotina de estudo dos membros. |
| Escopo (a especificar) | Plano de estudo por membro com matérias, metas e sessões; sessões no calendário; acompanhamento pelo responsável no caso de dependentes. |
| Critério de sucesso (proposta) | Membros com plano cumprem as sessões planejadas e o responsável acompanha sem precisar de outra ferramenta. |
| Decisão pendente | Público (filhos, adultos ou ambos) em aberto (`VIS-PQ-13`). |
| Módulo em `01` (planejado) | `plano-de-estudo` |

### VIS-FASE-6 — Finanças *(ordem: hipótese)*

| | |
|---|---|
| Objetivo | Dar visão única do dinheiro da casa: quanto se planeja gastar e quanto se gastou. |
| Escopo (a especificar) | Orçamento por categoria e período; lançamentos de entradas e despesas; vencimentos com lembrete e no calendário; ligação com outros módulos (ex.: gastos com alimentação). O produto não movimenta dinheiro. |
| Critério de sucesso (proposta) | Famílias acompanham o orçamento mensal no produto, sem planilha paralela. |
| Dados sensíveis | Dados financeiros: ver [`privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md). |
| Decisão pendente | Integração com bancos ou só registro manual/assistido (`VIS-PQ-05`, `VIS-PQ-11`). |
| Módulo em `01` (planejado) | `financas` |

## Como uma fase avança

1. **Antes de especificar:** persona e jornada da fase descritas aqui e em `personas-e-jornadas`; hipóteses da fase identificadas.
2. **Especificação:** módulo criado em `01` a partir de `_template-modulo`, com "uso via assistente" em todas as capacidades; RNF revisados em `02` (em especial privacidade para módulos sensíveis).
3. **Pronta para lançamento:** critérios de aceite cobertos e rastreabilidade atualizada (`06-qualidade`).
4. **Fim da fase:** critério de sucesso avaliado; visão e ordem das próximas fases revistas e registradas em `08-governanca/atas-e-decisoes`.

## Perguntas em aberto

| ID | Pergunta |
|---|---|
| VIS-PQ-02 | Metas numéricas dos critérios de sucesso de cada fase. |
| VIS-PQ-09 | Ordem dos módulos depois da fase 2. A proposta coloca organização da casa primeiro por ser a mais próxima da ideia de hub e por servir de base (calendário e lembretes) para medicação, estudo e finanças. |
| VIS-PQ-21 | As fases 1 e 2 podem ser lançadas juntas ou precisam ser sequenciais? |
| VIS-PQ-22 | A página comercial em `my-family-pal.com` entra na fase 0 (lançamento) ou antes, para lista de espera? |
