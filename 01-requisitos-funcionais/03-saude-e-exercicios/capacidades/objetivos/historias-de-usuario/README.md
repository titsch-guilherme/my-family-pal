---
id: HU-SAU-OBJETIVO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos]
afeta: [app-android, app-ios, web-app, servico-saude]
atualizado: 2026-12-27
---

# historias-de-usuario — objetivos

Dado de saúde: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

### RF-SAU-OBJETIVO-001 — Listar e ver os objetivos do membro

**Como** membro adulto, **quero** ver meus objetivos, **para** escolher qual acompanhar.

- Origem: protótipo `Objetivo.dc.html` (seletor "Peso corporal", "Cintura", "Corrida 5 km"). Regras: `RN-SAU-OBJETIVO-001`, `-002`. Fluxo: `FL-SAU-OBJETIVO-01`.

```gherkin
Cenário: Lista
  Dado que "Bruno" tem objetivos de peso e cintura ativos
  Quando abre Saúde > Objetivos
  Então vê os dois, com valor atual, alvo e % concluído

Cenário: Sem objetivos
  Então vê "Nenhum objetivo ainda" e a ação "Novo objetivo"

Cenário: Outro adulto
  Dado que o usuário é "Ana" e o Bruno é adulto da família
  Então ela vê os objetivos do Bruno (decidido em 2026-12-07, PQ-028 e PQ-144)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Lista | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Sem objetivos | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Outro adulto | agente, sau | and, ios, web | and, ios, web | and, ios, web |

### RF-SAU-OBJETIVO-002 — Criar objetivo

**Como** membro adulto, **quero** criar um objetivo com valor atual, alvo e prazo, **para** acompanhar meu avanço.

- Origem: pedido (iteração 1), protótipo `Objetivo.dc.html`; (decidido em 2026-12-09, SAU-P-06). Regras: `RN-SAU-OBJETIVO-001` a `-004`, `-010`, `RN-SAU-PROGRESSO-008`. Fluxo: `FL-SAU-OBJETIVO-02`.

```gherkin
Cenário: Objetivo de peso
  Quando o usuário escolhe "Peso corporal", informa valor atual 86 kg, alvo 78 kg e prazo "junho"
  Então o objetivo "Chegar a 78 kg" é criado como Ativo
  E o valor 86 kg vira o primeiro registro de progresso, na data de hoje

Cenário: Medida corporal
  Quando escolhe "Medida corporal", a medida "Cintura" da lista, valor 96 cm, alvo 86 cm
  Então o objetivo "Reduzir a cintura para 86 cm" é criado

Cenário: Desempenho
  Quando escolhe "Desempenho", nome "Corrida 5 km", unidade "min", valor 36, alvo 28
  Então o objetivo é criado

Cenário: Alvo igual ao valor atual
  Quando o alvo é igual ao valor inicial
  Então o app recusa e explica que o alvo precisa ser diferente

Cenário: Dependente com conta vinculada
  Dado que o usuário é dependente com conta vinculada
  Então "Novo objetivo" é oferecido só para o próprio perfil (revisto em 2026-12-08, revisão r01)

Cenário: Outro objetivo da mesma medida
  Dado um objetivo de peso ativo, com 82,4 kg no último registro
  Quando o usuário cria outro objetivo de peso com valor atual 81 kg
  Então os dois objetivos mostram 81 kg como valor atual
  E, se o valor informado fosse 82,4 kg, o histórico do primeiro objetivo não ganharia um registro repetido

Cenário: Voltar um passo
  Dado que o usuário está nos valores de um objetivo de "Cintura", com a partida e o alvo digitados
  Quando toca em "Voltar"
  Então vê a escolha da medida, com "Cintura" marcada
  E, ao continuar com a mesma medida, a partida e o alvo ainda estão lá
  E "Voltar" só sai do formulário no primeiro passo

Cenário: Trocar a medida
  Dado que o usuário digitou a partida e o alvo do desempenho "Correr", em min
  Quando volta e muda o nome para "Correr na rua"
  Então a partida e o alvo ficam vazios
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Objetivo de peso | agente, sau | and, ios, web | — | and, ios, web |
| C02 Medida corporal | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Desempenho | — | and, ios, web | — | and, ios, web |
| C04 Alvo igual ao valor atual | sau | and, ios, web | — | and, ios, web |
| C05 Dependente com conta vinculada | sau | and, ios, web | — | and, ios, web |
| C06 Outro objetivo da mesma medida | sau | and, ios, web | — | and, ios, web |
| C07 Voltar um passo | — | and, ios, web | — | — |
| C08 Trocar a medida | — | and, ios, web | — | — |

### RF-SAU-OBJETIVO-003 — Ver andamento do objetivo

**Como** dono do objetivo, **quero** ver onde estou em relação ao alvo, **para** me manter motivado.

- Origem: protótipo `Objetivo.dc.html` ("82,4 kg · meta 78 kg · 45% concluído · faltam 4,4 kg", gráfico de 8 semanas atrás até hoje). Regras: `RN-SAU-OBJETIVO-003`, `-004`.

```gherkin
Cenário: Andamento
  Dado o objetivo de peso 86 → 78 kg com último registro de 82,4 kg
  Então o app mostra atual 82,4 kg, alvo 78 kg, "45% concluído" e "faltam 4,4 kg"
  E mostra o gráfico do histórico (RF-SAU-PROGRESSO-002)

Cenário: Alvo ultrapassado
  Dado que o último registro é 77,5 kg
  Então o % concluído aparece como 100% e o app oferece concluir o objetivo (RF-SAU-OBJETIVO-005)

Cenário: Prazo
  Dado que o objetivo tem prazo
  Então o app mostra o prazo e quantos dias faltam
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Andamento | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Alvo ultrapassado | sau | and, ios, web | and, ios, web | and, ios, web |
| C03 Prazo | sau | and, ios, web | and, ios, web | and, ios, web |

### RF-SAU-OBJETIVO-004 — Editar objetivo

**Como** dono do objetivo, **quero** ajustar alvo, prazo e título, **para** refletir mudanças de plano.

- Origem: derivado. Regras: `RN-SAU-OBJETIVO-006`, `-012`.

```gherkin
Cenário: Alterar alvo
  Dado o objetivo 86 → 78 kg
  Quando o dono altera o alvo para 80 kg
  Então o % concluído é recalculado com o novo alvo
  E o app mostra "Objetivo atualizado."
  E o histórico de registros não muda

Cenário: Tipo e unidade
  Então tipo e unidade não podem ser alterados (crie outro objetivo)

Cenário: Sair sem salvar
  Dado que o dono mudou o alvo para 80 kg e não salvou
  Quando toca em "Voltar"
  Então o app pergunta "Descartar o que você mudou?", com "Continuar editando" e "Descartar"
  E, sem nada mudado, "Voltar" sai direto (decidido em 2027-01-01, SAU-P-58)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Alterar alvo | agente, sau | and, ios, web | — | and, ios, web |
| C02 Tipo e unidade | sau | and, ios, web | — | and, ios, web |
| C03 Sair sem salvar | — | and, ios, web | and, ios, web | — |

### RF-SAU-OBJETIVO-005 — Concluir e arquivar objetivo

**Como** dono do objetivo, **quero** marcá-lo como concluído ou arquivá-lo, **para** mantê-lo no histórico sem poluir a lista.

- Origem: derivado; (decidido em 2026-12-09, SAU-P-10). Regras: `RN-SAU-OBJETIVO-005`, `-011`.

```gherkin
Cenário: Alvo atingido
  Dado que o último registro atingiu o alvo
  Então o app avisa "Você chegou a {alvo}!", com o valor do alvo, e oferece "Concluir objetivo"
  E o objetivo só muda de estado se o usuário aceitar
  E, ao aceitar, o app mostra "Objetivo concluído." (decidido em 2026-12-31, SAU-P-51)

Cenário: Arquivar
  Quando o dono arquiva um objetivo ativo
  Então ele sai da lista principal e fica em "Arquivados", com o histórico preservado
  E o app mostra "Objetivo arquivado." (decidido em 2026-12-31, SAU-P-51)

Cenário: Reativar
  Quando o dono reativa um objetivo Arquivado ou Concluído
  Então ele volta a Ativo
  E o app mostra "Objetivo reativado." (decidido em 2026-12-31, SAU-P-51)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Alvo atingido | agente, sau | and, ios, web | — | and, ios, web |
| C02 Arquivar | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Reativar | — | and, ios, web | — | and, ios, web |

### RF-SAU-OBJETIVO-006 — Excluir objetivo

**Como** dono do objetivo, **quero** excluir um objetivo criado por engano, **para** removê-lo por completo.

- Origem: derivado; (decidido em 2026-12-09, SAU-P-12). Regras: `RN-SAU-OBJETIVO-007`, `-011`.

```gherkin
Cenário: Objetivo sem registros além do inicial
  Quando o dono confirma a exclusão (confirmação simples)
  Então o objetivo e seu registro inicial são removidos
  E o app mostra "Objetivo excluído." (decidido em 2026-12-31, SAU-P-51)

Cenário: Objetivo com histórico
  Dado que o objetivo tem 12 registros
  Quando o dono tenta excluir
  Então o app avisa que os 12 registros também serão apagados, de forma irreversível, e oferece "Arquivar"
  E "Cancelar" fecha o aviso sem apagar nem arquivar (decidido em 2027-01-01, SAU-P-52)
  E exige confirmação reforçada
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Objetivo sem registros além do inicial | agente, sau | and, ios, web | — | and, ios, web |
| C02 Objetivo com histórico | sau | and, ios, web | — | and, ios, web |

### RF-SAU-OBJETIVO-007 — Gerenciar os objetivos de um dependente

**Como** responsável, **quero** criar, editar e excluir os objetivos do dependente, **para** gerenciá-lo com total autonomia.

- Origem: pedido (iteração 3); (decidido em 2026-12-09, SAU-P-11). Regras: `RN-SAU-OBJETIVO-002`, `-008`, `-009`; `RN-IDF-MEMBRO-005`.

```gherkin
Cenário: Responsável cria o objetivo
  Dado que "Ana" é responsável pelo "Pedro"
  Quando cria no perfil do Pedro o objetivo "Ganhar massa: 56 kg"
  Então o objetivo é criado para o Pedro, sem aprovação dele

Cenário: Aviso de saúde
  Quando o objetivo é de um dependente
  Então o app mostra o aviso de que não substitui profissional de saúde (decidido em 2026-12-09, SAU-P-11)

Cenário: Dependente com conta vinculada
  Dado que "Theo" tem conta vinculada
  Então ele vê e altera os objetivos dele (revisto em 2026-12-08, revisão r01)
  E a escolha "De quem são os dados" não aparece, porque só há uma pessoa
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Responsável cria o objetivo | agente, sau | and, ios, web | — | and, ios, web |
| C02 Aviso de saúde | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Dependente com conta vinculada | — | and, ios, web | and, ios, web | and, ios, web |

