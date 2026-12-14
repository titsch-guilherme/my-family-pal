---
id: HU-BKO-CATBASE
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base]
afeta: [web-admin-app, mcp-backoffice, servico-alimentacao]
atualizado: 2026-12-13
---

# historias-de-usuario — gestao-de-catalogo-base

**Caio** é curador de catálogo (pessoa fictícia da equipe).

### RF-BKO-CATBASE-001 — Consultar o catálogo base

**Como** curador, **quero** buscar e filtrar os itens do catálogo base, **para** achar o que preciso revisar.

- Origem: versão de 2026-12-07. Regras: `RN-BKO-CATBASE-001`, `-005`. Fluxo: `FL-BKO-CATBASE-01`.

```gherkin
Cenário: Busca por código de barras
  Quando "Caio" busca "0012345678905"
  Então vê o item com nome, marca, valores por 100 g, origem, estado, selo "Verificado" e data da última alteração

Cenário: Filtros
  Quando filtra por origem "open-food-facts", estado "Ativo" e "Sem selo"
  Então vê só os itens que atendem aos três filtros, 50 por página

Cenário: Exportar o resultado
  Quando "Caio" exporta o resultado filtrado
  Então recebe um arquivo no mesmo formato aceito pelos lotes
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Busca por código de barras | — | admin, ali | admin | admin |
| C02 Filtros | — | admin | admin | admin |
| C03 Exportar o resultado | — | admin, ali, mcp | — | admin |

### RF-BKO-CATBASE-002 — Enviar um lote e ver a prévia

**Como** curador, **quero** enviar milhares de alterações de uma vez e ver o efeito antes, **para** atualizar o catálogo sem medo de estragar.

- Origem: pedido (2026-12-13): "alterações em bulk das informações do sistema como catálogo de alimentos";. Regras: `RN-BKO-CATBASE-002`, `-003`, `-006`. Fluxo: `FL-BKO-CATBASE-02`.

```gherkin
Cenário: Prévia
  Quando "Caio" envia pela API um arquivo JSON Lines com 5.000 linhas
  Então recebe o id da prévia e, quando ela termina, o resumo: 3.200 novas, 1.700 atualizações, 60 sem mudança e 40 inválidas, com o motivo de cada inválida

Cenário: Antes e depois
  Então a prévia mostra, para cada atualização, os campos que mudam com o valor atual e o novo

Cenário: Nada muda na prévia
  Então enquanto a prévia não é aplicada, as famílias continuam vendo o catálogo como estava

Cenário: Arquivo grande demais
  Quando "Caio" envia um arquivo com 12.000 linhas
  Então o lote é recusado com "Lote acima de 10.000 linhas. Divida o arquivo"

Cenário: Fora do modelo
  Quando o arquivo não segue o modelo (coluna obrigatória ausente)
  Então o lote é recusado com o nome da coluna que falta
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Prévia | ali, mcp | admin | — | admin |
| C02 Antes e depois | — | admin | admin | admin |
| C03 Nada muda na prévia | — | admin | — | admin |
| C04 Arquivo grande demais | ali, mcp | admin | — | admin |
| C05 Fora do modelo | ali, mcp | admin | — | admin |

### RF-BKO-CATBASE-003 — Aplicar o lote e acompanhar o processamento

**Como** curador, **quero** aplicar a prévia e acompanhar o andamento, **para** saber quando terminou e o que falhou.

- Origem: pedido (2026-12-13);. Regras: `RN-BKO-CATBASE-006`, `-008`.

```gherkin
Cenário: Aplicar
  Quando "Caio" aplica a prévia com o motivo "Atualização trimestral do Branded Foods"
  Então só as linhas válidas são aplicadas e o lote mostra o andamento (linhas processadas e restantes)

Cenário: Relatório
  Quando o lote termina
  Então "Caio" baixa o relatório com o resultado de cada linha (criada, atualizada, sem mudança, rejeitada e o motivo)

Cenário: Prévia vencida
  Dado uma prévia gerada há mais de 24 horas
  Quando "Caio" tenta aplicá-la
  Então vê "Prévia vencida. Gere uma nova"

Cenário: Catálogo mudou desde a prévia
  Dado que outro curador alterou um item da prévia depois dela
  Quando "Caio" aplica
  Então essa linha é rejeitada como "Item alterado depois da prévia" e as demais são aplicadas

Cenário: Aplicar de novo
  Quando "Caio" aplica a mesma prévia duas vezes
  Então a segunda vez responde com o lote já aplicado, sem repetir nada
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Aplicar | — | admin | admin | admin |
| C02 Relatório | ali, mcp | admin | — | admin |
| C03 Prévia vencida | — | admin | admin | — |
| C04 Catálogo mudou desde a prévia | ali, mcp | admin | — | admin |
| C05 Aplicar de novo | — | admin | — | admin |

### RF-BKO-CATBASE-004 — Desativar, reativar e verificar itens em lote

**Como** curador, **quero** desativar, reativar ou marcar como verificados muitos itens de uma vez, **para** limpar o catálogo e conferir os rótulos em volume.

- Origem: pedido (2026-12-13); (decidido em 2026-12-12, ALI-P-32). Regras: `RN-BKO-CATBASE-005`, `-006`, `-007`.

```gherkin
Cenário: Desativar em lote
  Quando "Caio" envia um lote com a operação "desativar" para 300 códigos de barras e o motivo "Produtos descontinuados"
  Então depois da prévia e da aplicação os 300 itens somem das buscas das famílias
  E receitas e alimentos que já os usam continuam válidos

Cenário: Verificar em lote
  Quando "Caio" aplica um lote com a operação "verificar" para 120 itens
  Então os 120 passam a mostrar o selo "Verificado" para as famílias

Cenário: Sem exclusão
  Então nenhum lote apaga um item definitivamente
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Desativar em lote | — | admin | — | admin |
| C02 Verificar em lote | — | admin | admin | admin |
| C03 Sem exclusão | ali, mcp | admin | — | admin |

### RF-BKO-CATBASE-005 — Corrigir um item pela tela

**Como** curador, **quero** corrigir um item direto na tela, **para** não montar um arquivo por causa de um valor.

- Origem: versão de 2026-12-07. Regras: `RN-BKO-CATBASE-002`, `-004`, `-008`.

```gherkin
Cenário: Corrigir
  Dado o item "Iogurte natural integral" com gordura 3,3 g
  Quando "Caio" muda a gordura para 3,0 g, informa o motivo e salva
  Então o item mostra 3,0 g e o histórico registra quem mudou, quando, o antes e o depois

Cenário: Alimento já copiado pela família
  Dado que uma família já adicionou o item ao catálogo dela
  Então o alimento da família não muda (RN-ALI-ALIMENTO-003)

Cenário: Selo cai ao editar valores
  Dado um item "Verificado"
  Quando "Caio" muda um valor nutricional sem marcar "Conferido no rótulo"
  Então o item perde o selo "Verificado"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Corrigir | ali, mcp | admin | admin | admin |
| C02 Alimento já copiado pela família | — | admin | — | admin |
| C03 Selo cai ao editar valores | — | admin | admin | admin |

### RF-BKO-CATBASE-006 — Revisar sugestões de produtos das famílias

**Como** curador, **quero** revisar os produtos que as famílias cadastraram por não acharem o código, **para** decidir o que entra no catálogo base.

- Origem: versão de 2026-12-07; `RN-ALI-ALIMENTO-008`. Regras: `RN-BKO-CATBASE-009`. Fluxo: `FL-BKO-CATBASE-03`.

```gherkin
Cenário: Aprovar
  Dado uma sugestão com o código 0078000000017, nome e valores digitados por uma família
  Quando "Caio" revisa e aprova
  Então um item é criado no catálogo base com a origem "sugestão de usuário, revisada" e a sugestão sai da fila

Cenário: Duplicata
  Quando "Caio" marca a sugestão como duplicata de um item existente
  Então a sugestão sai da fila e nada é criado

Cenário: Sem identificação
  Então a sugestão não mostra qual família ou usuário a enviou

Cenário: Em lote
  Quando "Caio" aprova 40 sugestões pelo MCP
  Então elas passam por prévia e aplicação como um lote
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Aprovar | ali | admin, ali | — | admin |
| C02 Duplicata | — | admin | — | admin |
| C03 Sem identificação | — | admin | admin | admin |
| C04 Em lote | — | mcp, ali | — | — |

### RF-BKO-CATBASE-007 — Desfazer um lote aplicado

**Como** curador, **quero** desfazer um lote que saiu errado, **para** voltar o catálogo ao que era sem corrigir item por item.

- Origem: derivado;. Regras: `RN-BKO-CATBASE-010`.

```gherkin
Cenário: Desfazer
  Dado um lote aplicado há 2 dias
  Quando "Caio" pede para desfazê-lo com um motivo
  Então recebe a prévia do desfazer e, ao aplicá-la, os itens voltam à versão anterior ao lote
  E itens criados pelo lote são desativados

Cenário: Item mudou depois do lote
  Dado que um item do lote foi corrigido depois por outro curador
  Então o desfazer pula esse item e o lista no relatório

Cenário: Prazo
  Dado um lote aplicado há mais de 30 dias
  Então a opção de desfazer não aparece
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Desfazer | ali | admin, ali, mcp | — | admin |
| C02 Item mudou depois do lote | — | admin | admin | admin |
| C03 Prazo | — | admin | admin | — |

### RF-BKO-CATBASE-008 — Histórico do item e dos lotes

**Como** curador, **quero** ver quem mudou o quê em cada item e em cada lote, **para** rastrear correções.

- Origem: versão de 2026-12-07. Regras: `RN-BKO-CATBASE-008`.

```gherkin
Cenário: Histórico do item
  Quando "Caio" abre o histórico de um item
  Então vê cada alteração com operador, data e hora, canal, lote (se houver), campos (antes e depois) e motivo

Cenário: Lista de lotes
  Quando abre "Lotes"
  Então vê cada lote com quem enviou, quando, canal, estado (em prévia, aplicado, desfeito, vencido) e o resumo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Histórico do item | — | admin, ali | admin | admin |
| C02 Lista de lotes | — | admin, ali, mcp | admin | admin |

