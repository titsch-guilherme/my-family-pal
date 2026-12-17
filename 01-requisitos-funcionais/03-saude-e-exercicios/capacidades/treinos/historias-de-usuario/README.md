---
id: HU-SAU-TREINO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos]
afeta: [app-android, app-ios, web-app, servico-saude]
atualizado: 2026-12-15
---

# historias-de-usuario — treinos

Dado de saúde: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

### RF-SAU-TREINO-001 — Listar os treinos do membro

**Como** membro adulto, **quero** ver a lista dos meus treinos, **para** escolher qual fazer ou editar.

- Origem: protótipo `Saude.dc.html` ("Meus treinos": letra, nome, "4 exercícios · 50 min · feito há 3 dias"). Regras: `RN-SAU-TREINO-001`, `-002`. Fluxo: `FL-SAU-TREINO-01`.

```gherkin
Cenário: Lista
  Dado que "Bruno" tem os treinos "A — Peito e tríceps" e "B — Pernas e glúteos"
  Quando abre Saúde > Treinos
  Então vê os dois, cada um com número de exercícios, duração estimada (se informada) e há quanto tempo foi feito

Cenário: Sem treinos
  Dado que o membro não tem treinos
  Então vê "Nenhum treino ainda" e a ação "Novo treino"

Cenário: Outro adulto
  Dado que o usuário é "Ana" e o treino é do "Bruno", ambos adultos da família
  Então Ana vê os treinos do Bruno (decidido em 2026-12-07, PQ-028 e PQ-144)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Lista | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Sem treinos | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Outro adulto | agente, sau | and, ios, web | and, ios, web | and, ios, web |

### RF-SAU-TREINO-002 — Ver treino

**Como** membro adulto, **quero** abrir um treino e ver os exercícios, **para** executá-lo.

- Origem: protótipo `Saude.dc.html` (exercícios: "Supino reto 4 × 10 · 60 kg"). Regras: `RN-SAU-TREINO-003`.

```gherkin
Cenário: Detalhe
  Quando o usuário abre "Treino A — Peito e tríceps"
  Então vê os exercícios na ordem, cada um com séries × repetições (ou duração) e carga, quando houver
  E vê as ações "Iniciar treino" e "Editar"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Detalhe | agente, sau | and, ios, web | and, ios, web | and, ios, web |

### RF-SAU-TREINO-003 — Criar treino

**Como** membro adulto, **quero** cadastrar um treino com seus exercícios, **para** seguir meu plano de exercícios.

- Origem: pedido (iteração 1: "cadastro de treinos"), protótipo `Saude.dc.html` ("Novo treino"). Regras: `RN-SAU-TREINO-001`, `-003`, `-004`. Fluxo: `FL-SAU-TREINO-02`.

```gherkin
Cenário: Treino válido
  Quando o usuário cria "Treino A — Peito e tríceps" com "Supino reto, 4 séries, 10 repetições, 60 kg"
  Então o treino é criado para o membro

Cenário: Exercício por duração
  Quando o usuário adiciona "Prancha, 3 séries, 45 segundos"
  Então o exercício é aceito sem repetições

Cenário: Treino sem exercícios
  Quando tenta salvar sem exercício
  Então o app recusa e pede ao menos um exercício

Cenário: Dependente com conta vinculada
  Dado que o usuário é dependente com conta vinculada
  Então "Novo treino" é oferecido só para o próprio perfil (revisto em 2026-12-08, revisão r01)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Treino válido | — | and, ios, web | — | and, ios, web |
| C02 Exercício por duração | — | and, ios, web | — | and, ios, web |
| C03 Treino sem exercícios | agente, sau | and, ios, web | — | and, ios, web |
| C04 Dependente com conta vinculada | sau | and, ios, web | — | and, ios, web |

### RF-SAU-TREINO-004 — Editar treino

**Como** dono do treino, **quero** alterar nome, exercícios, séries e cargas, **para** evoluir o plano.

- Origem: derivado (protótipo: "Editar"). Regras: `RN-SAU-TREINO-003`, `-004`.

```gherkin
Cenário: Atualizar carga
  Dado o exercício "Supino reto, 60 kg"
  Quando o dono altera a carga para 62,5 kg e salva
  Então o treino mostra 62,5 kg
  E as sessões já registradas não mudam (RN-SAU-TREINO-006)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Atualizar carga | agente, sau | and, ios, web | and, ios, web | and, ios, web |

### RF-SAU-TREINO-005 — Excluir treino

**Como** dono do treino, **quero** excluí-lo, **para** tirar o que não uso mais.

- Origem: derivado. Regras: `RN-SAU-TREINO-007`.

```gherkin
Cenário: Exclusão
  Dado que o treino está no plano semanal e tem sessões registradas
  Quando o dono confirma a exclusão
  Então o treino sai da lista e do plano semanal
  E o histórico de sessões é mantido com o nome do treino de quando foi feito
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Exclusão | agente, sau | and, ios, web | and, ios, web | and, ios, web |

### RF-SAU-TREINO-006 — Plano semanal de treinos

**Como** membro adulto, **quero** definir qual treino faço em cada dia da semana (e quais dias são folga), **para** ver o que vem a seguir.

- Origem: protótipo `Saude.dc.html` (faixa Seg A, Qua B, Sex C; "Próximo treino · amanhã 18:00"); (decidido em 2026-12-09, SAU-P-03). Regras: `RN-SAU-TREINO-005`.

```gherkin
Cenário: Montar o plano
  Quando o usuário atribui o treino A à segunda, B à quarta e C à sexta
  Então a faixa da semana mostra A, –, B, –, C, –, –

Cenário: Próximo treino
  Dado que hoje é terça e o plano tem B na quarta às 18:00
  Então a tela mostra "Próximo treino · amanhã 18:00" com o treino B

Cenário: Folga
  Dado que o plano semanal não tem treino no domingo
  Então o domingo aparece como "Folga"

Cenário: Sem lembrete
  Então nenhuma notificação é enviada nesta fase; lembretes vêm com o módulo de calendário (SAU-P-03)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Montar o plano | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Próximo treino | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Folga | — | and, ios, web | and, ios, web | and, ios, web |
| C04 Sem lembrete | — | and, ios, web | — | — |

### RF-SAU-TREINO-007 — Registrar sessão de treino realizada

**Como** membro, **quero** registrar que fiz um treino, **para** acompanhar minha regularidade.

- Origem: protótipo `Saude.dc.html` ("Iniciar treino", "feito há 3 dias"); (decidido em 2026-12-09, SAU-P-04). Regras: `RN-SAU-TREINO-006`. Fluxo: `FL-SAU-TREINO-03`.

```gherkin
Cenário: Registrar sessão
  Quando o usuário toca em "Iniciar treino" e depois "Concluir treino"
  Então fica registrada uma sessão com o treino, a data e a duração em minutos
  E a lista mostra "feito hoje"

Cenário: Sessão com ajustes
  Quando o usuário informa que usou 65 kg no supino
  Então a sessão guarda a carga realizada, sem alterar o treino

Cenário: Dependente com conta vinculada
  Dado que o usuário é dependente com conta vinculada
  Então ele pode registrar sessões dos próprios treinos (decidido em 2026-12-07, PQ-026)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Registrar sessão | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Sessão com ajustes | — | and, ios, web | — | and, ios, web |
| C03 Dependente com conta vinculada | sau | and, ios, web | — | and, ios, web |

### RF-SAU-TREINO-008 — Gerenciar os treinos de um dependente

**Como** responsável, **quero** criar, editar e excluir treinos do dependente, **para** gerenciá-lo com total autonomia.

- Origem: pedido (iteração 3). Regras: `RN-SAU-TREINO-002`; `RN-IDF-MEMBRO-005`.

```gherkin
Cenário: Responsável
  Dado que "Ana" é responsável pelo "Theo"
  Quando abre o perfil do Theo > Treinos e cria um treino
  Então o treino é criado para o Theo, sem aprovação dele

Cenário: Membro adulto também é responsável (revisto em 2026-12-13, DIV-015)
  Dado que o usuário é membro adulto sem papel de administrador
  Quando abre o perfil do Theo > Treinos e cria um treino
  Então o treino é criado para o Theo, porque todo adulto ativo é responsável pelos dependentes (RN-IDF-MEMBRO-004)

Cenário: Quem não é responsável
  Dado que o usuário é outro dependente, com conta vinculada
  Então ele não acessa os treinos do Theo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Responsável | agente, sau | and, ios, web | — | and, ios, web |
| C02 Membro adulto também é responsável (revisto em 2026-12-13, DIV-015) | sau | and, ios, web | — | and, ios, web |
| C03 Quem não é responsável | sau | and, ios, web | — | and, ios, web |

### RF-SAU-TREINO-009 — Adulto vê e edita os treinos de outro adulto (sem delegação)

**Como** adulto, **quero** montar e editar os treinos de outro adulto da família, **para** ajudar no planejamento sem pedir permissão.

- Origem: (decidido em 2026-12-07, PQ-028 e PQ-144). Regras: `RN-SAU-TREINO-002`, `RN-SAU-TREINO-008`.

```gherkin
Cenário: Adulto edita o treino de outro adulto
  Dado que "Marina" e "Guilherme" são adultos da mesma família
  Quando Guilherme cria um treino para Marina
  Então o treino aparece na lista de Marina com o registro de quem o criou
  E nenhuma concessão prévia é necessária
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Adulto edita o treino de outro adulto | agente, sau | — | — | — |

## Expansão de 2026-12-09 (plano com dias, alvo por série, superset, troca, cópia)

Pedido do responsável: expandir a área de treinos usando funcionalidades de um app de musculação de mercado como referência. Telas em rascunho: [`TreinosPlano`](../../../../../05-design/telas/3-aprovado/saude-e-exercicios/TreinosPlano/README.md).

### RF-SAU-TREINO-010 — Plano de treino por estrutura (ciclo com folgas)

**Como** membro adulto, **quero** organizar meus treinos num ciclo de treinos e folgas, sem dia fixo da semana (ex.: "A B C folga A B C folga"), **para** seguir minha divisão nos dias em que eu puder treinar.

- Origem: pedido (2026-12-09; referência: plano com "Day 1 … Day 5", "Est. 1h7m, 8 exercícios", "há 5 dias"); (decidido em 2026-12-09, SAU-P-03, SAU-P-15). Regras: `RN-SAU-TREINO-005`, `-010`. Fluxo: `FL-SAU-TREINO-05`.

```gherkin
Cenário: Plano por estrutura com folgas
  Dado que "Guilherme" cria o plano "ABC com folga" no modelo por estrutura
  E monta o ciclo "Treino A, Treino B, Treino C, Folga, Treino A, Treino B, Treino C, Folga"
  Então a visão geral mostra "Ciclo de 8 dias · 6 treinos, 2 folgas"
  E cada posição de treino mostra a duração estimada, o número de exercícios e há quanto tempo foi feito

Cenário: Exemplos de estrutura
  Esquema do Cenário: ciclo de <tamanho> dias
    Quando o usuário monta o ciclo <estrutura>
    Então o ciclo tem <tamanho> posições
    Exemplos:
      | estrutura                        | tamanho |
      | A B C folga A B C folga          | 8       |
      | A B C D folga A B C D folga      | 10      |
      | A B C D E                        | 5       |

Cenário: Próximo treino pula a folga
  Dado que a última posição feita do ciclo foi o Treino C (posição 3)
  Então o plano mostra a posição 4 como "Folga sugerida" e destaca o Treino A (posição 5) como "Próximo"
  E "Iniciar treino" abre o Treino A

Cenário: Dias livres
  Dado que a última sessão do plano foi há 3 dias
  Então o próximo treino continua sendo o seguinte do ciclo, sem pular posições pelo tempo passado

Cenário: Volta ao início
  Dado que a última posição feita foi a última de treino do ciclo
  Então o próximo é o primeiro treino do ciclo

Cenário: Reordenar o ciclo
  Quando o usuário arrasta a Folga da posição 4 para a posição 2
  Então as posições são renumeradas na nova ordem e o histórico das sessões não muda

Cenário: Trocar o modelo do plano
  Dado um plano por estrutura
  Quando o usuário muda para o modelo semanal
  Então o app pede a atribuição de cada treino a um dia da semana (RF-SAU-TREINO-006) e mantém os treinos
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Plano por estrutura com folgas | — | and, ios, web | and, ios, web | — |
| C02 Exemplos de estrutura | — | and, ios, web | — | and, ios, web |
| C03 ciclo de <tamanho> dias | agente, sau | and, ios, web | — | and, ios, web |
| C04 Próximo treino pula a folga | sau | and, ios, web | and, ios, web | and, ios, web |
| C05 Dias livres | sau | and, ios, web | — | — |
| C06 Volta ao início | sau | and, ios, web | — | and, ios, web |
| C07 Reordenar o ciclo | sau | and, ios, web | — | and, ios, web |
| C08 Trocar o modelo do plano | — | and, ios, web | — | and, ios, web |

### RF-SAU-TREINO-011 — Alvo por série

**Como** membro adulto, **quero** definir repetições e carga diferentes para cada série de um exercício, **para** seguir pirâmides e séries de aquecimento.

- Origem: pedido (2026-12-09; referência: "4 × 6, 5, 5, 5 repetições"). Regras: `RN-SAU-TREINO-003`, `-011`.

```gherkin
Cenário: Séries diferentes
  Quando o usuário define "Remada curvada" com as séries 13, 9, 11 e 11 repetições a 40 kg
  Então o treino mostra "4 × 13, 9, 11, 11"

Cenário: Séries iguais
  Quando todas as séries têm o mesmo alvo
  Então o treino mostra a forma curta "3 × 12 · 14 kg"

Cenário: Ajuste em lote
  Quando o usuário altera a carga da primeira série e escolhe "Aplicar às séries seguintes"
  Então as séries seguintes recebem a mesma carga
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Séries diferentes | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Séries iguais | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Ajuste em lote | — | and, ios, web | — | and, ios, web |

### RF-SAU-TREINO-012 — Reordenar exercícios do treino

**Como** dono do treino, **quero** arrastar os exercícios para mudar a ordem, **para** ajustar o treino ao aparelho que está livre.

- Origem: pedido (2026-12-09). Regras: `RN-SAU-TREINO-001`, `-013`.

```gherkin
Cenário: Arrastar
  Quando o usuário arrasta "Barra fixa" para cima de "Abdominal tesoura"
  Então a ordem do treino muda e a duração estimada não muda

Cenário: Reordenar sem arrastar (acessibilidade)
  Quando o usuário usa "Mover para cima" ou "Mover para baixo" no menu do exercício
  Então a ordem muda do mesmo jeito

Cenário: Superset se move junto
  Dado que "Rosca direta" e "Tríceps corda" formam um superset
  Quando o usuário move o superset
  Então os dois exercícios se movem juntos
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Arrastar | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Reordenar sem arrastar (acessibilidade) | sau | and, ios, web | and, ios, web | and, ios, web |
| C03 Superset se move junto | — | and, ios, web | — | and, ios, web |

### RF-SAU-TREINO-013 — Agrupar exercícios em superset

**Como** membro adulto, **quero** agrupar dois ou mais exercícios em superset, **para** fazê-los em sequência e descansar só no fim.

- Origem: pedido (2026-12-09; referência: ação "Superset" no item). Regras: `RN-SAU-TREINO-013`.

```gherkin
Cenário: Criar superset
  Quando o usuário escolhe "Superset" em "Rosca direta" e seleciona "Tríceps corda"
  Então os dois aparecem ligados na lista com o rótulo "Superset"

Cenário: Desfazer superset
  Quando o usuário escolhe "Desfazer superset"
  Então os exercícios voltam a ser independentes, na mesma ordem

Cenário: Descanso do superset
  Dado um superset de dois exercícios
  E o descanso de "Rosca direta" é 1:00 e o de "Tríceps corda" é 1:30
  Então na execução o descanso só começa depois da série do último exercício do grupo
  E dura 2:30, a soma dos descansos do grupo (RN-SAU-TREINO-013, RN-SAU-EXECUCAO-005)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Criar superset | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Desfazer superset | agente, sau | and, ios, web | — | and, ios, web |
| C03 Descanso do superset | sau | and, ios, web | — | and, ios, web |

### RF-SAU-TREINO-014 — Trocar um exercício do treino por outro equivalente

**Como** membro adulto, **quero** trocar um exercício por outro que trabalhe os mesmos músculos, **para** adaptar o treino ao equipamento que tenho.

- Origem: pedido (2026-12-09; referência: ação "Swap"). Regras: `RN-SAU-TREINO-014`, `RN-SAU-EXERCICIO-001`.

```gherkin
Cenário: Sugestões de troca
  Quando o usuário escolhe "Trocar" em "Remada curvada com barra"
  Então o app lista os exercícios da biblioteca na ordem da RN-SAU-TREINO-014, sem os que o treino já tem
  E os que trabalham só os mesmos músculos primários vêm antes dos que trabalham outros além deles
  E permite buscar qualquer outro

Cenário: Troca mantém as séries
  Quando o usuário troca por "Remada unilateral com halter"
  Então o novo exercício herda o número de séries e as repetições alvo
  E a carga alvo fica em branco, porque o equipamento mudou
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Sugestões de troca | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Troca mantém as séries | sau | and, ios, web | — | and, ios, web |

### RF-SAU-TREINO-015 — Descanso por exercício e duração estimada do treino

**Como** membro adulto, **quero** definir o descanso entre séries de cada exercício e ver quanto tempo o treino deve durar, **para** caber o treino na minha agenda.

- Origem: pedido (2026-12-09; referência: "Est. 58m", "Rest timer 01:30"). Regras: `RN-SAU-TREINO-015`.

```gherkin
Cenário: Descanso padrão
  Quando o usuário adiciona um exercício
  Então o descanso começa em 90 segundos e pode ser alterado

Cenário: Duração estimada
  Dado um treino de 7 exercícios
  Então a lista mostra a duração estimada calculada pelas séries, repetições e descansos (RN-SAU-TREINO-015)
  E, se o usuário informou a duração manualmente, vale a informada
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Descanso padrão | — | and, ios, web | — | and, ios, web |
| C02 Duração estimada | agente, sau | and, ios, web | and, ios, web | and, ios, web |

### RF-SAU-TREINO-016 — Copiar treino ou plano para outro membro da família

**Como** adulto, **quero** copiar um treino ou o plano inteiro para outro membro da família, **para** que meu cônjuge ou meu filho comece a partir dele.

- Origem: derivado do contexto familiar (2026-12-09). Regras: `RN-SAU-TREINO-002`, `-016`.

```gherkin
Cenário: Copiar para outro adulto
  Dado que "Guilherme" e "Marina" são adultos da família
  Quando Guilherme escolhe "Copiar para…" no plano "Força em 5 dias" e escolhe Marina
  Então Marina recebe uma cópia do plano e dos treinos, sem o histórico de sessões
  E a cópia registra que veio de Guilherme

Cenário: Copiar para um dependente
  Dado que "Ana" é responsável pelo "Theo"
  Quando copia o treino "Corpo todo" para o Theo
  Então o treino aparece no perfil do Theo com as cargas em branco, para o responsável ajustar

Cenário: Cópia independente
  Quando Guilherme altera o plano original depois da cópia
  Então a cópia da Marina não muda

Cenário: Sem permissão
  Dado que o usuário é dependente com conta vinculada
  Então "Copiar para…" só oferece o próprio perfil (RN-SAU-TREINO-002)

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Copiar para outro adulto | agente, sau | and, ios, web | — | and, ios, web |
| C02 Copiar para um dependente | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Cópia independente | — | and, ios, web | — | and, ios, web |
| C04 Sem permissão | sau | and, ios, web | — | and, ios, web |

