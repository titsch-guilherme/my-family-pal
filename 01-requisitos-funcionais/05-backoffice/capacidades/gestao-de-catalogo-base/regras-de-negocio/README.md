---
id: RN-BKO-CATBASE
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base]
afeta: [web-admin-app, servico-alimentacao]
atualizado: 2026-12-07
---

# regras-de-negocio — gestao-de-catalogo-base

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-BKO-CATBASE-001 | Só os papéis **Curador de catálogo** e **Administrador da plataforma** criam, editam, desativam, importam e revisam sugestões; o papel Suporte só consulta [sugestão BKO-P-01; decisão adiada pelo responsável, PQ-063]. | [sugestão BKO-P-01; decisão adiada pelo responsável, PQ-063] | todos |
| RN-BKO-CATBASE-002 | Um item do catálogo base tem os mesmos campos e validações de um alimento (`RN-ALI-ALIMENTO-004`, `-005`: nome 1 a 80, marca opcional, proteína, carboidrato, gordura, kcal por 100 g, porção padrão em g), mais **fonte** obrigatória (texto: de onde veio o dado) e estado. | derivado | RF-BKO-CATBASE-002 |
| RN-BKO-CATBASE-003 | **Código de barras** (8 a 14 dígitos, `RN-ALI-ALIMENTO-006`) é único no catálogo base; duplicado é recusado com o item existente à vista. Nome e marca idênticos a outro item geram aviso, não bloqueio. | derivado | RF-BKO-CATBASE-002, -005 |
| RN-BKO-CATBASE-004 | Editar um item **não** altera alimentos que as famílias já copiaram para o catálogo delas (`RN-ALI-ALIMENTO-003`). Receitas que usam o item base diretamente passam a refletir o novo valor; cardápios guardam instantâneo e não mudam (`RN-ALI-RECEITA-006`). Sem aprovação de segundo operador nesta fase. | [sugestão BKO-P-03] | RF-BKO-CATBASE-003 |
| RN-BKO-CATBASE-005 | **Estados:** Ativo e Inativo. Inativo some das buscas das famílias, mas continua válido onde já foi usado. Não há exclusão definitiva: itens nunca são apagados. Desativar pede motivo. | derivado; `RN-ALI-ALIMENTO-001` | RF-BKO-CATBASE-004 |
| RN-BKO-CATBASE-006 | **Importação** [sugestão BKO-P-02]: arquivo CSV no modelo oficial, codificação UTF-8, limite de linhas por arquivo (valor a definir em RNF). Validação linha a linha com as regras `RN-BKO-CATBASE-002` e `-003`. Tudo passa por **prévia**; só após confirmação do operador as linhas válidas são aplicadas (novas criadas, existentes com mesmo código atualizadas); linhas inválidas são rejeitadas e listadas no relatório. A importação é registrada no histórico como uma operação. | [sugestão BKO-P-02] | RF-BKO-CATBASE-005 |
| RN-BKO-CATBASE-007 | **Sugestões das famílias** [sugestão BKO-P-04]: o produto cadastrado por uma família sem correspondência no código entra na fila de revisão com código, nome, marca e valores, **sem identificar a família nem o usuário**. O curador aprova (cria item), rejeita (com motivo) ou marca como duplicata de um item existente. | [sugestão BKO-P-04]; `RN-ALI-ALIMENTO-008` | RF-BKO-CATBASE-006 |
| RN-BKO-CATBASE-008 | Toda criação, edição, desativação, reativação e importação grava no **histórico do item**: operador, data e hora, campos (antes e depois) e motivo. Também entra na trilha de auditoria do backoffice (`RN-BKO-USUARIO-007`). | derivado | RF-BKO-CATBASE-003, -007 |

## Estados

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| Ativo | Aparece nas buscas | Inativo | Curador desativa (com motivo) |
| Inativo | Fora das buscas; válido onde já usado | Ativo | Curador reativa |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Código duplicado | "Já existe um item com este código: {nome}. Edite o existente." |
| Fonte ausente | "Informe a fonte do dado." |
| Arquivo fora do modelo | "O arquivo não segue o modelo. Baixe o modelo e tente de novo." |
