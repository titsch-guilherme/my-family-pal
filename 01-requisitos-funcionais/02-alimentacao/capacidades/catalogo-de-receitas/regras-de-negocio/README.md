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
| RN-ALI-RECEITA-001 | Uma receita pertence a uma família e é visível a todos os membros. Só membros adultos criam, editam e excluem. O app registra quem criou. | pedido (iteração 1); (decidido em 2026-12-12, ALI-P-10) | RF-ALI-RECEITA-001, -003 a -005 |
| RN-ALI-RECEITA-002 | Campos: nome (1 a 80 caracteres, obrigatório); **refeições em que se aplica** (ao menos uma, várias permitidas: Café da manhã, Almoço e jantar, Lanches; decidido em 2026-12-12, revisão r02 do módulo 02); tempo de preparo em minutos (inteiro de 1 a 600); **porções** = rendimento (inteiro de 1 a 50); ingredientes; modo de preparo (texto opcional, até 4000 caracteres). | protótipo | RF-ALI-RECEITA-002, -003 |
| RN-ALI-RECEITA-003 | Cada **ingrediente** é um alimento (do catálogo base ou da família) com quantidade maior que 0, em gramas (ou mililitros para líquidos) como valor interno; a interface mostra e aceita a unidade configurada no app (conversão só na apresentação, `RN-ALI-ALIMENTO-011`). Mesmo alimento não aparece duas vezes na receita. Mínimo de 1 ingrediente. Medidas do alimento aceitas como entrada, convertidas para g ou mL (`RN-ALI-ALIMENTO-013`, (decidido em 2026-12-12, ALI-P-28)) (antes desta revisão: sem medidas caseiras nesta fase). | pedido (iteração 1); [sugestão ALI-P-09]; (decidido em 2026-12-07, PQ-147: unidade configurável) | RF-ALI-RECEITA-003 |
| RN-ALI-RECEITA-004 | **Macros da receita**: para cada ingrediente, quantidade / 100 × valores por 100 g; a soma dividida pelo número de porções dá kcal, proteína, carboidrato e gordura **por porção**. São derivados, nunca digitados. A precisão é mantida no cálculo; só a exibição arredonda (kcal inteiras, macros com uma casa nos detalhes). | pedido (iteração 1) | RF-ALI-RECEITA-006 |
| RN-ALI-RECEITA-005 | A receita referencia os alimentos; se um alimento da família é editado, os macros das receitas que o usam são recalculados. Alimento do catálogo base desativado continua válido nas receitas existentes. | derivado | RF-ALI-RECEITA-004, -006 |
| RN-ALI-RECEITA-006 | Cardápios guardam, em cada refeição, uma cópia do nome e dos macros por porção da receita no momento em que ela foi colocada. Editar ou excluir a receita depois **não** altera cardápios existentes (nem os rascunhos). Excluir pede confirmação simples e avisa em quais semanas ela aparece. | (decidido em 2026-12-12, ALI-P-10) | RF-ALI-RECEITA-004, -005 |
| RN-ALI-RECEITA-007 | Uma receita só é considerada pelo cardápio se tem ao menos 1 ingrediente e 1 porção; as **refeições em que se aplica** definem onde ela pode entrar (`RN-ALI-CARDAPIO-003`). | derivado | RF-ALI-RECEITA-003 |
| RN-ALI-RECEITA-008 | A busca ignora maiúsculas e acentos e procura no nome; o filtro de refeição "Todas" não filtra. A lista é ordenada por nome. | protótipo | RF-ALI-RECEITA-001 |
| RN-ALI-RECEITA-010 | **Valores por ingrediente:** kcal e macros de cada ingrediente na quantidade de uma porção (quantidade ÷ porções). Nutrientes da porção: soma dos nutrientes informados (`RN-ALI-ALIMENTO-014`), marcada como parcial quando falta dado em algum ingrediente. | referência Lifesum; (decidido em 2026-12-12, ALI-P-27) | RF-ALI-RECEITA-009 |
| RN-ALI-RECEITA-011 | **Receitas do app (catálogo base de receitas):** mantidas só pela equipe do produto; para as famílias são somente leitura, como o catálogo base de alimentos (`RN-ALI-ALIMENTO-001`). Cada receita tem só **nome genérico do prato** (sem marca), **rendimento**, **refeições em que se aplica** e **ingredientes com quantidade**, cada um ligado a um alimento do catálogo base; sem modo de preparo, tempo nem foto (DEC-521). O endereço da receita original é um dado interno, que nunca aparece no app nem no assistente. Valores por porção calculados como numa receita da família (`RN-ALI-RECEITA-010`). As receitas do app **não entram no cardápio** enquanto não forem adicionadas à família (`RN-ALI-CARDAPIO-006`) e aparecem em Receitas no filtro "Do app", com o mesmo filtro de refeição. | feedback CAR-04 (`BL-ALI-CARGA-02`); DEC-521 | RF-ALI-RECEITA-010, -011 |
| RN-ALI-RECEITA-012 | **Adicionar à família:** qualquer membro adulto copia uma receita do app para a família: nome, rendimento, refeições e ingredientes (os ingredientes continuam apontando para os alimentos do catálogo base, como numa receita da família, `RN-ALI-RECEITA-003`). A cópia é uma receita da família como as outras: pode ser editada e excluída, e mudanças na receita do app depois não a alteram. A família guarda de qual receita do app veio a cópia: a receita do app mostra "Na família" e "Adicionar à família" vira "Ver na família"; excluir a cópia libera adicionar de novo. Dependente com conta só vê. | feedback CAR-04 (`BL-ALI-CARGA-02`) | RF-ALI-RECEITA-010 |
| RN-ALI-RECEITA-013 | **Carga do catálogo base de receitas:** um script gera o artefato `catalogo-base-de-receitas` a partir da planilha do responsável (fora do repositório, DEC-521), depois de aplicada a carga de alimentos (`RN-ALI-ALIMENTO-019`). Cada ingrediente é ligado a um alimento do catálogo base, com a quantidade e a medida convertidas (xícara, colher, unidade, dente para gramas ou mL); o ingrediente que não casa com nenhum alimento e a receita com algum ingrediente sem par ficam numa **lista para revisão** e não entram. As refeições de cada receita vêm das abas de planejamento da planilha (onde o prato aparece: café da manhã, almoço, jantar); sem planejamento, almoço e jantar. O artefato é aplicado pelo deploy como o de alimentos (ADR-0074): idempotente, a versão nova inativa o que saiu sem apagar e não mexe nas cópias das famílias. | feedback CAR-04 (`BL-ALI-CARGA-02`); DEC-521; ADR-0074 | RF-ALI-RECEITA-011 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Salvar sem ingredientes | "Adicione ao menos um ingrediente." |
| Excluir receita em cardápio | "Esta receita está nos cardápios de {semanas}. Os cardápios já planejados não mudam. Excluir mesmo assim?" |
| Receita editada com cardápio existente | "O cardápio da semana continua com a versão antiga. Gere de novo para usar a nova." |
