---
id: HU-SAU-TREINO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos]
afeta: [app-android, app-ios, web-app, servico-saude]
atualizado: 2026-12-24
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

Cenário: Abrir sem conexão e sem nada guardado
  Dado que o aparelho está sem conexão e não tem nenhum treino guardado
  Quando o usuário abre Saúde > Treinos
  Então vê "Sem conexão. Tente quando estiver online"
  E, quando a conexão volta, os treinos aparecem sozinhos (RF-APP-DADOS-003) (decidido em 2027-01-02, SAU-P-63)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Lista | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Sem treinos | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Outro adulto | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C04 Abrir sem conexão e sem nada guardado | — | and, ios, web | and, ios, web | and |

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

- Origem: pedido (iteração 1: "cadastro de treinos"), protótipo `Saude.dc.html` ("Novo treino"); pedido de 2026-12-15 (primeira rodada de feedbacks, TRE-06 e TRE-07). Regras: `RN-SAU-TREINO-001`, `-003`, `-004`, `-017`, `-019`. Fluxo: `FL-SAU-TREINO-02`.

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

Cenário: Nome antes dos exercícios (pedido de 2026-12-15, TRE-07)
  Quando o usuário toca em "Novo treino" ou em "Adicionar treino" no plano
  Então a folha "Novo treino" pede primeiro o nome, com "Treino D" já preenchido e selecionado
  E "Escolher exercícios" abre a biblioteca com o nome no topo
  E o treino só é criado quando o primeiro exercício é adicionado (RN-SAU-TREINO-004)

Cenário: Entra no plano por padrão (decidido em 2026-12-15, TRE-06)
  Dado que "Guilherme" tem o plano de treino por estrutura "Empurrar, puxar e pernas" com 8 dias
  Quando cria o treino "Braços" sem marcar "Treino livre"
  Então "Braços" entra no fim do ciclo como Dia 9 (RN-SAU-TREINO-017)

Cenário: Dia da semana no plano semanal
  Dado que "Marina" tem o plano de treino semanal "Semana ABC" com treinos na segunda, quarta e sexta
  Quando abre "Novo treino"
  Então a folha pede o dia da semana, com o primeiro dia de folga, terça, já escolhido
  E o treino criado ocupa esse dia

Cenário: Treino livre
  Quando o usuário marca "Treino livre" na folha "Novo treino"
  Então o treino fica fora do plano e aparece em "Treinos livres", na tela Planos de treino

Cenário: Sem plano de treino ativo
  Dado que o membro não tem plano de treino ativo
  Quando cria um treino
  Então a folha diz "Você ainda não tem um plano de treino. Ele fica em Treinos livres." e o treino é criado como livre
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Treino válido | — | and, ios, web | — | and, ios, web |
| C02 Exercício por duração | — | and, ios, web | — | and, ios, web |
| C03 Treino sem exercícios | agente, sau | and, ios, web | — | and, ios, web |
| C04 Dependente com conta vinculada | sau | and, ios, web | — | and, ios, web |
| C05 Nome antes dos exercícios (pedido de 2026-12-15, TRE-07) | — | and, ios, web | and, ios, web | and, ios, web |
| C06 Entra no plano por padrão (decidido em 2026-12-15, TRE-06) | sau | and, ios, web | — | and, ios, web |
| C07 Dia da semana no plano semanal | sau | and, ios, web | and, ios, web | — |
| C08 Treino livre | sau | and, ios, web | — | and, ios, web |
| C09 Sem plano de treino ativo | sau | and, ios, web | and, ios, web | — |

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

- Origem: protótipo `Saude.dc.html` ("Iniciar treino", "feito há 3 dias"); (decidido em 2026-12-09, SAU-P-04); pedido de 2026-12-15 (primeira rodada de feedbacks, TRE-02: registro rápido no detalhe do treino). Regras: `RN-SAU-TREINO-006`, `-010`. Fluxo: `FL-SAU-TREINO-03`.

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

Cenário: Registro rápido sem a execução (pedido de 2026-12-15, TRE-02)
  Dado que o usuário está no detalhe do "Dia 2 · Puxar 1"
  Quando toca em "Registrar como feito" nas ações do treino
  Então a folha "Registrar treino feito" mostra a data e a hora de agora e a duração estimada, "58 min", para ajustar
  E "Registrar" grava a sessão sem séries (RN-SAU-TREINO-006)
  E o dia mostra "feito hoje" e o próximo do plano passa a ser o Dia 3

Cenário: Registro rápido de um dia anterior
  Quando o usuário muda a data para ontem às 18:00 e registra
  Então o dia mostra "feito ontem"
  E a data não aceita o futuro nem mais de 30 dias atrás

Cenário: Treino em andamento
  Dado que há uma sessão guiada aberta do mesmo treino
  Então "Registrar como feito" não aparece e o detalhe oferece "Continuar treino" (RN-SAU-EXECUCAO-001)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Registrar sessão | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Sessão com ajustes | — | and, ios, web | — | and, ios, web |
| C03 Dependente com conta vinculada | sau | and, ios, web | — | and, ios, web |
| C04 Registro rápido sem a execução (pedido de 2026-12-15, TRE-02) | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C05 Registro rápido de um dia anterior | sau | and, ios, web | — | and, ios, web |
| C06 Treino em andamento | — | and, ios, web | — | — |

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

- Origem: pedido (2026-12-09; referência: plano com "Day 1 … Day 5", "Est. 1h7m, 8 exercícios", "há 5 dias"); (decidido em 2026-12-09, SAU-P-03, SAU-P-15). Regras: `RN-SAU-TREINO-005`, `-010`. Fluxo: `FL-SAU-TREINO-05`. Pedido de 2026-12-15 (TRE-08, TRE-09): "Por estrutura" é o modelo padrão e o termo "rotation" sai do app e dos documentos.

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

Cenário: Criar plano de treino (pedido de 2026-12-15, TRE-08 e TRE-09)
  Quando o usuário toca em "Criar plano de treino"
  Então a folha vem com "Por estrutura" já escolhido
  E cada modelo tem uma linha que o explica: "Treinos e folgas numa sequência que você segue no seu ritmo, sem dia fixo." e "Cada treino num dia fixo da semana, com horário se quiser."
  E o texto muda junto com o modelo escolhido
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
| C09 Criar plano de treino (pedido de 2026-12-15, TRE-08 e TRE-09) | — | and, ios, web | and, ios, web | and, ios, web |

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

Cenário: Buscar na troca um exercício que o treino já tem
  Dado que o treino já tem "Remada unilateral com halter"
  Quando o usuário digita "remada unilateral" em "Trocar exercício"
  Então vê "Remada unilateral com halter" na lista, com "Já está no treino", sem poder escolher (decidido em 2027-01-02, SAU-P-62)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Sugestões de troca | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Troca mantém as séries | sau | and, ios, web | — | and, ios, web |
| C03 Buscar na troca um exercício que o treino já tem | — | and, ios, web | and, ios, web | — |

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


## Expansão de 2026-12-19 (primeira rodada de feedbacks: planos de treino da família)

Pedido do responsável na primeira rodada de feedbacks (`08-governanca/backlog/revisoes/2026-12-16-primeira-rodada-de-feedbacks`, itens TRE-05, TRE-10, TRE-11 e TRE-13; decisões de 2026-12-15 no consolidado). Tela: [`TreinosPlano`](../../../../../05-design/telas/3-aprovado/saude-e-exercicios/TreinosPlano/README.md), estados `planos`, `escolherPlano`, `arquivarPlano`, `excluirPlano`, `tirarDoPlano`, `novoTreino` e `registrarFeito`.

### RF-SAU-TREINO-017 — Tirar um treino do plano de treino

**Como** membro adulto, **quero** tirar um treino do meu plano de treino sem apagá-lo, **para** mudar a divisão sem perder o treino montado.

- Origem: pedido de 2026-12-15 (primeira rodada de feedbacks, TRE-10). Regras: `RN-SAU-TREINO-010`, `-018`.

```gherkin
Cenário: Tirar do plano por estrutura
  Dado que o plano de treino de "Guilherme" é "Empurrar 1, Puxar 1, Pernas 1, Folga, Empurrar 2, Puxar 2, Pernas 2, Folga"
  Quando ele escolhe "Tirar do plano" nas ações do Dia 3 e confirma "Tirar Pernas 1 do plano?"
  Então o ciclo fica com 7 dias e os dias seguintes são renumerados
  E "Pernas 1" continua em "Treinos livres", com o histórico de sessões

Cenário: Tirar do plano semanal
  Dado que "Marina" tem "B — Pernas e glúteos" na quarta
  Quando ela tira esse treino do plano
  Então a quarta passa a ser folga e o treino fica em "Treinos livres"

Cenário: Último treino do ciclo
  Dado que o ciclo tem um só treino
  Quando o usuário tenta tirá-lo do plano
  Então o app explica que o plano precisa de ao menos um treino e oferece "Arquivar plano de treino"

Cenário: O próximo continua certo
  Dado que o último dia feito foi o Dia 2 e o usuário tira o Dia 1 do plano
  Então o próximo treino continua sendo o que vinha depois do Puxar 1
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Tirar do plano por estrutura | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Tirar do plano semanal | sau | and, ios, web | — | — |
| C03 Último treino do ciclo | sau | and, ios, web | — | — |
| C04 O próximo continua certo | sau | and, ios, web | — | — |

### RF-SAU-TREINO-018 — Planos de treino da família: arquivar, escolher e excluir

**Como** membro adulto, **quero** guardar os planos de treino que não uso mais e escolher um deles, ou um de alguém da família, como meu plano ativo, **para** variar a divisão sem montar tudo de novo.

- Origem: pedido de 2026-12-15 (primeira rodada de feedbacks, TRE-05 e TRE-11). Regras: `RN-SAU-TREINO-002`, `-010`, `-016`.

```gherkin
Cenário: Tela de planos de treino
  Quando "Guilherme" toca em "Planos de treino" no cartão do plano
  Então vê o plano ativo dele, os planos guardados da família, cada um com o dono e o resumo ("Ciclo de 8 dias · 6 treinos, 2 folgas"), e os treinos livres dele

Cenário: Arquivar o plano ativo
  Quando ele escolhe "Arquivar plano de treino" e confirma
  Então o plano vai para os planos guardados da família e os treinos dele continuam como treinos livres
  E Treinos mostra "Sem plano de treino" com "Criar plano de treino" e "Escolher plano de treino"

Cenário: Escolher um plano guardado próprio
  Dado que "Força em 5 dias" é um plano guardado do Guilherme
  Quando ele escolhe esse plano
  Então ele volta a ser o plano ativo, com os mesmos treinos e o histórico
  E o plano que estava ativo vai para os guardados

Cenário: Escolher o plano guardado de outra pessoa
  Dado que "Semana ABC" é um plano guardado da Marina
  Quando o Guilherme escolhe esse plano
  Então ele recebe uma cópia independente, que vira o plano ativo dele (RN-SAU-TREINO-016)
  E o plano da Marina não muda

Cenário: Excluir um plano guardado
  Quando o dono escolhe "Excluir plano de treino" num plano guardado e confirma
  Então o plano some da lista e os treinos dele continuam como treinos livres, com as sessões

Cenário: Dependente
  Dado que o responsável vê os planos do Theo
  Então os planos guardados do Theo aparecem só para os responsáveis e para o Theo com conta (RN-SAU-TREINO-002)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Tela de planos de treino | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Arquivar o plano ativo | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C03 Escolher um plano guardado próprio | sau | and, ios, web | — | and, ios, web |
| C04 Escolher o plano guardado de outra pessoa | sau | and, ios, web | — | and, ios, web |
| C05 Excluir um plano guardado | agente, sau | and, ios, web | and, ios, web | — |
| C06 Dependente | sau | and, ios, web | — | — |

### RF-SAU-TREINO-019 — Padrões de série do membro

**Como** membro adulto, **quero** definir quantas séries, repetições e quanto descanso um exercício novo recebe, **para** não ajustar cada exercício que adiciono.

- Origem: pedido de 2026-12-15 (primeira rodada de feedbacks, TRE-13; decidido: a preferência é por membro). Regras: `RN-SAU-TREINO-015`, `-019`. Telas (módulo 01): Preferências, item "Padrões de treino", para os próprios; perfil do dependente, item "Padrões de treino", para os dele (decidido em 2026-12-23, SAU-P-31).

```gherkin
Cenário: Mudar os padrões
  Dado que "Guilherme" abriu "Seu perfil > Preferências > Padrões de treino"
  Quando ele salva 4 séries, 10 repetições e 2:00 de descanso
  Então o próximo exercício que ele adiciona a um treino entra com "4 × 10" e descanso de 2:00
  E os exercícios que já estão nos treinos não mudam

Cenário: Exercício por tempo
  Dado que os padrões do Guilherme são 4 séries e 45 s nos exercícios por tempo
  Quando ele adiciona "Prancha"
  Então ela entra com "4 × 45 s"

Cenário: Sem preferência
  Dado que o membro nunca mudou os padrões
  Então um exercício novo entra com 3 × 12, ou 3 × 60 s por tempo, e descanso de 1:30 (RN-SAU-TREINO-015)

Cenário: Padrões de quem monta para outro
  Dado que o Guilherme monta um treino para a Marina
  Então os exercícios novos usam os padrões da Marina

Cenário: Responsável define os do dependente
  Dado que o Guilherme é responsável pelo Theo, que não tem conta
  Quando ele abre o perfil do Theo, toca em "Padrões de treino" e salva 2 séries
  Então os exercícios novos dos treinos do Theo entram com 2 séries
  E os padrões do Guilherme não mudam

Cenário: Valor fora do limite
  Dado que o Guilherme abriu "Padrões de treino"
  Quando ele digita 25 séries e toca em "Salvar"
  Então o campo mostra "Use de 1 a 20 séries."
  E nenhum padrão muda

Cenário: Outro adulto não muda os padrões
  Dado que a Marina é adulta
  Quando o Guilherme abre o perfil dela
  Então não há "Padrões de treino"
  E o serviço recusa a mudança dos padrões da Marina pedida por ele

Cenário: Exercício com cronômetro (proposta, 2026-12-24)
  Dado que os padrões do Guilherme são 4 séries e 45 s nos exercícios por tempo
  Quando ele adiciona "Corrida"
  Então ela entra com "1 × 20:00"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Mudar os padrões | sau, and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C02 Exercício por tempo | and, ios, web | and, ios, web | — | and, ios, web |
| C03 Sem preferência | sau | and, ios, web | — | and, ios, web |
| C04 Padrões de quem monta para outro | — | and, ios, web | — | and, ios, web |
| C05 Responsável define os do dependente | sau | and, ios, web | and, ios, web | and, ios, web |
| C06 Valor fora do limite | sau | and, ios, web | and, ios, web | and, ios, web |
| C07 Outro adulto não muda os padrões | sau | and, ios, web | — | and, ios, web |
| C08 Exercício com cronômetro (proposta, 2026-12-24) | and, ios, web | and, ios, web | — | and, ios, web |
