---
id: RN-ALI-MACRO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2026-12-12
---

# regras-de-negocio — macros-por-membro

Dado de saúde (e de dependente): ver `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-ALI-MACRO-001 | A **meta de macros** é a quantidade **diária** de proteína, carboidrato e gordura, em gramas, de **um** membro. Cada membro tem no máximo uma meta ativa. Ela é opcional. | pedido (iteração 1); (decidido em 2026-12-12, ALI-P-16) | RF-ALI-MACRO-001, -002 |
| RN-ALI-MACRO-002 | Cada macro é opcional, mas ao menos um deve ser informado. Valores: de 0 a 999 g, inteiros. **Calorias derivadas** = 4 × proteína + 4 × carboidrato + 9 × gordura, mostradas só quando os três macros estão definidos. A cobertura (`RN-ALI-CARDAPIO-005`) considera apenas os macros definidos. | pedido (visão: "160 g de proteína por dia"); (decidido em 2026-12-12, ALI-P-02) | RF-ALI-MACRO-001, -002 |
| RN-ALI-MACRO-003 | **Quem define:** o próprio membro adulto sobre a própria meta; o **responsável**, que é qualquer membro adulto da família (decidido em 2026-12-12, revisão r01 do 02), sobre a meta do dependente (autonomia total, sem aprovação do dependente, mesmo com conta vinculada: `RN-IDF-MEMBRO-005`). Dependente com conta vinculada vê e altera a própria meta (revisto em 2026-12-08, revisão r01); o responsável continua podendo alterá-la. Um adulto (administrador ou membro) **pode definir e alterar a meta de outro adulto**, sem delegação (`RN-IDF-MEMBRO-012`). | pedido (iteração 3); (decidido em 2026-12-07, PQ-026); (decidido em 2026-12-07, PQ-028 e PQ-144) | RF-ALI-MACRO-001 a -003 |
| RN-ALI-MACRO-004 | O app não valida metas do ponto de vista nutricional e **nunca calcula nem sugere metas de dependentes**. Para adultos, a única exceção é a meta sugerida de `RF-ALI-MACRO-010`, que a pessoa revisa e aceita (decidido em 2026-12-12, ALI-P-24). Exibe o aviso de que não substitui profissional de saúde na primeira definição, na edição e em toda sugestão calculada. | (decidido em 2026-12-12, ALI-P-15); revisto pela (decidido em 2026-12-12, ALI-P-24) | RF-ALI-MACRO-001, -002, -010 |
| RN-ALI-MACRO-005 | Membro **sem meta** não entra no cálculo do cardápio: come 1 porção padrão em cada refeição e aparece como "sem meta". | pedido (iteração 1: "todos os membros que têm meta"); (decidido em 2026-12-12, ALI-P-04) | RF-ALI-MACRO-003 |
| RN-ALI-MACRO-006 | **Visibilidade:** o valor da meta é visto pelo próprio membro, por **todos os adultos da família** e, no caso de dependente, pelos responsáveis (dependente segue só com os responsáveis). Dependente com conta vê só a própria. Vale para tela e assistente; operadores do backoffice não veem metas. | (decidido em 2026-12-07, PQ-028 e PQ-144; substitui a sugestão `ALI-P-17` de mostrar só a cobertura em % a outros adultos) | RF-ALI-MACRO-007 |
| RN-ALI-MACRO-007 | **Sem delegação:** não há concessão nem revogação de acesso entre adultos; todos os adultos já veem e alteram a meta uns dos outros (`RN-ALI-MACRO-003`, `-006`). Alterações feitas por outra pessoa são registradas com o autor (`RN-ALI-MACRO-010`). | (decidido em 2026-12-07, PQ-028 e PQ-144; anula `ALI-P-19`) | RF-ALI-MACRO-006 |
| RN-ALI-MACRO-008 | Remover a meta tira o membro dos cálculos seguintes; cardápios aprovados não mudam. Membro removido ou que sai da família perde as metas conforme `RN-IDF-FAMILIA-008` e `-011` (exclusão ou exportação, `IDF-P-11`; na exclusão da conta, `RN-IDF-AUTH-010`). | derivado; `IDF-P-11` | RF-ALI-MACRO-005 |
| RN-ALI-MACRO-009 | Alterar a meta não modifica cardápios aprovados (guardam a cobertura da aprovação). O cardápio em rascunho recalcula a cobertura com a meta vigente e avisa que o planejamento pode ser refeito. | (decidido em 2026-12-12, ALI-P-16) | RF-ALI-MACRO-004 |
| RN-ALI-MACRO-010 | Cada alteração gera uma **versão** com data, valores, autor e **origem** (manual ou calculada; a calculada guarda os dados usados na conta). O histórico é visível ao dono da meta, aos demais adultos e ao responsável (no caso do dependente). Retenção: privacidade. | (decidido em 2026-12-12, ALI-P-16) | RF-ALI-MACRO-004, -008 |
| RN-ALI-MACRO-011 | **Dois modos de definir a meta**, escolhidos pela pessoa: **Gramas** (`RN-ALI-MACRO-002`) e **Calorias e %**. No modo Calorias e %: calorias de 800 a 6.000 kcal por dia, inteiras; carboidrato, proteína e gordura em % inteiros que **somam exatamente 100%**; os gramas são derivados (carboidrato e proteína: kcal × % ÷ 4; gordura: kcal × % ÷ 9; arredondados ao inteiro) e guardados como a meta. A meta guarda também as calorias informadas, que valem para o restante do diário (`RN-ALI-DIARIO-003`). Mudar as calorias mantém os %; mudar um % não mexe nos outros (o anel mostra a soma). | referência Lifesum; (decidido em 2026-12-12, ALI-P-23) | RF-ALI-MACRO-009 |
| RN-ALI-MACRO-012 | **Distribuição padrão:** a do objetivo nutricional do membro (perder, manter ou ganhar peso), ou a de "Manter peso" para quem não tem objetivo, conforme `_artefatos/catalogo-de-objetivos-nutricionais`. "Restaurar padrão" volta os % ao padrão e, em meta calculada, as calorias à última sugestão. | referência Lifesum; (decidido em 2026-12-12, ALI-P-23) | RF-ALI-MACRO-011 |
| RN-ALI-MACRO-013 | **Meta sugerida (só adultos):** gasto em repouso **informado pela pessoa** (por exemplo, de um exame ou de um profissional) ou, sem ele, **calculado** pela fórmula de Mifflin-St Jeor (peso, altura, idade e sexo); o gasto em repouso é multiplicado pelo fator do nível de atividade física semanal; ajuste diário = ritmo semanal em kg (% do peso atual × peso) × 7.700 kcal ÷ 7 (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15) (subtraído para perder, somado para ganhar, zero para manter); resultado arredondado a 10 kcal, nunca abaixo do **piso** do sexo informado; distribuição padrão do objetivo. Fórmula, fatores, ritmos, piso e distribuições ficam no artefato `_artefatos/catalogo-de-objetivos-nutricionais`. A tela mostra a conta em linguagem simples. | referência Lifesum; (decidido em 2026-12-12, ALI-P-24) | RF-ALI-MACRO-010 |
| RN-ALI-MACRO-014 | **Objetivo e pesos vêm do módulo Saúde:** o peso atual é o último registro de peso (`RF-SAU-PROGRESSO-*`); se não houver, o valor informado no cálculo vira um registro de progresso. O alvo é o do objetivo de peso ativo (`RN-SAU-OBJETIVO-002`); se não houver, o alvo informado cria esse objetivo. "Perder" exige alvo menor que o peso atual; "Ganhar", maior. Ritmos aceitos, para perder e para ganhar: **0,5% a 1% do peso atual por semana** (0,5%, 0,75% e 1%, com 0,5% marcado como recomendado), mostrados também em kg (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15). | referência Lifesum; derivado (uma casa por dado) | RF-ALI-MACRO-010 |
| RN-ALI-MACRO-015 | **Dados pessoais para a conta** (altura, sexo, data de nascimento e nível de atividade; o gasto em repouso, se a pessoa preferir informar) só são pedidos quando a pessoa abre o cálculo, com a explicação de para que servem, e ficam no perfil de saúde do membro (casa a definir: (decidido em 2026-12-12, ALI-P-25); divergência `DIV-012` com `RN-IDF-MEMBRO-009`). Quem informa o gasto em repouso não precisa de altura, sexo nem data de nascimento; sem nenhum dos dois caminhos, o cálculo não é feito; a meta manual continua disponível. | (decidido em 2026-12-12, ALI-P-25) | RF-ALI-MACRO-010 |
| RN-ALI-MACRO-016 | **Meta calculada envelhece:** quando o último peso registrado difere 2 kg ou mais do peso usado na última conta, a tela de metas avisa e oferece "Recalcular". A meta nunca muda sozinha. Meta manual não recebe aviso. | derivado; (decidido em 2026-12-12, ALI-P-24) | RF-ALI-MACRO-012 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Aviso ao definir meta | "O My Family Pal não substitui orientação de nutricionista ou médico." |
| Nenhum macro informado | "Informe ao menos um macro." |
| Sem meta | "Sem meta definida. Você não entra no cálculo do cardápio." |
| Soma diferente de 100% | "Ajuste para somar 100%." |
| Sugestão calculada | "Esta é uma estimativa a partir dos seus dados. Ela não substitui orientação de nutricionista ou médico." |
| Piso aplicado | "Não sugerimos menos de {piso} kcal por dia. Experimente um ritmo menor." |
| Dado pessoal pedido | "Usamos {dado} só para estimar seu gasto de energia." |
| Meta antiga | "Seu peso mudou {n} kg desde o cálculo." · ação "Recalcular" |
