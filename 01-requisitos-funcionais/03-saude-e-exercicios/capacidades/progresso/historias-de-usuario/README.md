---
id: HU-SAU-PROGRESSO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso]
afeta: [app-android, app-ios, web-app, servico-saude]
atualizado: 2026-12-07
---

# historias-de-usuario — progresso

Dado de saúde: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

### RF-SAU-PROGRESSO-001 — Registrar progresso em um objetivo

**Como** membro, **quero** registrar um valor e a data para um objetivo, **para** acompanhar meu avanço.

- Origem: pedido (iteração 1), protótipo `Objetivo.dc.html` ("Registrar progresso": valor, data, "Salvar registro"). Regras: `RN-SAU-PROGRESSO-001` a `-004`. Fluxo: `FL-SAU-PROGRESSO-01`.

```gherkin
Cenário: Registro válido
  Dado o objetivo "Chegar a 78 kg" com último valor 82,8 kg
  Quando o usuário informa 82,4 e a data de hoje e toca em "Salvar registro"
  Então o registro é salvo
  E o valor atual do objetivo passa a ser 82,4 kg e o % concluído é recalculado

Cenário: Data futura
  Quando o usuário informa uma data de amanhã
  Então o app recusa e pede uma data até hoje

Cenário: Valor inválido
  Quando o valor é vazio, zero ou negativo
  Então o app recusa e indica o erro

Cenário: Registro em data anterior
  Quando o usuário registra um valor com data de duas semanas atrás
  Então ele entra no histórico na posição da data
  E o valor atual continua sendo o registro de data mais recente

Cenário: Alvo atingido
  Quando o registro atinge o alvo
  Então o app avisa e oferece concluir o objetivo (RF-SAU-OBJETIVO-005)
```

### RF-SAU-PROGRESSO-002 — Ver histórico e gráfico de progresso

**Como** dono do objetivo, **quero** ver a evolução ao longo do tempo, **para** entender se estou no caminho.

- Origem: protótipo `Objetivo.dc.html` (gráfico "8 semanas atrás — hoje"). Regras: `RN-SAU-PROGRESSO-005`.

```gherkin
Cenário: Gráfico
  Dado um objetivo com 8 registros nas últimas semanas
  Então o app mostra o gráfico com os valores em ordem de data e destaca o último
  E mostra o alvo como referência

Cenário: Lista
  Quando o usuário abre o histórico
  Então vê cada registro com data, valor, nota e autor (se registrado por outra pessoa)

Cenário: Poucos dados
  Dado um objetivo com apenas o registro inicial
  Então o gráfico mostra um ponto e a mensagem "Registre mais valores para ver a evolução"
```

### RF-SAU-PROGRESSO-003 — Editar registro

**Como** dono do objetivo, **quero** corrigir um registro, **para** consertar um erro de digitação.

- Origem: derivado. Regras: `RN-SAU-PROGRESSO-006`.

```gherkin
Cenário: Correção
  Dado um registro de 28,4 kg digitado errado
  Quando o dono altera para 82,4 kg
  Então o histórico e o valor atual são recalculados

Cenário: Dependente com conta vinculada
  Dado que o usuário é dependente com conta vinculada
  Então ele não edita registros; o responsável edita (decidido em 2026-12-07, PQ-026)
```

### RF-SAU-PROGRESSO-004 — Excluir registro

**Como** dono do objetivo, **quero** excluir um registro, **para** remover algo registrado por engano.

- Origem: derivado. Regras: `RN-SAU-PROGRESSO-006`, `-007`.

```gherkin
Cenário: Exclusão confirmada
  Quando o dono escolhe "Excluir" no registro de 7/12 e confirma
  Então o registro é removido, o valor atual e o gráfico são recalculados

Cenário: Registro inicial
  Quando o dono tenta excluir o registro inicial do objetivo
  Então o app recusa e orienta a editar o registro ou excluir o objetivo (RF-SAU-OBJETIVO-006)
```

### RF-SAU-PROGRESSO-005 — Registrar medida sem objetivo

**Como** membro, **quero** registrar "pesei 77,4 kg hoje" mesmo sem objetivo, **para** manter o histórico do meu peso e das minhas medidas sem precisar de uma meta.

- Origem: protótipo `Assistente.dc.html`; (decidido em 2026-12-09, SAU-P-07). Regras: `RN-SAU-PROGRESSO-008`.

```gherkin
Cenário: Registro só no histórico
  Dado que o membro não tem objetivo de peso
  Quando registra 77,4 kg
  Então o registro é salvo no histórico de peso do membro
  E o app sugere "Criar objetivo de peso", com "Agora não" como alternativa
  E escolher "Agora não" não desfaz o registro

Cenário: Objetivo criado depois
  Dado registros de peso sem objetivo, o mais recente de 77,4 kg
  Quando o membro cria um objetivo de peso
  Então o valor inicial sugerido é 77,4 kg
  E o histórico do objetivo mostra também os registros anteriores

Cenário: Com objetivo ativo da mesma medida
  Dado dois objetivos de peso ativos
  Quando o membro registra 77,4 kg
  Então o registro conta para os dois objetivos, sem perguntar em qual
```

### RF-SAU-PROGRESSO-006 — Registrar progresso de um dependente e do próprio dependente com conta

**Como** responsável, **quero** registrar o progresso do dependente, e **como** dependente com conta vinculada, **quero** registrar o meu próprio, **para** acompanhar sem depender de ninguém.

- Origem: pedido (iteração 3); (decidido em 2026-12-07, PQ-026). Regras: `RN-SAU-PROGRESSO-002`; `RN-IDF-MEMBRO-005`, `-007`.

```gherkin
Cenário: Responsável registra
  Dado que "Ana" é responsável pelo "Pedro"
  Quando registra 54,2 kg para o objetivo do Pedro
  Então o registro é salvo, com Ana como autora

Cenário: Dependente com conta registra o próprio
  Dado que "Theo" tem conta vinculada
  Quando registra o próprio peso
  Então o registro é salvo, com Theo como autor

Cenário: Dependente não registra de outro
  Quando Theo tenta registrar para outro membro
  Então o acesso é negado

Cenário: Adulto sem relação
  Dado que o usuário é um adulto que não é responsável pelo Pedro
  Quando tenta registrar progresso para o Pedro
  Então o acesso é negado
```
