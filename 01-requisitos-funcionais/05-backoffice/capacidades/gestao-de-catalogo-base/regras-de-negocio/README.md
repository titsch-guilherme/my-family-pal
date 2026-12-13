---
id: RN-BKO-CATBASE
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base]
afeta: [web-admin-app, mcp-backoffice, servico-alimentacao]
atualizado: 2026-12-13
---

# regras-de-negocio — gestao-de-catalogo-base

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-BKO-CATBASE-001 | Curador de catálogo e Administrador da plataforma alteram o catálogo base (item, lote, sugestões, desfazer); Suporte e Leitura só consultam. | [sugestão BKO-P-18] | todos |
| RN-BKO-CATBASE-002 | Um item do catálogo base tem os campos e as validações de um alimento (`RN-ALI-ALIMENTO-004`, `-005`, medidas, nutrientes opcionais, alérgenos e dietas do módulo 02), mais **origem** obrigatória (`usda`, `open-food-facts`, `sugestao-revisada`, `equipe`), estado e selo "Verificado". A partição de cada origem segue o ADR-0046. | versão de 2026-12-07; ADR-0046 | RF-BKO-CATBASE-002, -005 |
| RN-BKO-CATBASE-003 | **Código de barras** (8 a 14 dígitos, `RN-ALI-ALIMENTO-006`) é único no catálogo base e é a chave das linhas de lote que atualizam itens com código; itens sem código usam o identificador do item. Nome e marca iguais a outro item geram aviso, não bloqueio. | versão de 2026-12-07 | RF-BKO-CATBASE-002 |
| RN-BKO-CATBASE-004 | Alterar um item **não** muda alimentos que as famílias já copiaram (`RN-ALI-ALIMENTO-003`); receitas que usam o item base diretamente são recalculadas; cardápios guardam instantâneo e não mudam (`RN-ALI-RECEITA-006`). Alterar um valor nutricional tira o selo "Verificado", a menos que o operador marque "Conferido no rótulo". | versão de 2026-12-07; `RN-ALI-ALIMENTO-009`, `-017` | RF-BKO-CATBASE-005 |
| RN-BKO-CATBASE-005 | **Estados:** Ativo e Inativo. Inativo some das buscas das famílias, mas continua válido onde já foi usado. Nenhum item é apagado. Desativar exige motivo. | versão de 2026-12-07; `RN-ALI-ALIMENTO-001` | RF-BKO-CATBASE-001, -004 |
| RN-BKO-CATBASE-006 | **Lote** [sugestão BKO-P-21]: arquivo CSV (UTF-8, modelo oficial) ou JSON Lines, até 10.000 linhas; cada linha tem uma operação (`criar`, `atualizar`, `desativar`, `reativar`, `verificar`). O envio gera uma **prévia** (validação linha a linha, antes e depois, sem efeito) válida por 24 horas; só a aplicação pelo id da prévia, com motivo, muda o catálogo. As linhas válidas são aplicadas e as inválidas, relatadas; uma linha cujo item mudou depois da prévia é rejeitada. Aplicar a mesma prévia de novo não repete nada. | pedido (2026-12-13); [sugestão BKO-P-21] | RF-BKO-CATBASE-002 a -004, -006 |
| RN-BKO-CATBASE-007 | **Selo "Verificado"**: marcado pelo curador depois de conferir rótulo ou fonte, item a item ou em lote; itens importados entram sem selo; alimentos da família nunca têm selo. | (decidido em 2026-12-12, ALI-P-32); ADR-0046 | RF-BKO-CATBASE-004 |
| RN-BKO-CATBASE-008 | Toda alteração (item, lote, sugestão, desfazer) grava no **histórico do item** operador, canal, lote, data e hora, campos antes e depois e motivo, e entra na trilha de auditoria. O lote guarda quem enviou, o arquivo, a prévia, o relatório e o estado. | versão de 2026-12-07; `RN-BKO-AUDIT-001` | RF-BKO-CATBASE-003, -005, -008 |
| RN-BKO-CATBASE-009 | **Sugestões das famílias**: o produto cadastrado por uma família sem correspondência no código entra na fila com código, nome, marca e valores, **sem identificar a família nem o usuário**. O curador aprova (cria item com origem `sugestao-revisada`), rejeita (com motivo) ou marca como duplicata; aprovar ou rejeitar várias de uma vez é um lote. | versão de 2026-12-07; `RN-ALI-ALIMENTO-008` | RF-BKO-CATBASE-006 |
| RN-BKO-CATBASE-010 | **Desfazer** [sugestão BKO-P-21]: um lote aplicado pode ser desfeito por 30 dias; o desfazer é um novo lote (com prévia) que volta cada item à versão anterior ao lote e desativa os itens que o lote criou; item alterado depois do lote é pulado e relatado. | [sugestão BKO-P-21] | RF-BKO-CATBASE-007 |

## Estados do item

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| Ativo | Aparece nas buscas | Inativo | Curador desativa (com motivo) |
| Inativo | Fora das buscas; válido onde já usado | Ativo | Curador reativa |

## Estados do lote

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| Validando | Prévia sendo calculada | Em prévia / Recusado | Validação termina / arquivo fora do modelo ou grande demais |
| Em prévia | Resultado pronto, sem efeito | Aplicando / Vencido | Curador aplica / 24 h |
| Aplicando | Linhas sendo aplicadas | Aplicado | Termina |
| Aplicado | Efeito no catálogo | Desfeito | Desfazer aplicado (até 30 dias) |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Lote grande demais | "Lote acima de 10.000 linhas. Divida o arquivo." |
| Arquivo fora do modelo | "O arquivo não segue o modelo: falta a coluna {coluna}." |
| Prévia vencida | "Prévia vencida. Gere uma nova." |
| Item mudou depois da prévia | "Item alterado depois da prévia." |
| Código duplicado | "Já existe um item com este código: {nome}." |
