---
id: HU-ALI-MACRO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro]
afeta: [app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-07
---

# historias-de-usuario — macros-por-membro

Todos os requisitos tratam **dado de saúde** (e de menor): ver `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

### RF-ALI-MACRO-001 — Definir a própria meta de macros

**Como** membro adulto, **quero** definir quantos gramas de proteína, carboidrato e gordura quero por dia, **para** que o cardápio da família considere a minha meta.

- Origem: pedido (iteração 1: "cadastro de macro nutrientes para cada membro"). Regras: `RN-ALI-MACRO-001` a `-003`, `-009`. Fluxo: `FL-ALI-MACRO-01`.

```gherkin
Cenário: Meta completa
  Dado que o membro adulto "Guilherme" não tem meta
  Quando informa proteína 160 g, carboidrato 300 g e gordura 70 g e salva
  Então a meta fica ativa
  E o app mostra as calorias derivadas (160×4 + 300×4 + 70×9 = 2.470 kcal)
  E o app exibe o aviso de que não substitui orientação de profissional de saúde [sugestão ALI-P-15]

Cenário: Meta parcial
  Quando informa só proteína 160 g
  Então a meta é salva só com proteína e as calorias não são exibidas (RN-ALI-MACRO-002)

Cenário: Valor inválido
  Quando informa um valor negativo ou todos os campos em branco
  Então o app não salva e indica o erro
```

### RF-ALI-MACRO-002 — Definir a meta de macros de um menor

**Como** responsável, **quero** definir e gerenciar a meta de um menor, **para** que ele esteja no planejamento do cardápio.

- Origem: pedido (iterações 1 e 3: gestão do menor com total autonomia). Regras: `RN-ALI-MACRO-003`, `-004`; `RN-IDF-MEMBRO-005`. Fluxo: `FL-ALI-MACRO-02`.

```gherkin
Cenário: Responsável define a meta
  Dado que "Guilherme" é responsável por "Lia"
  Quando abre as metas diárias de macros no perfil da Lia e informa proteína 30 g
  Então a meta é salva sem aprovação de ninguém

Cenário: Membro que não é responsável
  Dado que "Carlos" é membro adulto sem papel de administrador
  Então ele não vê a ação de definir meta da Lia

Cenário: Menor com conta vinculada
  Dado que "Theo" é menor com conta vinculada
  Quando tenta alterar a própria meta
  Então a ação não é oferecida; só o responsável altera [sugestão IDF-P-09]
```

### RF-ALI-MACRO-003 — Ver meta de macros

**Como** membro, **quero** ver a minha meta (ou, sendo responsável, a do menor), **para** conferir o que está configurado.

- Origem: pedido (iteração 1). Regras: `RN-ALI-MACRO-003`, `-006`.

```gherkin
Cenário: Ver a própria meta
  Dado que o membro tem meta
  Quando abre "Metas diárias de macros"
  Então vê os valores em gramas, as calorias derivadas (se completa) e a data da última alteração

Cenário: Sem meta
  Dado que o membro não tem meta
  Então vê "Sem meta definida" e a explicação de que o cardápio o considera com 1 porção padrão e sem cálculo
```

### RF-ALI-MACRO-004 — Alterar meta de macros

**Como** dono da meta (ou responsável), **quero** alterar os valores, **para** acompanhar a evolução dos objetivos.

- Origem: derivado; [sugestão ALI-P-16]. Regras: `RN-ALI-MACRO-009`, `-010`.

```gherkin
Cenário: Alteração
  Dado uma meta de proteína 160 g
  Quando o dono altera para 170 g
  Então a nova meta vale a partir de agora
  E o cardápio em rascunho mostra a cobertura recalculada com a meta nova
  E o cardápio já aprovado mantém a cobertura calculada na aprovação (RN-ALI-MACRO-009)
```

### RF-ALI-MACRO-005 — Remover meta de macros

**Como** dono da meta (ou responsável), **quero** remover a meta, **para** que o membro deixe de ser considerado no planejamento.

- Origem: derivado. Regras: `RN-ALI-MACRO-008`.

```gherkin
Cenário: Remoção
  Dado que "Marina" tem meta
  Quando ela remove a meta e confirma
  Então "Marina" deixa de contar nos próximos cálculos do cardápio
  E cardápios aprovados não mudam
```

### RF-ALI-MACRO-006 — Meta de outro adulto por delegação [sugestão ALI-P-19]

**Como** adulto, **quero** permitir que outro adulto da família gerencie minha meta, **para** que ele planeje minha dieta.

- Origem: hipótese a validar (um adulto planeja a dieta do cônjuge); depende de decisão em `IDF-P-12`. Regras: `RN-ALI-MACRO-007`.

```gherkin
Cenário: Delegação concedida
  Dado que "Marina" concedeu a "Guilherme" permissão para gerenciar sua meta de macros
  Quando "Guilherme" altera a meta da Marina
  Então a alteração é aceita e fica registrada como feita por "Guilherme"

Cenário: Sem delegação
  Dado que "Marina" não concedeu permissão
  Quando "Guilherme" tenta ver ou alterar os valores da meta dela
  Então o acesso é negado

Cenário: Revogação
  Quando "Marina" revoga a delegação
  Então "Guilherme" perde o acesso imediatamente, inclusive pelo assistente
```

### RF-ALI-MACRO-007 — Visibilidade da meta entre membros [sugestão ALI-P-17]

**Como** membro adulto, **quero** que meus valores de meta não sejam vistos por outros adultos, **para** preservar meus dados de saúde, sem prejudicar o planejamento do cardápio.

- Origem: `IDF-P-12`; [sugestão ALI-P-17]. Regras: `RN-ALI-MACRO-006`.

```gherkin
Cenário: Outros adultos veem só a cobertura
  Dado que "Marina" tem meta
  Quando "Guilherme" abre o cardápio
  Então vê "Marina" com a cobertura em % por macro
  E não vê os gramas da meta dela

Cenário: Menor
  Dado que "Guilherme" é responsável pela "Lia"
  Então ele vê os valores da meta da Lia
  E um membro adulto que não é administrador vê só a cobertura da Lia
```

### RF-ALI-MACRO-008 — Histórico de alterações da meta [sugestão ALI-P-16]

**Como** dono da meta (ou responsável), **quero** ver como minha meta mudou ao longo do tempo, **para** relacioná-la ao meu progresso.

- Origem: [sugestão ALI-P-16]. Regras: `RN-ALI-MACRO-010`.

```gherkin
Cenário: Histórico
  Dado que a meta foi alterada duas vezes
  Quando o dono abre o histórico
  Então vê cada versão com data, valores e quem alterou
```
