---
id: RN-ALI-DIARIO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2026-12-12
---

# regras-de-negocio — diario-alimentar

Dado de saúde (e de dependente): ver `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. Toda a capacidade depende de (decidido em 2026-12-12, ALI-P-21).

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-ALI-DIARIO-001 | O **diário** pertence a **um membro** e a **um dia** (data local do aparelho de quem registra). Um **registro** tem: tipo (alimento, receita, refeição do cardápio ou calorias rápidas), item de origem, quantidade, medida, refeição, autor e hora. As calorias, os macros e os nutrientes são **copiados no momento do registro**: editar ou excluir o alimento ou a receita depois não muda registros passados. Editar a quantidade de um registro recalcula a partir dos valores copiados. | referência Lifesum; derivado (mesma lógica de `RN-ALI-RECEITA-006`) | RF-ALI-DIARIO-001, -003, -005, -008 |
| RN-ALI-DIARIO-002 | **Refeições do diário:** as cinco de `RN-INI-RESUMO-003`, com os mesmos nomes ("Café da manhã", "Almoço", "Lanche da tarde", "Jantar", "Lanche da noite"); o diário mostra sempre as cinco, mesmo quando o cardápio não usa o lanche da noite. Ao registrar no dia de hoje, a refeição já vem escolhida pela **janela do horário** de `RN-INI-RESUMO-003`; em outro dia, vem "Café da manhã". | (decidido em 2026-12-10, INI-P-03 e INI-P-08) | RF-ALI-DIARIO-001, -003 |
| RN-ALI-DIARIO-003 | **Totais do dia:** consumido = soma dos registros; **restante** = meta − consumido, por calorias e por macro definido na meta (`RN-ALI-MACRO-002`, `-011`). Quando o consumido passa da meta, o app mostra "Acima" e "+{n} kcal", sem cor de erro (não é falha do usuário). Sem meta: só o consumido. | referência Lifesum; derivado | RF-ALI-DIARIO-001 |
| RN-ALI-DIARIO-004 | **Faixa recomendada por refeição:** só para quem tem meta de calorias. Participação de cada refeição na meta e tolerância vêm do artefato `_artefatos/catalogo-de-objetivos-nutricionais` (`mealDistribution`); há duas distribuições, com e sem lanche da noite, escolhidas pelo uso do lanche da noite no cardápio da família (`RN-ALI-CARDAPIO-003`). Faixa = meta × (participação ± tolerância), arredondada a 10 kcal. É informação, nunca bloqueio. | referência Lifesum; (decidido em 2026-12-12, ALI-P-29) | RF-ALI-DIARIO-013 |
| RN-ALI-DIARIO-005 | **Datas:** o diário aceita hoje e dias passados para registrar, sem limite além da retenção de privacidade. **Dias futuros mostram o planejado:** as refeições do cardápio da semana, com a porção do membro, e o **consumo estimado** do dia se ele seguir o cardápio (calorias e macros, contra a meta). O planejado não é registro: não conta no consumido até virar registro ("Comi o planejado" no dia) e muda quando o cardápio muda. Sem cardápio para o dia, o dia futuro fica vazio com o atalho para o cardápio. | decidido em 2026-12-12, revisão r01 do 02, ALI-P-31 | RF-ALI-DIARIO-002 |
| RN-ALI-DIARIO-006 | **Quantidade e medida:** quantidade maior que 0 e até 9.999, com até duas casas decimais (passo 0,25 sugerido nos controles); medida = uma das medidas do alimento (`RN-ALI-ALIMENTO-013`), gramas, ou mililitros quando o alimento é líquido; em receita, a medida é "porção". Calorias e macros do registro são recalculados a cada mudança, antes de salvar. | referência Lifesum ("How much?") | RF-ALI-DIARIO-003, -004, -005, -008 |
| RN-ALI-DIARIO-007 | **"Comi o planejado":** disponível em uma refeição do diário quando o cardápio da semana (rascunho ou aprovado) tem aquela refeição no dia. Abre a folha "Registrar <refeição>" com **cada item** da refeição planejada, marcado, com a **porção do membro** calculada no cardápio (`RN-ALI-CARDAPIO-004`), ou 1 porção para quem não tem meta. O membro desmarca o que não comeu, muda a quantidade ou troca um item (`RN-ALI-DIARIO-020`) e toca em **"Registrar tudo"**: o diário ganha **um registro por item** marcado, cada um com a ligação com a refeição do cardápio ("do cardápio"), editável e removível como qualquer registro. Aprovar ou mudar o cardápio depois não altera o diário. (folha e um registro por item decididos em 2026-12-16, DEC-526) | derivado do cardápio único da família; feedback ALI-08 | RF-ALI-DIARIO-006 |
| RN-ALI-DIARIO-008 | **Quem vê e registra:** o próprio membro; **todo adulto** vê e edita o diário de outro adulto (regra de adultos, decidida em 2026-12-07, aplicada ao diário) (decidido em 2026-12-12, ALI-P-22); o diário do dependente é visto e editado pelos **responsáveis**, que são todos os adultos da família (decidido em 2026-12-12, revisão r01 do 02); dependente com conta vinculada vê e registra só o próprio. Cada registro guarda o autor. Operadores do backoffice não veem diários. | (decidido em 2026-12-07, permissões entre adultos); (decidido em 2026-12-12, ALI-P-22) | RF-ALI-DIARIO-011 |
| RN-ALI-DIARIO-009 | **Favoritos** são da família (DEC-1563) e aceitam alimentos e receitas: o que um membro marca ou desmarca vale para todos. **Recentes** = até 20 itens distintos registrados pelo membro nos últimos 30 dias, do mais recente ao mais antigo, com a última quantidade e medida usadas. | referência Lifesum | RF-ALI-DIARIO-009 |
| RN-ALI-DIARIO-010 | **Copiar refeição:** copia todos os registros de uma refeição de outro dia (passado) para uma refeição do dia aberto, somando aos que já existem. Os valores copiados são os do registro de origem (`RN-ALI-DIARIO-001`). | derivado | RF-ALI-DIARIO-010 |
| RN-ALI-DIARIO-011 | **Calorias rápidas:** calorias obrigatórias, de 1 a 5.000 kcal, inteiras; proteína, carboidrato e gordura opcionais (0 a 500 g); descrição opcional, até 60 caracteres (padrão "Calorias rápidas"). | derivado | RF-ALI-DIARIO-007 |
| RN-ALI-DIARIO-012 | **Avisos de restrição:** registrar um item marcado com um alérgeno ou incompatível com a dieta do membro (`RN-ALI-RESTRICAO-003`) mostra um aviso com o motivo antes de registrar; **não bloqueia**. | (decidido em 2026-12-12, ALI-P-26) | RF-ALI-DIARIO-003 |
| RN-ALI-DIARIO-013 | **Nutrientes do dia:** soma de cada nutriente do artefato `_artefatos/catalogo-de-nutrientes` entre os registros que o informam; quando algum registro do dia não informa o nutriente, o total é marcado como **parcial**, com o número de itens sem o dado. Calorias rápidas sem macros não entram no parcial de macros. | (decidido em 2026-12-12, ALI-P-27) | RF-ALI-DIARIO-012 |
| RN-ALI-DIARIO-014 | **Retenção e exclusão:** os registros seguem a retenção de dados de saúde de `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`; saem com o membro conforme `RN-IDF-FAMILIA-008` e `-011` e são apagados na exclusão da conta (`RN-IDF-AUTH-010`). | derivado | RF-ALI-DIARIO-001 |
| RN-ALI-DIARIO-015 | **Resumo do dia:** consumido = soma das calorias dos registros do dia; restante = meta − consumido (só com meta de calorias, `RN-ALI-MACRO-001`); acima da meta mostra a diferença positiva sem cor de erro. Cada macro com meta mostra consumido / meta em gramas. **Calorias gastas em exercício não entram** no restante nem são estimadas nesta fase. | referência Lifesum; (decidido em 2026-12-12, ALI-P-34) | RF-ALI-DIARIO-014 |
| RN-ALI-DIARIO-016 | **Botão "Adicionar":** abre a escolha entre as cinco refeições do diário (`RN-ALI-DIARIO-002`) e "Exercício"; a refeição da janela atual (`RN-INI-RESUMO-003`) vem em destaque quando o dia aberto é hoje. "Exercício" leva ao registro rápido de treino do módulo 03 (`RF-SAU-TREINO-007`), que continua dono desse dado. | referência Lifesum | RF-ALI-DIARIO-015 |
| RN-ALI-DIARIO-017 | **Situação da refeição:** com faixa recomendada (`RN-ALI-DIARIO-004`), a refeição fica "Abaixo da faixa", "Dentro da faixa" ou "Acima da faixa"; a situação é só informativa, sem cor de erro. A distribuição em % usa as calorias de cada macro (4/4/9 kcal por g, `RN-ALI-ALIMENTO-016`). | referência Lifesum | RF-ALI-DIARIO-016 |
| RN-ALI-DIARIO-018 | **Vários de uma vez:** até 20 itens escolhidos por vez, cada um com quantidade e medida próprias (padrão: a última usada ou a porção padrão); registrar cria um registro por item, todos na mesma refeição e no mesmo dia. Sair com itens escolhidos pede confirmação. | referência Lifesum | RF-ALI-DIARIO-017 |
| RN-ALI-DIARIO-019 | **Sem conexão:** o diário é **só leitura**, com os dias já guardados no aparelho (ADR-0042, offline first só para leitura). Registrar, editar, remover, "Comi o planejado", copiar refeição e cadastrar alimento pedem conexão; o botão mostra o aviso de sem conexão e nada fica em fila. | decidido em 2026-12-12, revisão r01 do 02, ALI-P-36 | RF-ALI-DIARIO-003, RF-ALI-DIARIO-008 |
| RN-ALI-DIARIO-020 | **Trocar um item:** ao trocar um item da refeição planejada por outro alimento ou receita, o app **sugere a quantidade que mantém as calorias** do item trocado (calorias do item ÷ calorias por unidade da medida padrão do novo item), arredondada ao passo da medida (0,25 porção numa receita; 5 g ou 5 ml, ou 0,25 unidade, num alimento). O membro pode mudar a quantidade antes de registrar. Sem calorias no item trocado, o novo item vem com a medida padrão. (decidido em 2026-12-16, DEC-526) | feedback ALI-07 | RF-ALI-DIARIO-006 |

## Estados (se aplicável)

Registro: não tem estados; existe ou foi removido. A remoção pode ser desfeita por alguns segundos na mesma tela (`RF-ALI-DIARIO-008`).

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Restante | "Restam {n} kcal" |
| Acima da meta | "Acima" · "+{n} kcal" |
| Sem meta | "Defina uma meta para ver quanto falta." · ação "Definir meta" |
| Faixa recomendada | "Recomendado {min} a {max} kcal" |
| Dia futuro | "Planejado no cardápio. Consumo estimado se seguir o planejado." |
| Dia futuro sem cardápio | "Ainda não há cardápio para este dia." |
| Aviso de alergia | "Contém {alérgeno}, que está nas alergias de {membro}." |
| Aviso de dieta | "Não é {dieta}: contém {motivo}." |
| Removido | "Item removido." · ação "Desfazer" |
| Nutriente parcial | "Parcial: {n} item(ns) sem este dado" |
| Situação da refeição | "Abaixo da faixa" · "Dentro da faixa" · "Acima da faixa" |
| Sair com escolhidos | "Descartar {n} itens escolhidos?" · "Descartar" · "Continuar escolhendo" |
