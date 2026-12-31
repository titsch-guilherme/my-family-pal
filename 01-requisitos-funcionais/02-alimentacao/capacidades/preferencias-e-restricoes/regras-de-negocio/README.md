---
id: RN-ALI-RESTRICAO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2026-12-31
---

# regras-de-negocio — preferencias-e-restricoes

Alergia e intolerância são dado de saúde (e de dependente): `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. Toda a capacidade depende de (decidido em 2026-12-12, ALI-P-26).

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-ALI-RESTRICAO-001 | As **restrições** de um membro são: no máximo **uma dieta** e **zero ou mais alergias e intolerâncias**, sempre escolhidas do artefato `_artefatos/catalogo-de-restricoes-alimentares` (sem texto livre nesta fase). | referência Lifesum; (decidido em 2026-12-12, ALI-P-26) | RF-ALI-RESTRICAO-001, -002 |
| RN-ALI-RESTRICAO-002 | Cada dieta do catálogo diz o que exclui (por exemplo, vegetariana exclui carnes, aves, peixes e frutos do mar). Uma alergia ou intolerância aponta para um ou mais alérgenos (intolerância à lactose → leite; doença celíaca ou intolerância ao glúten → trigo, centeio e cevada). | artefato `_artefatos/catalogo-de-restricoes-alimentares` | RF-ALI-RESTRICAO-001, -002 |
| RN-ALI-RESTRICAO-003 | Um alimento guarda os **alérgenos que contém** e as **dietas com que é compatível**, ambos do catálogo, e o estado "não informado" quando ninguém informou. Uma receita **herda** os alérgenos dos ingredientes e só é compatível com uma dieta se todos os ingredientes forem. Ingrediente "não informado" deixa a receita "parcialmente informada". | derivado | RF-ALI-RESTRICAO-005, -006 |
| RN-ALI-RESTRICAO-004 | **Cardápio:** ao gerar, uma receita só entra numa refeição se for compatível com as restrições de **todos os membros que comem aquela refeição** (por padrão, todos os membros da família). Receita parcialmente informada entra, com o aviso de que faltam dados. As preferências pontuais de `RN-ALI-CARDAPIO-008` continuam valendo e se somam. | derivado do cardápio único da família; (decidido em 2026-12-12, ALI-P-26) | RF-ALI-RESTRICAO-004 |
| RN-ALI-RESTRICAO-005 | Quando as restrições deixam receitas de menos, o app gera o melhor possível e avisa (`RN-ALI-CARDAPIO-007`), dizendo quais restrições mais limitaram. Troca manual por receita incompatível pede confirmação e nomeia o membro afetado. | (decidido em 2026-12-12, ALI-P-07); derivado | RF-ALI-RESTRICAO-004 |
| RN-ALI-RESTRICAO-006 | **Avisos:** detalhe do alimento, detalhe da receita, escolha à mão no cardápio e registro no diário avisam quando há conflito com as restrições do membro em foco (no cardápio: de qualquer membro da família). Avisos informam e nunca bloqueiam, exceto a pergunta de confirmação da troca manual. **Restrição não lida não é ausência de restrição:** o app só diz que ninguém tem restrição ("sem restrições à mesa", em "Gerar cardápio") depois de ler as de todos os membros da família. Se não leu as de alguém, a página da refeição diz de quem e oferece "Tentar de novo", sem esconder os avisos dos outros, e a escolha à mão no cardápio sempre pede confirmação, dizendo também quem não foi lido. Se nem a lista de membros foi lida, a confirmação diz "Não foi possível ler as restrições de todos." / "We couldn't read everyone's restrictions." (ALI-P-78). Com vários itens, o aviso é um só (`RN-ALI-CARDAPIO-027`). | derivado; (decidido em 2026-12-31, ALI-P-67), (decidido em 2026-12-31, ALI-P-68), (decidido em 2026-12-31, ALI-P-69) | RF-ALI-RESTRICAO-004, -005 |
| RN-ALI-RESTRICAO-007 | **Quem vê e altera:** o próprio membro adulto; outro adulto (regra de adultos, decidida em 2026-12-07); o responsável (qualquer adulto da família (decidido em 2026-12-12, revisão r01 do 02)), no caso de dependente; dependente com conta vinculada vê e altera as próprias (mesma regra da meta, `RN-ALI-MACRO-003`). A primeira abertura mostra o aviso de saúde. | (decidido em 2026-12-07, permissões entre adultos; revisto em 2026-12-08 para dependentes) | RF-ALI-RESTRICAO-001 a -003 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Aviso de saúde | "Os avisos dependem do que está informado nos alimentos. Eles não substituem orientação médica." |
| Conflito de alergia | "Contém {alérgeno}: atenção à {restrição} de {membro}." |
| Alimento sem dados | "Alérgenos não informados" |
| Cardápio limitado | "Poucas receitas compatíveis com as restrições da família." |
| Troca incompatível | "{membro} tem {restrição}. Trocar mesmo assim?" |
| Ninguém com restrição, em "Gerar cardápio" | "sem restrições à mesa" (en-US: "with no restrictions at the table") |
| Restrições não lidas, uma pessoa | "Não foi possível ler as restrições de {membro}." (en-US: "We couldn't read {member}'s restrictions.") · ação "Tentar de novo" |
| Restrições não lidas, várias pessoas | "Não foi possível ler as restrições de {membros}." (en-US: "We couldn't read the restrictions of {members}.") · ação "Tentar de novo" |
