---
id: HU-BKO-CATBASE
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base]
afeta: [web-admin-app, servico-alimentacao]
atualizado: 2026-12-07
---

# historias-de-usuario — gestao-de-catalogo-base

### RF-BKO-CATBASE-001 — Listar e buscar itens do catálogo base

**Como** curador, **quero** buscar itens por nome, marca, código de barras e estado, **para** achar e revisar o que preciso.

- Origem: pedido (iteração 1). Regras: `RN-BKO-CATBASE-001`, `-005`. Fluxo: `FL-BKO-CATBASE-01`.

```gherkin
Cenário: Busca por código
  Quando o curador busca "7891234567895"
  Então vê o item com nome, marca, valores por 100 g, estado e data da última alteração

Cenário: Filtro por estado
  Quando filtra por "Inativo"
  Então vê só itens desativados

Cenário: Sem permissão
  Dado que o operador tem o papel Auditor
  Então a área de catálogo não aparece para ele
```

### RF-BKO-CATBASE-002 — Criar item do catálogo base

**Como** curador, **quero** cadastrar um alimento no catálogo base, **para** que todas as famílias o encontrem.

- Origem: derivado. Regras: `RN-BKO-CATBASE-001` a `-003`; `RN-ALI-ALIMENTO-004`. Fluxo: `FL-BKO-CATBASE-02`.

```gherkin
Cenário: Item válido
  Quando o curador informa nome, marca, código de barras, valores por 100 g, porção padrão e fonte e salva
  Então o item é criado como Ativo e passa a aparecer nas buscas das famílias

Cenário: Código de barras duplicado
  Dado que já existe um item com o mesmo código
  Quando o curador tenta salvar
  Então o app recusa e mostra o item existente

Cenário: Fonte ausente
  Quando a fonte do dado não é informada
  Então o app não salva
```

### RF-BKO-CATBASE-003 — Editar item do catálogo base

**Como** curador, **quero** corrigir valores e dados de um item, **para** manter o catálogo confiável.

- Origem: derivado; [sugestão BKO-P-03]. Regras: `RN-BKO-CATBASE-004`, `-008`. Fluxo: `FL-BKO-CATBASE-02`.

```gherkin
Cenário: Correção
  Dado o item "Iogurte natural integral" com gordura 3,3 g
  Quando o curador altera a gordura para 3,0 g e salva
  Então o item mostra 3,0 g e o histórico registra quem alterou, quando e o antes/depois

Cenário: Itens já copiados pelas famílias
  Dado que uma família já adicionou o item ao seu catálogo
  Então o alimento da família não muda (RN-ALI-ALIMENTO-003)
```

### RF-BKO-CATBASE-004 — Desativar e reativar item

**Como** curador, **quero** desativar um item que não deve mais aparecer, **para** retirá-lo das buscas sem quebrar receitas existentes.

- Origem: derivado. Regras: `RN-BKO-CATBASE-005`; `RN-ALI-ALIMENTO-001`.

```gherkin
Cenário: Desativar
  Quando o curador desativa um item e informa o motivo
  Então o item some das buscas das famílias
  E receitas e alimentos que já o usam continuam válidos

Cenário: Reativar
  Quando o curador reativa um item Inativo
  Então ele volta às buscas

Cenário: Sem exclusão
  Então não existe ação de excluir definitivamente um item
```

### RF-BKO-CATBASE-005 — Importar itens em lote [sugestão BKO-P-02]

**Como** curador, **quero** importar vários itens de um arquivo, **para** popular ou atualizar o catálogo rapidamente.

- Origem: [sugestão BKO-P-02]. Regras: `RN-BKO-CATBASE-006`. Fluxo: `FL-BKO-CATBASE-03`.

```gherkin
Cenário: Prévia
  Quando o curador envia um arquivo CSV no modelo oficial
  Então o app mostra uma prévia: linhas novas, atualizações, duplicadas e inválidas (com o motivo)

Cenário: Aplicação
  Dado a prévia com 480 linhas válidas e 20 inválidas
  Quando o curador confirma
  Então só as 480 válidas são aplicadas e um relatório lista as 20 rejeitadas

Cenário: Arquivo fora do modelo
  Então o app recusa o arquivo e indica o problema
```

### RF-BKO-CATBASE-006 — Revisar sugestões de produtos das famílias [sugestão BKO-P-04]

**Como** curador, **quero** ver os produtos que as famílias cadastraram por não encontrarem o código, **para** decidir se entram no catálogo base.

- Origem: [sugestão BKO-P-04]; `RN-ALI-ALIMENTO-008`. Regras: `RN-BKO-CATBASE-007`. Fluxo: `FL-BKO-CATBASE-04`.

```gherkin
Cenário: Aprovar sugestão
  Dado uma sugestão com código 7890000000017, nome e valores digitados por uma família
  Quando o curador revisa os dados e aprova
  Então um item é criado no catálogo base com a fonte "sugestão de usuário, revisada"
  E a sugestão sai da fila

Cenário: Rejeitar
  Quando o curador rejeita com um motivo
  Então a sugestão sai da fila e nada muda para a família que a enviou

Cenário: Sem identificação
  Então a sugestão não mostra qual família ou usuário a enviou
```

### RF-BKO-CATBASE-007 — Histórico de alterações do item

**Como** curador ou auditor, **quero** ver quem mudou o quê em cada item, **para** rastrear correções.

- Origem: derivado. Regras: `RN-BKO-CATBASE-008`.

```gherkin
Cenário: Histórico
  Quando o curador abre o histórico de um item
  Então vê cada alteração com operador, data e hora, campos alterados (antes e depois) e motivo, quando houver
```
