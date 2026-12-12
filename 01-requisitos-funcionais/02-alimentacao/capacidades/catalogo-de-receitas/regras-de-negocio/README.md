---
id: RN-ALI-RECEITA
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2026-12-12
---

# regras-de-negocio — catalogo-de-receitas

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-ALI-RECEITA-001 | Uma receita pertence a uma família e é visível a todos os membros. Só membros adultos criam, editam e excluem. O app registra quem criou. | pedido (iteração 1); [sugestão ALI-P-10] | RF-ALI-RECEITA-001, -003 a -005 |
| RN-ALI-RECEITA-002 | Campos: nome (1 a 80 caracteres, obrigatório); **categoria** (obrigatória: Café da manhã, Almoço e jantar ou Lanche); tempo de preparo em minutos (inteiro de 1 a 600); **porções** = rendimento (inteiro de 1 a 50); ingredientes; modo de preparo (texto opcional, até 4000 caracteres). | protótipo | RF-ALI-RECEITA-002, -003 |
| RN-ALI-RECEITA-003 | Cada **ingrediente** é um alimento (do catálogo base ou da família) com quantidade maior que 0, em gramas (ou mililitros para líquidos) como valor interno; a interface mostra e aceita a unidade configurada no app (conversão só na apresentação, `RN-ALI-ALIMENTO-011`). Mesmo alimento não aparece duas vezes na receita. Mínimo de 1 ingrediente. Medidas do alimento aceitas como entrada, convertidas para g ou mL (`RN-ALI-ALIMENTO-013`, [sugestão ALI-P-28]) (antes desta revisão: sem medidas caseiras nesta fase). | pedido (iteração 1); [sugestão ALI-P-09]; (decidido em 2026-12-07, PQ-147: unidade configurável) | RF-ALI-RECEITA-003 |
| RN-ALI-RECEITA-004 | **Macros da receita**: para cada ingrediente, quantidade / 100 × valores por 100 g; a soma dividida pelo número de porções dá kcal, proteína, carboidrato e gordura **por porção**. São derivados, nunca digitados. A precisão é mantida no cálculo; só a exibição arredonda (kcal inteiras, macros com uma casa nos detalhes). | pedido (iteração 1) | RF-ALI-RECEITA-006 |
| RN-ALI-RECEITA-005 | A receita referencia os alimentos; se um alimento da família é editado, os macros das receitas que o usam são recalculados. Alimento do catálogo base desativado continua válido nas receitas existentes. | derivado | RF-ALI-RECEITA-004, -006 |
| RN-ALI-RECEITA-006 | Cardápios guardam, em cada refeição, uma cópia do nome e dos macros por porção da receita no momento em que ela foi colocada. Editar ou excluir a receita depois **não** altera cardápios existentes (nem os rascunhos). Excluir pede confirmação simples e avisa em quais semanas ela aparece. | [sugestão ALI-P-10] | RF-ALI-RECEITA-004, -005 |
| RN-ALI-RECEITA-007 | Uma receita só é considerada pelo cardápio se tem ao menos 1 ingrediente e 1 porção; a **categoria** define em que refeições ela pode entrar (`RN-ALI-CARDAPIO-003`). | derivado | RF-ALI-RECEITA-003 |
| RN-ALI-RECEITA-008 | A busca ignora maiúsculas e acentos e procura no nome; o filtro de categoria "Todas" não filtra. A lista é ordenada por nome. | protótipo | RF-ALI-RECEITA-001 |
| RN-ALI-RECEITA-009 | **Foto:** opcional, uma por receita, da galeria ou da câmera; formatos e tamanho máximo seguem os RNF de armazenamento de mídia. Visível a todos os membros da família, como a receita. | referência Lifesum | RF-ALI-RECEITA-007 |
| RN-ALI-RECEITA-010 | **Valores por ingrediente:** kcal e macros de cada ingrediente na quantidade de uma porção (quantidade ÷ porções). Nutrientes da porção: soma dos nutrientes informados (`RN-ALI-ALIMENTO-014`), marcada como parcial quando falta dado em algum ingrediente. | referência Lifesum; [sugestão ALI-P-27] | RF-ALI-RECEITA-009 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Salvar sem ingredientes | "Adicione ao menos um ingrediente." |
| Excluir receita em cardápio | "Esta receita está nos cardápios de {semanas}. Os cardápios já planejados não mudam. Excluir mesmo assim?" |
| Receita editada com cardápio existente | "O cardápio da semana continua com a versão antiga. Gere de novo para usar a nova." |
