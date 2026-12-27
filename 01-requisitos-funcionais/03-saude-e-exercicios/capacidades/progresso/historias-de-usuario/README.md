---
id: HU-SAU-PROGRESSO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso]
afeta: [app-android, app-ios, web-app, servico-saude]
atualizado: 2026-12-27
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

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Registro válido | agente, sau | and, ios, web | — | and, ios, web |
| C02 Data futura | sau | and, ios, web | — | and, ios, web |
| C03 Valor inválido | sau | and, ios, web | and, ios, web | and, ios, web |
| C04 Registro em data anterior | sau | and, ios, web | — | and, ios, web |
| C05 Alvo atingido | sau | and, ios, web | — | and, ios, web |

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

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Gráfico | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Lista | sau | and, ios, web | and, ios, web | and, ios, web |
| C03 Poucos dados | sau | and, ios, web | and, ios, web | and, ios, web |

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

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Correção | agente, sau | and, ios, web | — | and, ios, web |
| C02 Dependente com conta vinculada | sau | and, ios, web | — | and, ios, web |

### RF-SAU-PROGRESSO-004 — Excluir registro

**Como** dono do objetivo, **quero** excluir um registro, **para** remover algo registrado por engano.

- Origem: derivado. Regras: `RN-SAU-PROGRESSO-006`, `-007`.

```gherkin
Cenário: Exclusão confirmada
  Quando o dono escolhe "Excluir" no registro de 7/12 e confirma
  Então o registro é removido, o valor atual e o gráfico são recalculados
  E o app mostra "Registro excluído."

Cenário: Registro inicial
  Quando o dono tenta excluir o registro inicial do objetivo
  Então o app recusa e orienta a editar o registro ou excluir o objetivo (RF-SAU-OBJETIVO-006)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Exclusão confirmada | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Registro inicial | sau | and, ios, web | — | and, ios, web |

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

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Registro só no histórico | agente, sau | and, ios, web | — | and, ios, web |
| C02 Objetivo criado depois | sau | and, ios, web | and, ios, web | and, ios, web |
| C03 Com objetivo ativo da mesma medida | sau | and, ios, web | — | and, ios, web |

### RF-SAU-PROGRESSO-006 — Registrar progresso de um dependente e do próprio dependente com conta

**Como** responsável, **quero** registrar o progresso do dependente, e **como** dependente com conta vinculada, **quero** registrar o meu próprio, **para** acompanhar sem depender de ninguém.

- Origem: pedido (iteração 3); (decidido em 2026-12-07, PQ-026). Regras: `RN-SAU-PROGRESSO-002`; `RN-SAU-OBJETIVO-008`; `RN-IDF-MEMBRO-005`, `-007`.

```gherkin
Cenário: Responsável registra
  Dado que "Ana" é responsável pelo "Pedro"
  Quando registra 54,2 kg para o objetivo do Pedro
  Então o registro é salvo, com Ana como autora

Cenário: Dependente com conta registra o próprio
  Dado que "Theo" tem conta vinculada
  Quando registra o próprio peso
  Então o registro é salvo, com Theo como autor
  E a escolha "De quem são os dados" não aparece, porque só há uma pessoa

Cenário: Dependente não registra de outro
  Quando Theo tenta registrar para outro membro
  Então o acesso é negado

Cenário: Quem não é da família
  Dado que o usuário não é membro da família do Pedro (todo adulto ativo da família é responsável por ele, revisto em 2026-12-13, DIV-015)
  Quando tenta registrar progresso para o Pedro
  Então o acesso é negado
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Responsável registra | agente, sau | and, ios, web | — | and, ios, web |
| C02 Dependente com conta registra o próprio | sau | and, ios, web | and, ios, web | and, ios, web |
| C03 Dependente não registra de outro | sau | and, ios, web | — | and, ios, web |
| C04 Quem não é da família | sau | and, ios, web | — | and, ios, web |

### RF-SAU-PROGRESSO-007 — Registrar uma avaliação corporal

**Como** membro adulto, **quero** registrar de uma vez as dobras cutâneas ou as circunferências que medi (ou que meu avaliador mediu), **para** acompanhar minha composição corporal ao longo do tempo.

- Origem: pedido (2026-12-10, revisão r02 do módulo: "quais medidas são essas? 3 dobras, 7 dobras, circunferências"). Regras: `RN-SAU-PROGRESSO-001`, `-009`; catálogo `ART-MEDIDAS`.

```gherkin
Cenário: Avaliação de 3 dobras
  Dado que "Guilherme" abre "Nova avaliação" e escolhe "3 dobras (Jackson e Pollock, homens)"
  Então o app pede peitoral, abdominal e coxa, em mm, com o "como medir" de cada uma
  Quando ele informa 12,0, 22,5 e 15,0 e salva
  Então três registros são criados na data de hoje, ligados à avaliação

Cenário: Avaliação de 7 dobras
  Quando escolhe "7 dobras (Jackson e Pollock)"
  Então o app pede peitoral, axilar média, tríceps, subescapular, abdominal, supra-ilíaca e coxa

Cenário: Circunferências
  Quando escolhe "Circunferências completas"
  Então o app pede as 16 circunferências, com braço, antebraço, coxa e panturrilha nos lados direito e esquerdo
  E aceita deixar a avaliação livre com só as medidas preenchidas, se a pessoa trocar para "Avaliação livre"

Cenário: Protocolo incompleto
  Dado uma avaliação de 3 dobras com a coxa em branco
  Quando o usuário tenta salvar
  Então o app indica a coxa como obrigatória no protocolo e oferece salvar como avaliação livre

Cenário: Medida fora do limite
  Quando informa 120 mm numa dobra
  Então o app recusa e diz que dobras ficam entre 2 e 80 mm

Cenário: Conta para os objetivos
  Dado um objetivo ativo "Cintura em 86 cm"
  Quando uma avaliação de circunferências registra cintura de 92 cm
  Então o andamento do objetivo é recalculado com 92 cm
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Avaliação de 3 dobras | agente, sau | and, ios, web | — | and, ios, web |
| C02 Avaliação de 7 dobras | — | and, ios, web | — | and, ios, web |
| C03 Circunferências | — | and, ios, web | — | and, ios, web |
| C04 Protocolo incompleto | sau | and, ios, web | — | and, ios, web |
| C05 Medida fora do limite | sau | and, ios, web | — | and, ios, web |
| C06 Conta para os objetivos | sau | and, ios, web | — | and, ios, web |

### RF-SAU-PROGRESSO-008 — Gordura corporal estimada pelas dobras

**Como** membro adulto, **quero** ver a estimativa da minha gordura corporal a partir das dobras, **para** não depender de outra ferramenta para fazer a conta.

- Origem: pedido (2026-12-10, revisão r02 do módulo); (decidido em 2026-12-10, SAU-P-25); perfil de saúde (decidido em 2026-12-12, ALI-P-25; aplicado em 2026-12-13, DIV-012). Regras: `RN-SAU-PROGRESSO-010`, `RN-SAU-PROGRESSO-011`.

```gherkin
Cenário: Estimativa a partir de 3 dobras
  Dado um homem de 30 anos com peitoral 12,0 mm, abdominal 22,5 mm e coxa 15,0 mm
  Quando salva a avaliação de 3 dobras
  Então o app registra "Gordura corporal: 14,9% (estimado pelas dobras)"

Cenário: Falta sexo ou data de nascimento
  Dado que o perfil de saúde não tem sexo nem data de nascimento
  Quando salva uma avaliação de dobras
  Então o app pergunta os dois antes de calcular e explica para que servem
  E guarda no perfil de saúde o que a pessoa informar
  E, se a pessoa não informar, salva as dobras sem a estimativa

Cenário: Perfil de saúde já preenchido
  Dado que o perfil de saúde tem sexo masculino e data de nascimento 14/03/1996
  Quando salva uma avaliação de dobras
  Então o app mostra os dois preenchidos para conferir ou alterar antes de calcular
  E uma alteração feita ali fica guardada no perfil de saúde

Cenário: Dependente
  Dado uma avaliação de dobras do dependente "Theo"
  Então as dobras são registradas e nenhuma estimativa de gordura é calculada

Cenário: Sempre estimado
  Então todo valor calculado aparece com a palavra "estimado" e sem interpretação de saúde
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Estimativa a partir de 3 dobras | agente, sau | and, ios, web | — | and, ios, web |
| C02 Falta sexo ou data de nascimento | sau | and, ios, web | — | and, ios, web |
| C03 Perfil de saúde já preenchido | sau | and, ios, web | and, ios, web | and, ios, web |
| C04 Dependente | sau | and, ios, web | — | and, ios, web |
| C05 Sempre estimado | sau | and, ios, web | and, ios, web | and, ios, web |


### RF-SAU-PROGRESSO-009 — Peso e medidas na unidade do usuário

**Como** membro que usa libras e polegadas, **quero** ver e registrar peso e medidas nessas unidades, **para** acompanhar o corpo como estou acostumado.

- Origem: 1ª rodada de feedbacks (CFG-02, unidades no treino), ADR-0082 §3. Telas: protótipos `Objetivos`, `Progresso` e `AvaliacaoCorporal` (só a unidade do texto muda, DEC-649). Regras: `RN-SAU-PROGRESSO-012`; `RN-SAU-OBJETIVO-002`; `RN-IDF-MEMBRO-018`, `-019`.

```gherkin
Cenário: Objetivo de peso em libras
  Dado que o peso corporal na preferência do usuário é lb
  E o objetivo "Chegar a 78 kg" com último registro 82,4 kg
  Então o objetivo mostra atual 181,7 lb e alvo 172 lb

Cenário: Registrar peso em libras
  Dado que o peso corporal na preferência do usuário é lb
  Quando o usuário registra 180 no objetivo de peso
  Então o registro aparece como 180 lb
  E o serviço guarda 81,65 kg

Cenário: Medidas em polegadas
  Dado que as medidas do corpo na preferência do usuário são in
  E a cintura registrada com 84 cm
  Então Medidas mostra a cintura com 33,1 in

Cenário: Gordura, dobras e desempenho não mudam
  Dado que o usuário usa o sistema Imperial (EUA)
  Então gordura corporal continua em %, dobras cutâneas em mm e "Corrida 5 km" em min

Cenário: Criar objetivo em libras
  Dado que o peso corporal na preferência do usuário é lb
  Quando o usuário cria um objetivo de peso com alvo 170
  Então o título padrão é "Chegar a 170 lb"
  E o serviço guarda o alvo como 77,11 kg
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Objetivo de peso em libras | and, ios, web | and, ios, web | — | — | — |
| C02 Registrar peso em libras | and, ios, web | and, ios, web | — | and, ios, web | a jornada troca a unidade em Preferências e registra um peso |
| C03 Medidas em polegadas | and, ios, web | and, ios, web | — | — | — |
| C04 Gordura, dobras e desempenho não mudam | and, ios, web | — | — | — | — |
| C05 Criar objetivo em libras | and, ios, web | and, ios, web | — | — | — |
