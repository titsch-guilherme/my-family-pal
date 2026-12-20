---
id: RN-SAU-EXERCICIO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude, web-admin-app]
atualizado: 2026-12-15
---

# regras-de-negocio — exercicios

Histórico e recordes são dado de saúde (e de dependente): `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-SAU-EXERCICIO-001 | **Origem do exercício:** **base** (catálogo do produto, definido nos requisitos em [`_artefatos/catalogo-de-exercicios`](../../../../_artefatos/catalogo-de-exercicios/README.md), igual para todas as famílias, com nome e passos traduzidos em en-US e pt-BR, ilustração estática própria, estados Ativo e Inativo) ou **personalizado** (da família, num só idioma, sem ilustração nesta fase). A busca e as sugestões trazem os dois; exercício base Inativo some da busca, mas continua nos treinos e no histórico que já o usam. | pedido (2026-12-09); (decidido em 2026-12-09, SAU-P-17); padrão de `RN-ALI-ALIMENTO-001` | RF-SAU-EXERCICIO-001, -002 |
| RN-SAU-EXERCICIO-002 | **Atributos:** nome (1 a 80); grupos musculares **primários** (0 a 3) e **secundários** (0 a 5) de uma lista fechada (peito, costas, ombros, bíceps, tríceps, antebraços, abdômen, lombar, glúteos, quadríceps, posteriores de coxa, panturrilhas, corpo todo, cardio); equipamento (barra, halteres em par, halter único, máquina, cabo, kettlebell, elástico, peso corporal, outro); **tipo de registro**: carga e repetições, só repetições (peso corporal), duração, ou distância e duração (cardio). O tipo de registro define as colunas da série. **Por lado:** o exercício que trabalha um lado de cada vez (unilateral), com ou sem halter, leva o rótulo "por lado" no fim da linha da biblioteca ("Costas · bíceps · halter único · por lado"); no catálogo base vem do campo `perSide`. | pedido (2026-12-09); (decidido em 2026-12-09, SAU-P-17), (decidido em 2026-12-09, SAU-P-19); feedback FB-EXR-03 (decidido em 2026-12-16: todo unilateral, com ou sem halter) | RF-SAU-EXERCICIO-002, -003 |
| RN-SAU-EXERCICIO-003 | **Personalizado pertence à família**, não ao membro: todos os membros o veem; adultos criam, editam e excluem; dependente com conta cria e edita só os que ele criou. Nomes podem repetir os da base (aparecem com o selo "Da família"). Ao sair da família, os personalizados que o membro criou ficam com a família. | derivado (contexto familiar, 2026-12-09) | RF-SAU-EXERCICIO-003, -004 |
| RN-SAU-EXERCICIO-004 | **Busca:** por nome e sinônimos, sem diferenciar acentos e maiúsculas, no idioma do app; filtros por grupo muscular (primário ou secundário) e equipamento, combináveis, sobre a biblioteca inteira. **Com texto, a ordem é por relevância:** todas as palavras digitadas precisam aparecer no exercício, e cada uma vale mais quando casa com a palavra inteira, depois com o começo da palavra, depois com um erro de digitação (uma letra a mais, a menos ou trocada, só em palavras com 5 letras ou mais); o plural simples não conta como diferença. A primeira palavra do nome pesa mais, depois os sinônimos, depois o resto do nome. Nome ou sinônimo igual ao texto digitado fica no topo; os já usados pelo membro (×1,5) e os exercícios curados do catálogo (×3) sobem; empate pelo nome, no idioma do app. **Sem texto:** os já usados pelo membro (mais recentes primeiro), depois alfabética. A ordem é a mesma nos três apps e no assistente. | pedido (2026-12-09); pedido (2026-12-15), ADR-0076 | RF-SAU-EXERCICIO-001 |
| RN-SAU-EXERCICIO-005 | Excluir um personalizado o tira dos treinos que o usam (com aviso de quantos) e mantém sessões, histórico e recordes com o nome da época. Confirmação simples. Exercício base não é editado nem excluído pela família; "Duplicar como personalizado" copia os atributos para a família. | derivado; `RN-IA-LIMITES-005` | RF-SAU-EXERCICIO-004 |
| RN-SAU-EXERCICIO-006 | **1RM estimado** (fórmula de Epley): carga × (1 + repetições ÷ 30), calculado por série registrada com carga > 0 e de 1 a 12 repetições; uma repetição = a própria carga. O 1RM da sessão é o maior das séries. Para par de halteres, usa a carga por halter. Sempre exibido com a palavra "estimado" e arredondado a 0,5 kg (ou 1 lb). Não se aplica a exercícios só de repetições, de duração ou de cardio. | pedido (2026-12-09; referência "1RM"); (decidido em 2026-12-09, SAU-P-18) | RF-SAU-EXERCICIO-005, -006 |
| RN-SAU-EXERCICIO-007 | **Recordes pessoais** por membro e exercício: maior carga numa série, maior 1RM estimado, mais repetições numa série (com qualquer carga, ou sem carga em peso corporal) e maior volume do exercício numa sessão. Um recorde só conta a partir da **segunda** sessão do exercício. São recalculados se uma sessão é editada ou excluída. Quem vê os treinos do membro vê os recordes (`RN-SAU-TREINO-002`); sem mural da família nem compartilhamento externo nesta fase. | pedido (2026-12-09; referência "Records"); (decidido em 2026-12-09, SAU-P-21) | RF-SAU-EXERCICIO-006 |
| RN-SAU-EXERCICIO-008 | As mesmas permissões valem na tela e no assistente; a autoridade final é o serviço (`RN-IDF-MEMBRO-013`). | pedido (item 4.1.2) | todos |
| RN-SAU-EXERCICIO-009 | **Vídeo da família** (decidido em 2026-12-15, TRE-14): cada família guarda no máximo um link de vídeo por exercício, da base ou da família. Só são aceitos links do YouTube (`youtube.com/watch?v=`, `youtube.com/shorts/`, `youtu.be/`, com ou sem `www.` e `m.`), em `https`, até 200 caracteres; o app guarda o link normalizado e quem o adicionou. Todos os membros da família veem; adultos adicionam, trocam e tiram; dependente com conta só vê. Outra família não vê. O app não incorpora o vídeo: o toque em "Ver vídeo" abre o link fora do app, e nada do YouTube é carregado antes (`RNF-PRIV-004`, minimização). | pedido (2026-12-15, TRE-14) | RF-SAU-EXERCICIO-007 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Busca vazia | "Nenhum exercício com esse nome." + "Criar exercício da família" |
| Aviso no detalhe | "Este app não substitui orientação de um profissional de educação física." |
| Exclusão em uso | "Ele sai de {n} treinos. As sessões já registradas ficam." |
| 1RM | "1RM estimado: {valor}" |
