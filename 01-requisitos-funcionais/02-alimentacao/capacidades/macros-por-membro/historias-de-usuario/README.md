---
id: HU-ALI-MACRO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro]
afeta: [app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-12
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
  E o app exibe o aviso de que não substitui orientação de profissional de saúde (decidido em 2026-12-12, ALI-P-15)

Cenário: Meta parcial
  Quando informa só proteína 160 g
  Então a meta é salva só com proteína e as calorias não são exibidas (RN-ALI-MACRO-002)

Cenário: Valor inválido
  Quando informa um valor negativo ou todos os campos em branco
  Então o app não salva e indica o erro
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Meta completa | ali | — | and, ios, web | and, ios, web |
| C02 Meta parcial | ali | — | — | and, ios, web |
| C03 Valor inválido | ali | — | — | and, ios, web |

### RF-ALI-MACRO-002 — Definir a meta de macros de um dependente

**Como** responsável, **quero** definir e gerenciar a meta de um dependente, **para** que ele esteja no planejamento do cardápio.

- Origem: pedido (iterações 1 e 3: gestão do dependente com total autonomia). Regras: `RN-ALI-MACRO-003`, `-004`; `RN-IDF-MEMBRO-005`. Fluxo: `FL-ALI-MACRO-02`.

```gherkin
Cenário: Responsável define a meta
  Dado que "Guilherme" é responsável por "Lia"
  Quando abre as metas diárias de macros no perfil da Lia e informa proteína 30 g
  Então a meta é salva sem aprovação de ninguém

Cenário: Outro adulto da família
  Dado que "Marina" é adulta sem papel de administrador
  Quando define a meta de proteína da Lia em 30 g
  Então a meta é salva, porque todo adulto é responsável pelos dependentes (decidido em 2026-12-12, revisão r01 do 02)

Cenário: Dependente com conta vinculada
  Dado que "Lia" é dependente com conta vinculada
  Quando altera a própria meta
  Então a meta é salva e o responsável vê a alteração com autor e data (revisto em 2026-12-08, revisão r01)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Responsável define a meta | ali | — | — | and, ios, web |
| C02 Outro adulto da família | ali | — | — | and, ios, web |
| C03 Dependente com conta vinculada | ali | — | and, ios, web | and, ios, web |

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
  Então vê "Você ainda não tem meta" e a explicação de que o cardápio o considera com 1 porção padrão e sem cálculo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ver a própria meta | ali | — | and, ios, web | and, ios, web |
| C02 Sem meta | ali | — | and, ios, web | and, ios, web |

### RF-ALI-MACRO-004 — Alterar meta de macros

**Como** dono da meta (ou responsável), **quero** alterar os valores, **para** acompanhar a evolução dos objetivos.

- Origem: derivado; (decidido em 2026-12-12, ALI-P-16). Regras: `RN-ALI-MACRO-009`, `-010`.

```gherkin
Cenário: Alteração
  Dado uma meta de proteína 160 g
  Quando o dono altera para 170 g
  Então a nova meta vale a partir de agora
  E o cardápio em rascunho mostra a cobertura recalculada com a meta nova
  E o cardápio já aprovado mantém a cobertura calculada na aprovação (RN-ALI-MACRO-009)

Cenário: Rascunho avisa que a meta mudou
  Dado um cardápio da semana em rascunho, gerado com a meta de proteína de 160 g de "Guilherme"
  Quando ele altera a meta para 170 g e abre o cardápio
  Então vê "A meta de Guilherme mudou" e "As porções deste rascunho usam a meta anterior. Gere o cardápio de novo para usar a nova."
  E o botão "Gerar cardápio" abre a geração, com a substituição do rascunho
  E o aviso sai quando ele o fecha, gera de novo ou aprova o cardápio (RN-ALI-MACRO-009)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Alteração | ali | — | and, ios, web | and, ios, web |
| C02 Rascunho avisa que a meta mudou | ali | and, ios, web | — | — |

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

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Remoção | ali | — | — | and, ios, web |

### RF-ALI-MACRO-006 — Adulto vê e edita a meta de outro adulto (sem delegação)

**Como** adulto, **quero** ver e editar a meta de macros de outro adulto da família, **para** planejar a dieta do meu cônjuge sem pedir permissão.

- Origem: (decidido em 2026-12-07, PQ-028 e PQ-144). Regras: `RN-ALI-MACRO-003`, `RN-ALI-MACRO-007`.

```gherkin
Cenário: Adulto edita a meta de outro adulto
  Dado que "Marina" e "Guilherme" são adultos da mesma família
  Quando "Guilherme" altera a meta de macros da Marina
  Então a alteração é aceita sem consentimento ou delegação
  E fica registrada como feita por "Guilherme" no histórico (RF-ALI-MACRO-008)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Adulto edita a meta de outro adulto | ali | — | — | — |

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
  E "Marina", adulta sem papel de administrador, também vê e edita a meta da Lia (decidido em 2026-12-12, revisão r01 do 02)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Adulto vê a meta de outro adulto | ali | — | — | — |
| C02 Dependente | ali | — | — | — |

### RF-ALI-MACRO-008 — Histórico de alterações da meta (decidido em 2026-12-12, ALI-P-16)

**Como** dono da meta (ou responsável), **quero** ver como minha meta mudou ao longo do tempo, **para** relacioná-la ao meu progresso.

- Origem: (decidido em 2026-12-12, ALI-P-16). Regras: `RN-ALI-MACRO-010`.

```gherkin
Cenário: Histórico
  Dado que a meta foi alterada duas vezes
  Quando o dono abre o histórico
  Então vê cada versão com data, valores e quem alterou
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Histórico | ali | — | and, ios, web | and, ios, web |

### RF-ALI-MACRO-009 — Definir a meta por calorias e distribuição em %

**Como** membro adulto, **quero** informar quantas calorias quero por dia e quanto delas vem de cada macro, **para** não ter que calcular os gramas.

- Origem: referência Lifesum ("Adjust calories" e "Adjust macronutrients": calorias por dia e carboidrato, proteína e gordura em % que somam 100%); (decidido em 2026-12-12, ALI-P-23). Regras: `RN-ALI-MACRO-011`, `-012`. Fluxo: `FL-ALI-MACRO-04`.

```gherkin
Cenário: Meta por calorias
  Dado que "Marina" escolhe o modo "Calorias e %" na tela de metas
  Quando informa 2.000 kcal com carboidrato 50%, proteína 20% e gordura 30% e salva
  Então a meta fica com 2.000 kcal, carboidrato 250 g, proteína 100 g e gordura 67 g
  E a tela mostra, em cada macro, os gramas, o % e as kcal

Cenário: Soma diferente de 100%
  Quando "Marina" deixa carboidrato 50%, proteína 25% e gordura 30%
  Então o anel mostra 105% e o app diz "Ajuste para somar 100%"
  E "Salvar" fica desativado

Cenário: Mudar só as calorias
  Dado a meta de 2.000 kcal com 50/20/30
  Quando "Marina" muda para 1.800 kcal
  Então a distribuição continua 50/20/30 e os gramas são recalculados

Cenário: Trocar de modo
  Dado a meta de "Marina" em "Calorias e %"
  Quando ela troca para o modo "Gramas"
  Então a tela mostra os gramas atuais da meta, editáveis um a um
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Meta por calorias | ali | — | and, ios, web | and, ios, web |
| C02 Soma diferente de 100% | ali | — | and, ios, web | and, ios, web |
| C03 Mudar só as calorias | ali | — | — | and, ios, web |
| C04 Trocar de modo | ali | — | and, ios, web | and, ios, web |

### RF-ALI-MACRO-010 — Calcular uma meta sugerida a partir do objetivo de peso

**Como** membro adulto, **quero** que o app sugira minhas calorias e macros a partir do meu objetivo de peso, **para** começar com um número razoável sem saber a conta.

- Origem: referência Lifesum ("What's your goal?": perder, manter ou ganhar peso; peso atual, peso alvo e ritmo por semana; "You've set a new goal!" com calorias e distribuição); artefato `_artefatos/catalogo-de-objetivos-nutricionais`; (decidido em 2026-12-12, ALI-P-24); dados pessoais: (decidido em 2026-12-12, ALI-P-25). Muda a sugestão `ALI-P-15` (`RN-ALI-MACRO-004`). Regras: `RN-ALI-MACRO-013`, `-014`, `-015`; `RN-SAU-OBJETIVO-002`. Fluxo: `FL-ALI-MACRO-05`.

```gherkin
Cenário: Perder peso
  Dado que "Marina" é adulta, com 35 anos, sexo feminino, 165 cm e 72 kg no último registro de peso
  Quando abre "Calcular meta", escolhe "Perder peso", alvo 68 kg, ritmo 0,5% do peso por semana e nível de atividade "Moderado"
  Então o app mostra a conta: gasto estimado de 2.190 kcal por dia, menos 396 kcal pelo ritmo (0,5% de 72 kg = 0,36 kg por semana)
  E sugere 1.800 kcal com a distribuição padrão de "Perder peso"
  E mostra o aviso de que é uma estimativa e não substitui orientação de profissional de saúde
  E oferece "Usar esta meta" e "Ajustar"

Cenário: Usar a sugestão
  Quando "Marina" toca em "Usar esta meta"
  Então a meta dela passa a ser a sugerida, como nova versão com a origem "calculada" (RN-ALI-MACRO-010)
  E o objetivo de peso "Chegar a 68 kg" é criado no módulo Saúde, se ela ainda não tinha um objetivo de peso ativo

Cenário: Objetivo de peso já existe
  Dado que "Marina" tem o objetivo de peso ativo "Chegar a 68 kg"
  Quando abre "Calcular meta"
  Então o app já traz "Perder peso" e o alvo de 68 kg, e pergunta só o ritmo e o nível de atividade

Cenário: Gasto em repouso informado (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15)
  Dado que "Guilherme" sabe o próprio gasto em repouso, 1.750 kcal por dia
  Quando abre "Calcular meta", toca em "Informar meu gasto em repouso" e digita 1.750
  Então o app usa 1.750 × o fator do nível de atividade, sem pedir altura, sexo nem data de nascimento

Cenário: Ritmos aceitos
  Quando escolhe o ritmo
  Então vê 0,5%, 0,75% e 1% do peso por semana, cada um também em kg, com 0,5% marcado como recomendado

Cenário: Manter o peso
  Quando escolhe "Manter peso"
  Então o app não pede alvo nem ritmo e sugere o gasto estimado como meta

Cenário: Piso de segurança
  Dado que a conta resulta em menos que o piso do sexo informado
  Então o app sugere o piso e explica que não sugere menos que isso
  E sugere um ritmo menor

Cenário: Falta altura, sexo ou idade
  Dado que o perfil de "Marina" não tem altura
  Quando abre "Calcular meta"
  Então o app pede a altura só para a conta e diz para que serve
  E, se ela não informar, o cálculo não é feito e a meta manual continua disponível

Cenário: Dependente
  Dado que "Lia" é dependente
  Quando "Guilherme" abre as metas da Lia
  Então "Calcular meta" não aparece (RN-ALI-MACRO-004)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Perder peso | ali | — | and, ios, web | and, ios, web |
| C02 Usar a sugestão | ali | — | — | and, ios, web |
| C03 Objetivo de peso já existe | ali | — | — | and, ios, web |
| C04 Gasto em repouso informado (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15) | ali | — | — | and, ios, web |
| C05 Ritmos aceitos | — | — | and, ios, web | and, ios, web |
| C06 Manter o peso | ali | — | — | and, ios, web |
| C07 Piso de segurança | ali | — | — | and, ios, web |
| C08 Falta altura, sexo ou idade | ali | — | — | and, ios, web |
| C09 Dependente | ali | — | and, ios, web | and, ios, web |

### RF-ALI-MACRO-011 — Restaurar a distribuição padrão

**Como** membro, **quero** voltar à distribuição padrão depois de mexer nos %, **para** desfazer ajustes sem lembrar os números.

- Origem: referência Lifesum ("Set to original" e "Reset to default"); (decidido em 2026-12-12, ALI-P-23). Regras: `RN-ALI-MACRO-012`.

```gherkin
Cenário: Restaurar
  Dado que "Marina" mudou a distribuição para 40/30/30
  Quando toca em "Restaurar padrão" e salva
  Então a distribuição volta ao padrão do objetivo dela, mantendo as calorias

Cenário: Meta calculada
  Dado que a meta de "Marina" veio do cálculo e ela mudou as calorias à mão
  Quando toca em "Restaurar padrão" nas calorias
  Então as calorias voltam ao valor da última sugestão calculada
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Restaurar | ali | — | — | and, ios, web |
| C02 Meta calculada | and, ios, web | — | — | and, ios, web |

### RF-ALI-MACRO-012 — Avisar quando a meta sugerida ficou antiga

**Como** membro com meta calculada, **quero** saber quando meu peso mudou o bastante para refazer a conta, **para** a meta acompanhar o meu progresso.

- Origem: derivado; (decidido em 2026-12-12, ALI-P-24). Regras: `RN-ALI-MACRO-016`.

```gherkin
Cenário: Peso mudou
  Dado que a meta de "Marina" foi calculada com 72 kg
  Quando ela registra 70 kg no progresso
  Então a tela de metas avisa que a meta sugerida usou o peso de 72 kg e que o registro de hoje é 70 kg, com "Recalcular" e "Manter"
  E a meta não muda sozinha

Cenário: Meta manual
  Dado que a meta de "Guilherme" foi definida à mão
  Então nenhum aviso de recálculo aparece
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Peso mudou | ali | — | and, ios, web | and, ios, web |
| C02 Meta manual | ali | — | and, ios, web | and, ios, web |

### RF-ALI-MACRO-013 — Alimentos do dia a dia, descontados da meta no cardápio

**Como** membro com meta, **quero** marcar os alimentos que como todo dia fora das refeições do cardápio, **para** o cardápio não passar da minha meta por causa deles.

- Origem: feedback ALI-06 da primeira rodada de feedbacks ("Cardápio considera alimentos fora das refeições": os alimentos que já existem e os novos); alimentos marcados por membro e descontados da meta no cardápio (decidido em 2026-12-19, resposta 1A da rodada r18). Regras: `RN-ALI-MACRO-017`, `RN-ALI-CARDAPIO-016`. Tela: `MetaNutricional` (estados `ver` e `diaADia`).

```gherkin
Cenário: Marcar um alimento do dia a dia
  Dado que "Guilherme" tem meta de 2.200 kcal
  Quando ele adiciona "Whey protein" (30 g) e "Café com leite" (1 xícara) aos alimentos do dia a dia
  Então a meta mostra "Alimentos do dia a dia" com 2 alimentos e 191 kcal por dia

Cenário: O cardápio desconta da meta
  Dado que "Guilherme" tem meta de 2.200 kcal e 191 kcal de alimentos do dia a dia
  Quando a família gera o cardápio da semana
  Então as porções de "Guilherme" são calculadas para 2.009 kcal nas refeições
  E a cobertura do dia de "Guilherme" soma as refeições e os alimentos do dia a dia

Cenário: Membro sem meta
  Dado que "Lia" não tem meta
  Então a tela de meta de "Lia" não oferece alimentos do dia a dia

Cenário: Tirar um alimento
  Dado que "Guilherme" tem "Whey protein" nos alimentos do dia a dia
  Quando ele tira "Whey protein"
  Então o próximo cardápio gerado ou ajustado já não desconta o "Whey protein"
  E os cardápios aprovados antes continuam como estavam
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Marcar um alimento do dia a dia | ali | — | and, ios, web | and, ios, web |
| C02 O cardápio desconta da meta | ali | — | — | and, ios, web |
| C03 Membro sem meta | — | — | — | and, ios, web |
| C04 Tirar um alimento | ali | — | — | and, ios, web |
