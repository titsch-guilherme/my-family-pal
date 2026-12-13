---
id: REV-ALI-2026-12-12-r01
status: registrado
deriva_de: [10-revisoes-de-requisitos/02-alimentacao/revisoes/2026-12-12-r01/decisoes.json]
afeta: [01-requisitos-funcionais/02-alimentacao]
atualizado: 2026-12-12
---

# Rodada 2026-12-12-r01 — 02-alimentacao

Revisor: **Guilherme** · exportado em 2026-12-12T14:51:04.713Z · registrado em 2026-12-12T20:42:58

Resultado: **25 aprovados**, **9 rejeitados (retrabalho)**, 104 sem decisão, de 138 itens.

## Retrabalho (rejeitados)

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Módulo | MOD-ALI | 02-alimentacao | Qualquer membro adulto da familia gerencia os dependentes, nao é apenas o admnistrador |
| Pergunta em aberto | ALI-P-14 | Outros nutrientes (fibras, sódio, açúcar adicionado) entram? Famílias podem querer limitar açúcar adicionado e ultraprocessados (hipótese a validar) | por enquanto a penas a visalizaçao desses micro nutrientes, mas sem efeito no cardapio |
| Pergunta em aberto | ALI-P-15 | O app sugere metas ou limites (ex.: para crianças)? | para perda de peso ou ganho de peso usar o range de variacao de 0.5% a 1% corporal baseado no consumo basal informado pelo usuário, ou calculado baseado em peso altura e nivel de atividade fisica semanal |
| Pergunta em aberto | ALI-P-16 | A meta varia por dia da semana (treino/descanso)? Guarda-se histórico de alterações? | por enquanto não manter uma meta unica para a semana, gasto calorio extra baseado em atividade fisica fica no backlog |
| Pergunta em aberto | ALI-P-31 | O diário aceita **datas futuras**? | sim, o diario aceita as entradas com o planejamento do cardápio e ja fica calculado o consumo estimado caso o membro siga o planejamento |
| Pergunta em aberto | ALI-P-33 | O assistente registra refeições a partir de uma **descrição livre** ("comi dois ovos e um pão")? | Mover esses requisitos para o modulo do assistente, adiar essa decisao |
| Pergunta em aberto | ALI-P-36 | O diário aceita **registro sem conexão** (exceção ao ADR-0042)? | açoes são online first, offline first é apenas leitura |
| ADR | ADR-0024 | Provedor de LLM: Amazon Bedrock (proposto) | adiar para quando o modulo do assistente for desenvolvido |
| ADR | ADR-0046 | Catálogo base de alimentos: cópia própria e versionada, USDA FoodData Central e Open Food Facts (banco separado sob ODbL) | Incluir Open Food Facts  e add backlog para area de licenças no modulo 01 |

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Pergunta em aberto | ALI-P-02 | A meta é em gramas de macros, em calorias, ou ambos? | — |
| Pergunta em aberto | ALI-P-03 | O que significa "meta atendida"? O protótipo mostra cobertura entre 93% e 102% | — |
| Pergunta em aberto | ALI-P-04 | Como as porções por membro são definidas? O protótipo mostra porções diferentes por pessoa (ex.: 1,5 / 1 / 1,2) | — |
| Pergunta em aberto | ALI-P-05 | Quem gera, ajusta e aprova o cardápio? Editar um cardápio aprovado o devolve a rascunho? | — |
| Pergunta em aberto | ALI-P-06 | Restrições e preferências: pedidos pontuais ("sem peixe") valem só para a geração? Existem restrições permanentes por membro (alergias, evitar ultraprocessados, açúcar adicionado)? | — |
| Pergunta em aberto | ALI-P-07 | O que fazer quando o catálogo de receitas não permite atingir as metas (poucas receitas, metas incompatíveis)? | — |
| Pergunta em aberto | ALI-P-08 | Quantas vezes uma receita pode repetir na semana? | — |
| Pergunta em aberto | ALI-P-10 | Quem edita e exclui receitas? A exclusão afeta cardápios já planejados? | — |
| Pergunta em aberto | ALI-P-11 | Existe um catálogo de receitas pré-cadastradas pela plataforma? | — |
| Pergunta em aberto | ALI-P-13 | Alimento do catálogo base pode ser alterado pela família? Alterações no base afetam receitas existentes? | — |
| Pergunta em aberto | ALI-P-18 | A lista de compras semanal (derivada do cardápio) entra neste módulo? Organizar as compras é parte da rotina de quem planeja (hipótese a validar) | — |
| Pergunta em aberto | ALI-P-20 | Cardápios de semanas passadas são guardados? Por quanto tempo? | — |
| Pergunta em aberto | ALI-P-21 | O módulo ganha um **diário alimentar** (o que cada membro comeu), como no Lifesum? Hoje o módulo só planeja | — |
| Pergunta em aberto | ALI-P-22 | Quem vê e registra o diário de outro membro? | — |
| Pergunta em aberto | ALI-P-23 | A meta pode ser definida por **calorias e distribuição em %**, além de gramas? | — |
| Pergunta em aberto | ALI-P-24 | O app **calcula uma meta sugerida** a partir do objetivo de peso (revê `ALI-P-15`)? | — |
| Pergunta em aberto | ALI-P-25 | Onde ficam altura, sexo, data de nascimento e nível de atividade? `RN-IDF-MEMBRO-009` diz que o app não coleta data de nascimento, mas `RF-SAU-PROGRESSO-008` já pede sexo e idade (`DIV-012`) | — |
| Pergunta em aberto | ALI-P-26 | **Restrições permanentes** por membro (dieta e alergias) entram agora (revê `ALI-P-06`)? | — |
| Pergunta em aberto | ALI-P-27 | **Nutrientes além dos macros** (fibras, açúcares, sódio…) entram (revê `ALI-P-14`)? | — |
| Pergunta em aberto | ALI-P-28 | **Medidas caseiras e porções nomeadas** (fatia, colher, xícara) entram (revê parte de `ALI-P-09`)? | — |
| Pergunta em aberto | ALI-P-29 | O diário mostra uma **faixa recomendada de calorias por refeição**? | — |
| Pergunta em aberto | ALI-P-30 | Hábitos (água), programas prontos (ex.: "Sugar Detox"), comparar produtos no leitor e registro por foto entram? | — |
| Pergunta em aberto | ALI-P-32 | Existe um selo de **alimento verificado**? | — |
| Pergunta em aberto | ALI-P-34 | O diário mostra **calorias gastas em exercício** e as soma ao restante, como o Lifesum ("Burned")? | — |
| Pergunta em aberto | ALI-P-35 | Onde fica o **Diário** na navegação? `RN-APP-NAV-008` (aprovada) dá a Alimentação as seções Cardápio · Receitas · Alimentos (`DIV-014`) | — |

## Atenção

Estes itens mudaram entre a geração da página e o registro; a decisão vale para a versão revisada e a próxima auditoria os marca como alterados:

- MOD:02-alimentacao
- PQ:ALI-P-02
- PQ:ALI-P-03
- PQ:ALI-P-04
- PQ:ALI-P-05
- PQ:ALI-P-06
- PQ:ALI-P-07
- PQ:ALI-P-08
- PQ:ALI-P-10
- PQ:ALI-P-11
- PQ:ALI-P-13
- PQ:ALI-P-14
- PQ:ALI-P-15
- PQ:ALI-P-16
- PQ:ALI-P-18
- PQ:ALI-P-20
- PQ:ALI-P-21
- PQ:ALI-P-22
- PQ:ALI-P-23
- PQ:ALI-P-24
- PQ:ALI-P-25
- PQ:ALI-P-26
- PQ:ALI-P-27
- PQ:ALI-P-28
- PQ:ALI-P-29
- PQ:ALI-P-30
- PQ:ALI-P-31
- PQ:ALI-P-32
- PQ:ALI-P-33
- PQ:ALI-P-34
- PQ:ALI-P-35
- PQ:ALI-P-36
- ADR:ADR-0046

