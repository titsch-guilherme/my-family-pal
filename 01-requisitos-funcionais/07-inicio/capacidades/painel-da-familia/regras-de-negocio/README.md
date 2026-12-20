---
id: RN-INI-PAINEL
status: proposto
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-20
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-INI-PAINEL-001 | **Formatos do widget:** **retangular** (2 colunas por 1 linha), **quadrado** (1 por 1) e **circular** (1 por 1, com o conteúdo num anel). A grade segue a largura da área do painel: 2 colunas abaixo de 600 dp (celular e foldable), 4 de 600 a 899 dp (tablet e a coluna central da web) e 6 de 900 dp em diante. O circular tem no máximo 220 dp de diâmetro e fica centrado na célula. Nas grades maiores os widgets mantêm o formato e só ganham vizinhos: a ordem de leitura não muda. A saudação, a pilha de avisos, o guia por módulo, os atalhos e o atalho do assistente ocupam a linha inteira. | pedido do responsável em 2026-12-20; ADR-0028 | RF-INI-PAINEL-001 |
| RN-INI-PAINEL-002 | **Ordem fixa:** saudação, guia por módulo (família nova), pilha de avisos, Sequência (circular), Objetivos (circular), Diário da família (retangular), Cardápio de hoje (retangular), Treino de hoje (quadrado), Semana de treinos (quadrado), atalhos e atalho do assistente. Um widget de módulo escondido no ambiente (`RN-INI-RESUMO-006`) não aparece. O membro não escolhe nem reordena os widgets nesta fase [sugestão INI-P-15]. Esta regra substitui a ordem de `RN-INI-RESUMO-008`. | pedido do responsável em 2026-12-20 | RF-INI-PAINEL-001 |
| RN-INI-PAINEL-003 | **Diário da família:** um anel por membro, com o avatar no centro. Com meta de calorias, o anel é o consumido sobre a meta do dia (`RF-ALI-DIARIO-014`), até 100% (acima da meta o anel fica completo e o número mostra o valor). Sem meta, o anel mostra a quantidade de refeições registradas hoje, contra o número de refeições do cardápio do dia (ou 4 sem cardápio). Tocar no membro abre o diário dele no dia de hoje (`RF-ALI-DIARIO-011`). | pedido do responsável em 2026-12-20 | RF-INI-PAINEL-002 |
| RN-INI-PAINEL-004 | **Cardápio de hoje:** as refeições do cardápio do dia na ordem do dia; a próxima, pela janela de `RN-INI-RESUMO-003`, aparece em destaque com o nome do prato; as anteriores aparecem como passadas. O selo "Rascunho" segue `RN-ALI-CARDAPIO-002`. Sem cardápio na semana atual, o widget fica vazio com "Gerar cardápio". | pedido do responsável em 2026-12-20; `RN-INI-RESUMO-003` | RF-INI-PAINEL-003 |
| RN-INI-PAINEL-005 | **Treino de hoje:** para cada membro com plano, o treino de hoje pelo cálculo do módulo 03 (`RN-SAU-TREINO-005`), com horário se o plano tiver; a situação é "feito" (sessão concluída hoje), "em andamento" (`RF-SAU-EXECUCAO-015`), o horário, ou "folga". O título conta os treinos feitos sobre os treinos do dia ("1 de 2 feitos"); folga não conta. Membro sem plano não aparece. Nenhum membro com plano: estado vazio com "Criar plano". | pedido do responsável em 2026-12-20 | RF-INI-PAINEL-004 |
| RN-INI-PAINEL-006 | **Semana de treinos:** sessões concluídas e salvas (`RF-SAU-EXECUCAO-008`) e sessões registradas (`RF-SAU-TREINO-007`) da semana atual, de segunda a domingo no horário local; o total e uma fileira de 7 dias, com um ponto da cor do avatar de cada membro que treinou no dia. Sessão descartada não conta. | pedido do responsável em 2026-12-20 | RF-INI-PAINEL-005 |
| RN-INI-PAINEL-007 | **Objetivos:** o objetivo ativo de quem está usando com o maior andamento (`RF-SAU-OBJETIVO-003`) no anel; com objetivos ativos de outros membros, "+N". Sem objetivo de quem está usando, mostra o de outro membro com o avatar dele. Ninguém com objetivo ativo: estado vazio "Criar objetivo". | pedido do responsável em 2026-12-20 | RF-INI-PAINEL-006 |
| RN-INI-PAINEL-008 | **Dia completo** de um membro, no horário local de quem está usando: registrou no diário pelo menos as refeições do cardápio do dia (sem cardápio, pelo menos 3 refeições) **e** concluiu o treino do plano de hoje, quando há treino no plano (folga e membro sem plano contam só o diário). A comemoração "Dia completo!" aparece uma vez por dia para quem está usando, no Início, e respeita "reduzir movimento" do sistema. [sugestão INI-P-13] | pedido do responsável em 2026-12-20 (gamificação) | RF-INI-PAINEL-007 |
| RN-INI-PAINEL-009 | **Sequência:** número de dias completos seguidos de quem está usando, até ontem, mais hoje quando hoje já está completo. Um dia não completo zera a sequência no dia seguinte; o recorde do membro fica guardado. **Semana da família:** quantos dias da semana atual **todos os adultos** completaram. Sem pontos, ranking ou comparação entre membros. A sequência é calculada a partir dos dados dos módulos donos: o Início não guarda dados próprios além do recorde. [sugestão INI-P-14] | pedido do responsável em 2026-12-20 (gamificação) | RF-INI-PAINEL-008 |
| RN-INI-PAINEL-010 | **Membros no painel:** quem está usando e os membros ativos cujos dados ele pode ver no módulo dono: adultos veem os dados uns dos outros (PQ-028, PQ-144); dependentes aparecem para os adultos. Membros convidados que ainda não entraram não aparecem. Ordem: quem está usando primeiro, depois a ordem da tela Família. Esta regra substitui a última frase de `RN-INI-RESUMO-004`. [sugestão INI-P-12] | pedido do responsável em 2026-12-20; `SAU-P-01`; `RF-ALI-MACRO-007` | RF-INI-PAINEL-002, -004, -005, -006, -010 |
| RN-INI-PAINEL-011 | **Estados de cada widget:** **vazio** (o módulo ainda não tem dados: a arte da marca em blocos, um texto curto e uma ação que leva ao primeiro passo do módulo), **em andamento** (progresso parcial: anel ou contagem e a próxima ação) e **feito** (meta do widget atingida no dia: visto e cor de sucesso). Carregamento, erro e sem conexão seguem `RN-INI-RESUMO-007`, por widget. | pedido do responsável em 2026-12-20 | RF-INI-PAINEL-009 |
| RN-INI-PAINEL-012 | **Visual:** os widgets usam as cores e as formas dos blocos da marca (sálvia, rosé, abeto e nogueira; retângulo de cantos grandes e círculo, ADR-0080): o fundo do estado vazio é um recorte da `mfp-brand-art`, e o anel usa a cor do módulo (Alimentação, Saúde) ou do avatar do membro. A cor nunca é a única pista: cada estado tem texto. | pedido do responsável em 2026-12-20 | RF-INI-PAINEL-001, RF-INI-PAINEL-009 |

## Mensagens ao usuário

| Situação | Texto (sugerido) |
|---|---|
| Títulos dos widgets | "Sequência" · "Objetivos" · "Diário da família" · "Cardápio de hoje" · "Treino de hoje" · "Semana de treinos" (en-US: "Streak" · "Goals" · "Family diary" · "Today's menu" · "Today's workout" · "Week of workouts") |
| Diário, membro sem meta | "{n} refeições" |
| Treino de hoje | "{feitos} de {total} feitos" · "feito" · "folga" · "Em andamento" · ação "Voltar ao treino" |
| Semana de treinos | "{n} treinos" · "Nenhum treino nesta semana" |
| Objetivos | "+{n}" |
| Sequência | "{n} dias" · "Complete hoje para chegar a {n}" · "Recorde: {n} dias" · "Família: {n} de 7 dias" |
| Dia completo | "Dia completo!" |
| Vazios | "Sem cardápio esta semana" · "Gerar cardápio" · "Nenhum plano de treino" · "Criar plano" · "Criar objetivo" · "Registre a primeira refeição" · "Registrar refeição" |
