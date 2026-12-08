---
id: HU-ALI-MACRO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro]
afeta: [app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-07
---

# historias-de-usuario — macros-por-membro

Todos os requisitos tratam **dado de saúde** (e de dependente): ver `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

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

### RF-ALI-MACRO-002 — Definir a meta de macros de um dependente

**Como** responsável, **quero** definir e gerenciar a meta de um dependente, **para** que ele esteja no planejamento do cardápio.

- Origem: pedido (iterações 1 e 3: gestão do dependente com total autonomia). Regras: `RN-ALI-MACRO-003`, `-004`; `RN-IDF-MEMBRO-005`. Fluxo: `FL-ALI-MACRO-02`.

```gherkin
Cenário: Responsável define a meta
  Dado que "Guilherme" é responsável por "Lia"
  Quando abre as metas diárias de macros no perfil da Lia e informa proteína 30 g
  Então a meta é salva sem aprovação de ninguém

Cenário: Membro que não é responsável
  Dado que "Carlos" é membro adulto sem papel de administrador
  Então ele não vê a ação de definir meta da Lia

Cenário: Dependente com conta vinculada
  Dado que "Theo" é dependente com conta vinculada
  Quando altera a própria meta
  Então a meta é salva e o responsável vê a alteração com autor e data (revisto em 2026-12-08, revisão r01)
```

### RF-ALI-MACRO-003 — Ver meta de macros

**Como** membro, **quero** ver a minha meta (ou, sendo responsável, a do dependente), **para** conferir o que está configurado.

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

### RF-ALI-MACRO-006 — Adulto vê e edita a meta de outro adulto (sem delegação)

**Como** adulto, **quero** ver e editar a meta de macros de outro adulto da família, **para** planejar a dieta do meu cônjuge sem pedir permissão.

- Origem: (decidido em 2026-12-07, PQ-028 e PQ-144). Regras: `RN-ALI-MACRO-003`, `RN-ALI-MACRO-007`.

```gherkin
Cenário: Adulto edita a meta de outro adulto
  Dado que "Marina" e "Guilherme" são adultos da mesma família
  Quando "Guilherme" altera a meta de macros da Marina
  Então a alteração é aceita sem consentimento ou delegação
  E fica registrada como feita por "Guilherme" no histórico (RF-ALI-MACRO-008)

Cenário: Mesma regra no assistente
  Dado que "Guilherme" pede ao assistente para alterar a meta da Marina
  Então o assistente executa com as permissões de Guilherme, sem restrição entre adultos
```

### RF-ALI-MACRO-007 — Visibilidade da meta entre membros

**Como** membro adulto, **quero** ver a meta dos outros adultos da família, **para** planejar o cardápio com todos.

- Origem: (decidido em 2026-12-07, PQ-028 e PQ-144). Regras: `RN-ALI-MACRO-006`.

```gherkin
Cenário: Adulto vê a meta de outro adulto
  Dado que "Marina" tem meta
  Quando "Guilherme" abre o perfil ou o cardápio
  Então vê os gramas da meta da Marina e a cobertura em % por macro

Cenário: Dependente
  Dado que "Guilherme" é responsável pela "Lia"
  Então ele vê e edita os valores da meta da Lia
  E um membro adulto que não é administrador não gerencia a meta da Lia, só vê a cobertura dela no cardápio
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
