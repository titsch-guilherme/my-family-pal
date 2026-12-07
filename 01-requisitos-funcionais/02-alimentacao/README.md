---
id: MOD-ALI
status: rascunho
deriva_de: [00-visao/proposta-de-valor, 00-visao/roadmap, 98-prompt/2026-12-07-001-initial-review.md, 05-design/prototipos/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao, web-admin-app]
atualizado: 2026-12-07
---

# 02-alimentacao

Módulo de alimentação (fase `VIS-FASE-1` do roadmap): catálogo de alimentos, catálogo de receitas da família, metas de macros por membro e o cardápio semanal único planejado pelo app.

## Visão do módulo

Tirar da cabeça de quem organiza o trabalho de planejar o que a família come na semana. A família cadastra (ou importa do catálogo base) os alimentos, monta seu catálogo de receitas e define, para cada membro que quiser, uma **meta diária de macros**. O app então planeja **um único cardápio semanal** para a família, usando só as receitas da família e buscando atender as metas de todos os membros que têm meta (pedido, primeira iteração). Tudo o que existe nas telas também pode ser pedido ao assistente (`VIS-PRI-03`).

## Escopo

| Entra | Não entra (nesta fase) |
|---|---|
| Catálogo base de alimentos (pré-cadastrado) com busca por nome e por código de barras | Curadoria do catálogo base (fica no backoffice: `01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base`) |
| Alimentos próprios da família | Nutrientes além de calorias e macros (fibras, sódio, açúcar) [sugestão ALI-P-14] |
| Receitas da família com ingredientes e macros calculados | Catálogo de receitas pré-cadastradas pela plataforma [sugestão ALI-P-11] |
| Meta diária de macros por membro (adulto, ou menor definida pelo responsável) | O app sugerir ou calcular metas nutricionais [sugestão ALI-P-15] |
| Cardápio semanal único da família, gerado pelo app, ajustável e aprovável | Um cardápio por pessoa; restrições alimentares permanentes por membro [sugestão ALI-P-06] |
| Uso de todas as funcionalidades pelo assistente | Lista de compras derivada do cardápio [sugestão ALI-P-18]; integração com mercados |

Tecnologia (cálculo do cardápio, base do catálogo, leitura de código de barras) é decidida em `03-arquitetura`. Este módulo descreve só o comportamento.

## Atores

| Ator | Quem é | O que faz neste módulo |
|---|---|---|
| Administrador | Membro adulto com papel de administrador; responsável pelos menores | Tudo o que o membro adulto faz, mais a gestão das metas dos menores (como responsável) |
| Membro adulto | Adulto ativo da família | Cadastra alimentos e receitas, planeja e aprova o cardápio [sugestão ALI-P-05], gerencia a própria meta de macros |
| Menor com conta vinculada | Menor gerenciado que entra no app | Consulta o cardápio, receitas e alimentos; vê a própria meta [sugestão IDF-P-09] |
| Responsável | Administrador que gerencia um menor | Define e altera a meta de macros do menor |
| Operador | Equipe do produto (backoffice) | Cuida do catálogo base (outro módulo) |
| Assistente | Assistente de IA (ver `01-requisitos-funcionais/04-assistente-ia`) | Executa as ações do módulo **em nome do usuário do chat, com as permissões dele** |

Permissões gerais: matriz em `01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio` (`RN-IDF-MEMBRO-012`). Complemento deste módulo:

| Ação | Administrador | Membro adulto | Menor com conta vinculada |
|---|---|---|---|
| Ver cardápio, receitas e alimentos | ✓ | ✓ | ✓ (s IDF-P-09) |
| Criar, editar e excluir receita e alimento próprio | ✓ | ✓ | ✗ |
| Gerar, ajustar e aprovar o cardápio | ✓ | ✓ (s ALI-P-05) | ✗ |
| Ver e definir a **própria** meta de macros | ✓ | ✓ | ver ✓, definir ✗ (s IDF-P-09) |
| Ver e definir a meta de macros de um **menor** | ✓ responsável | ✗ | ✗ |
| Ver o valor da meta de outro **adulto** | ✗ (s IDF-P-12) | ✗ | ✗ |
| Ver a cobertura (%) das metas de cada membro no cardápio | ✓ (s ALI-P-17) | ✓ (s ALI-P-17) | só a própria |
| Definir a meta de outro adulto (delegação) | ✗ (s ALI-P-19) | ✗ | ✗ |

## Capacidades

| Capacidade | Resumo | Requisitos |
|---|---|---|
| [catalogo-de-alimentos](capacidades/catalogo-de-alimentos/README.md) | Catálogo base, busca por nome e código de barras, alimentos próprios | `RF-ALI-ALIMENTO-001` a `-009` |
| [catalogo-de-receitas](capacidades/catalogo-de-receitas/README.md) | Receitas da família, ingredientes, macros calculados | `RF-ALI-RECEITA-001` a `-006` |
| [macros-por-membro](capacidades/macros-por-membro/README.md) | Meta diária de macros por membro; menor gerenciado pelo responsável | `RF-ALI-MACRO-001` a `-008` |
| [cardapio-semanal](capacidades/cardapio-semanal/README.md) | Cardápio único semanal gerado pelo app, ajustes, cobertura das metas, aprovação | `RF-ALI-CARDAPIO-001` a `-011` |

## Estados e termos do módulo

| Termo | Definição curta | Casa da definição |
|---|---|---|
| Alimento do catálogo base | Item pré-cadastrado pela equipe, somente leitura para famílias | `RN-ALI-ALIMENTO-001` |
| Alimento da família | Item próprio da família, ou item do base adicionado ao catálogo da família | `RN-ALI-ALIMENTO-002` |
| Valores por 100 g | kcal, proteína, carboidrato e gordura por 100 g; base de todo cálculo | `RN-ALI-ALIMENTO-004` |
| Macros da receita | Soma dos ingredientes, por porção; sempre derivados | `RN-ALI-RECEITA-004` |
| Meta de macros | Gramas diárias de proteína, carboidrato e gordura de um membro; kcal derivada | `RN-ALI-MACRO-001` |
| Cobertura | Quanto do alvo de cada macro, de cada membro, o cardápio atinge no dia (em %) | `RN-ALI-CARDAPIO-005` |
| Cardápio semanal | Um por família e semana (segunda a domingo); estados **Rascunho** e **Aprovado** | `RN-ALI-CARDAPIO-001`, `-002` |
| Refeição do cardápio | Café da manhã, almoço, lanche, jantar [sugestão ALI-P-01] | `RN-ALI-CARDAPIO-003` |
| Porção por membro | Fração de porção que cada membro com meta come em cada refeição | `RN-ALI-CARDAPIO-004` |

Termos já definidos em `00-visao/glossario` (seção 3).

## Dependências

- Módulo `01-identidade-e-familia`: membros, menores, responsável, matriz de permissões.
- Módulo `04-assistente-ia`: catálogo de ferramentas e níveis de confirmação (`RN-IA-LIMITES-005`).
- Módulo `05-backoffice`: curadoria do catálogo base (`gestao-de-catalogo-base`).
- RNF: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`, `desempenho` (geração do cardápio), `usabilidade-e-acessibilidade`, `02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs`.
- Arquitetura: `03-arquitetura/01-sistema/03-cqrs-e-eventos`, `03-arquitetura/01-sistema/06-integracoes` (fonte do catálogo base).
- Design: `05-design/prototipos/0-prototipo-inicial` (telas `Cardapio`, `Receitas`, `Alimento`, `Assistente`).

## Dados sensíveis

**Metas de macros são dados de saúde**, e as de menores são também dados de menores. Receitas e alimentos da família não são sensíveis. Visibilidade da meta entre adultos, retenção do histórico de metas e exclusão ao sair da família: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (e `IDF-P-11`, `IDF-P-12`). O módulo mostra o aviso de que o app **não substitui orientação de profissional de saúde** [sugestão ALI-P-15].

## Perguntas em aberto

Nada abaixo está decidido: as sugestões foram usadas nos requisitos marcados com **[sugestão ALI-P-NN]** e precisam de confirmação do responsável pelo produto.

| # | Pergunta | Sugestão registrada | Afeta |
|---|---|---|---|
| ALI-P-01 | Quais refeições do dia entram no cardápio e como tratar sobras? O protótipo traz café da manhã, almoço, lanche e jantar; é comum (hipótese a validar) o jantar do dia anterior virar almoço | Quatro refeições padrão; uma refeição pode ser marcada como "sobra" de outra (mesmas receita e porções, sem recálculo) | `RF-ALI-CARDAPIO-001`, `-010`, `RN-ALI-CARDAPIO-003` |
| ALI-P-02 | A meta é em gramas de macros, em calorias, ou ambos? | Meta em gramas por dia de proteína, carboidrato e gordura, cada macro opcional (ao menos um; ex.: "proteína 30 g" para um menor); calorias derivadas (4/4/9 kcal por g) e exibidas só quando os três estão definidos | `RF-ALI-MACRO-001`, `RN-ALI-MACRO-001`, `-002` |
| ALI-P-03 | O que significa "meta atendida"? O protótipo mostra cobertura entre 93% e 102% | Atendida quando cada macro do dia fica entre 90% e 110% do alvo; a faixa é um parâmetro do produto | `RF-ALI-CARDAPIO-003`, `RN-ALI-CARDAPIO-005` |
| ALI-P-04 | Como as porções por membro são definidas? O protótipo mostra porções diferentes por pessoa (ex.: 1,5 / 1 / 1,2) | O app calcula, em passos de 0,25 porção, entre 0,5 e 3 por refeição; membro sem meta come 1 porção e não entra no cálculo | `RF-ALI-CARDAPIO-002`, `-004`, `RN-ALI-CARDAPIO-004` |
| ALI-P-05 | Quem gera, ajusta e aprova o cardápio? Editar um cardápio aprovado o devolve a rascunho? | Qualquer membro adulto; menor com conta só vê. Editar um aprovado mantém "Aprovado" e registra a alteração | `RF-ALI-CARDAPIO-004`, `-005`, `RN-ALI-CARDAPIO-002` |
| ALI-P-06 | Restrições e preferências: pedidos pontuais ("sem peixe") valem só para a geração? Existem restrições permanentes por membro (alergias, evitar ultraprocessados, açúcar adicionado)? | Só pedidos pontuais por geração (excluir alimento, categoria ou receita; refeição mais leve). Restrições permanentes por membro ficam para uma fase futura | `RF-ALI-CARDAPIO-007`, `RN-ALI-CARDAPIO-008` |
| ALI-P-07 | O que fazer quando o catálogo de receitas não permite atingir as metas (poucas receitas, metas incompatíveis)? | Gerar o melhor possível, mostrar a cobertura e um aviso; nunca inventar receitas | `RF-ALI-CARDAPIO-009`, `RN-ALI-CARDAPIO-007` |
| ALI-P-08 | Quantas vezes uma receita pode repetir na semana? | No máximo 2 vezes por semana, quando houver receitas suficientes | `RN-ALI-CARDAPIO-006` |
| ALI-P-09 | Quais unidades de medida os ingredientes aceitam? | Gramas (sólidos) e mililitros (líquidos) nesta fase; sem medidas caseiras; porção padrão do alimento em gramas | `RF-ALI-RECEITA-003`, `RN-ALI-RECEITA-003` |
| ALI-P-10 | Quem edita e exclui receitas? A exclusão afeta cardápios já planejados? | Qualquer membro adulto; excluir pede confirmação simples e não altera cardápios existentes (o cardápio guarda uma cópia dos macros da receita no momento da geração) | `RF-ALI-RECEITA-004`, `-005`, `RN-ALI-RECEITA-006` |
| ALI-P-11 | Existe um catálogo de receitas pré-cadastradas pela plataforma? | Não nesta fase; só receitas da família | escopo |
| ALI-P-12 | Qual a fonte do catálogo base (tabelas oficiais, base colaborativa, licenciada) e quem a mantém? | Decisão do responsável; manutenção pelo backoffice | `RF-ALI-ALIMENTO-001`, `RF-BKO-CATBASE-*` |
| ALI-P-13 | Alimento do catálogo base pode ser alterado pela família? Alterações no base afetam receitas existentes? | Família não altera o base; "adicionar ao catálogo da família" cria um alimento próprio vinculado, com valores copiados e porção padrão editável. Mudanças no base não alteram retroativamente o alimento da família | `RF-ALI-ALIMENTO-004`, `RN-ALI-ALIMENTO-003` |
| ALI-P-14 | Outros nutrientes (fibras, sódio, açúcar adicionado) entram? Famílias podem querer limitar açúcar adicionado e ultraprocessados (hipótese a validar) | Fora desta fase; só kcal, proteína, carboidrato e gordura | `RN-ALI-ALIMENTO-004` |
| ALI-P-15 | O app sugere metas ou limites (ex.: para crianças)? | Não: só guarda o que o usuário informa e exibe aviso de que não substitui profissional de saúde | `RF-ALI-MACRO-001`, `-002` |
| ALI-P-16 | A meta varia por dia da semana (treino/descanso)? Guarda-se histórico de alterações? | Uma meta diária única por membro; alterações guardadas como versões com data, prazo de retenção em privacidade | `RF-ALI-MACRO-004`, `-008` |
| ALI-P-17 | Quem vê o quê sobre as metas dos outros? O protótipo mostra a cobertura por pessoa, com nome | Todos os adultos veem só a **cobertura em %** de cada membro com meta no cardápio, não os gramas da meta; o valor da meta só o próprio e o responsável | `RF-ALI-MACRO-007`, `RF-ALI-CARDAPIO-003`, `RN-ALI-MACRO-006` |
| ALI-P-18 | A lista de compras semanal (derivada do cardápio) entra neste módulo? Organizar as compras é parte da rotina de quem planeja (hipótese a validar) | Fora desta fase; candidata à próxima, a partir do cardápio aprovado | escopo |
| ALI-P-19 | Um adulto pode gerir a meta (e o plano) de outro adulto, por delegação? Cenário plausível a validar: um adulto planeja a dieta do cônjuge | Não por padrão (`IDF-P-12`); uma delegação explícita, concedida pelo próprio adulto e revogável, é a proposta; aguarda decisão em Identidade e Privacidade | `RF-ALI-MACRO-006`, `RN-ALI-MACRO-007` |
| ALI-P-20 | Cardápios de semanas passadas são guardados? Por quanto tempo? | Sim, para consulta; retenção em RNF | `RF-ALI-CARDAPIO-008` |
