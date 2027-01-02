---
id: HU-SAU-EXECUCAO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino]
afeta: [app-android, app-ios, web-app, servico-saude]
atualizado: 2026-12-27
---

# historias-de-usuario — execucao-de-treino

Dado de saúde: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. Telas em rascunho: [`ExecucaoTreino`](../../../../../05-design/telas/3-aprovado/saude-e-exercicios/ExecucaoTreino/README.md) e [`ResumoTreino`](../../../../../05-design/telas/3-aprovado/saude-e-exercicios/ResumoTreino/README.md).

### RF-SAU-EXECUCAO-001 — Iniciar sessão guiada

**Como** membro, **quero** iniciar o treino do dia e ser guiado exercício por exercício, **para** não precisar lembrar de séries e cargas.

- Origem: pedido (2026-12-09). Regras: `RN-SAU-EXECUCAO-001`, `-002`. Fluxo: `FL-SAU-EXECUCAO-01`.

```gherkin
Cenário: Iniciar o próximo dia do plano
  Dado que o próximo dia do plano de Guilherme é "Puxar 1"
  Quando ele toca em "Iniciar treino"
  Então a sessão começa no primeiro exercício de "Puxar 1"
  E a barra de progresso mostra um segmento por exercício

Cenário: Iniciar outro treino
  Quando o usuário abre "Pernas 1" e toca em "Iniciar este treino"
  Então a sessão começa com "Pernas 1", mesmo que não seja o próximo do plano

Cenário: Treino livre
  Quando o usuário escolhe "Treino livre"
  Então a sessão começa vazia e o primeiro passo é "Adicionar exercício"

Cenário: Já há uma sessão em andamento
  Dado que o membro tem uma sessão em andamento
  Quando toca em "Iniciar treino"
  Então o app oferece "Continuar a sessão" ou "Descartar e começar outra"

Cenário: Abrir o treino sem iniciar
  Quando o usuário toca em "Pullover com halter" no detalhe de "Puxar 1"
  Então vê a execução parada nesse exercício, com as séries e os alvos, sem relógio e sem campos para registrar
  E o botão "Iniciar treino" começa a sessão no primeiro exercício

Cenário: Tocar num exercício com o treino em andamento
  Dado que "Puxar 1" está em andamento
  Quando o usuário toca em "Pullover com halter" no detalhe de "Puxar 1"
  Então vai para a sessão em andamento, nesse exercício
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Iniciar o próximo dia do plano | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Iniciar outro treino | — | and, ios, web | — | and, ios, web |
| C03 Treino livre | — | and, ios, web | and, ios, web | and, ios, web |
| C04 Já há uma sessão em andamento | agente, sau | and, ios, web | — | and, ios, web |
| C05 Abrir o treino sem iniciar | — | and, ios, web | and, ios, web | and, ios, web |
| C06 Tocar num exercício com o treino em andamento | — | and, ios, web | — | and, ios, web |

### RF-SAU-EXECUCAO-002 — Registrar série

**Como** membro, **quero** confirmar cada série com a carga e as repetições que fiz, **para** registrar o treino real com poucos toques.

- Origem: pedido (2026-12-09; referência "Log Set", carga "por halter"). Regras: `RN-SAU-EXECUCAO-003`, `-004`; `RN-SAU-EXERCICIO-002`.

```gherkin
Cenário: Valores sugeridos
  Dado que o alvo da série 1 do "Pullover com halter" é 12 repetições e a última sessão usou 14 kg
  Então a série 1 aparece com 14 kg por halter e 12 repetições, prontos para confirmar

Cenário: Registrar com um toque
  Quando o usuário toca em "Registrar série"
  Então a série 1 fica marcada como feita com 14 kg × 12
  E a série 2 passa a ser a atual
  E o descanso começa (RF-SAU-EXECUCAO-004)

Cenário: Ajustar antes de registrar
  Quando o usuário muda as repetições para 10 e registra
  Então a série 1 fica 14 kg × 10

Cenário: Registrar pela tecla de envio do teclado
  Dado que o usuário está digitando no campo de repetições da série 1
  Quando digita 10 e toca na tecla de envio do teclado
  Então a série 1 fica 14 kg × 10, marcada como feita, como no toque em "Registrar série"

Cenário: Registrar pelo check da linha
  Quando o usuário toca no check da série 1
  Então a série 1 é registrada com os valores mostrados, como no toque em "Registrar série"

Cenário: Peso corporal
  Dado o exercício "Barra fixa" com registro "só repetições"
  Então a série mostra só a coluna de repetições

Cenário: Corrigir série já registrada
  Quando o usuário toca numa série já feita e muda a carga
  Então a série é atualizada e o volume e os recordes da sessão são recalculados

Cenário: Registrar ao fechar o teclado
  Dado que o usuário digitou 10 no campo de repetições da série 1 e a carga está preenchida
  Quando fecha o teclado
  Então a série 1 fica 14 kg × 10, marcada como feita, e o descanso começa

Cenário: Fechar o teclado com campo vazio
  Dado que o campo de carga da série 1 está vazio
  Quando o usuário fecha o teclado
  Então nada é registrado

Cenário: Carga da série anterior
  Dado um exercício sem alvo de carga e sem sessão anterior
  Quando o usuário registra a série 1 com 20 kg
  Então a série 2 aparece com 20 kg

Cenário: Carga com duas casas decimais
  Quando o usuário registra 23,75 kg
  Então a série, o resumo e o histórico mostram 23,75 kg
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Valores sugeridos | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Registrar com um toque | agente, sau | and, ios, web | — | and, ios, web |
| C03 Ajustar antes de registrar | sau | and, ios, web | — | and, ios, web |
| C04 Registrar pela tecla de envio do teclado | sau | and, ios, web | — | and, ios, web |
| C05 Registrar pelo check da linha | sau | and, ios, web | — | and, ios, web |
| C06 Peso corporal | sau | and, ios, web | and, ios, web | and, ios, web |
| C07 Corrigir série já registrada | sau | and, ios, web | — | and, ios, web |
| C08 Registrar ao fechar o teclado | — | and, ios, web | — | and, ios |
| C09 Fechar o teclado com campo vazio | — | and, ios, web | — | — |
| C10 Carga da série anterior | and, ios, web | and, ios, web | — | and, ios, web |
| C11 Carga com duas casas decimais | sau | and, ios, web | — | and, ios, web |

### RF-SAU-EXECUCAO-003 — Ajustar séries durante a sessão

**Como** membro, **quero** acrescentar ou tirar séries na hora, **para** acompanhar como me sinto no dia.

- Origem: pedido (2026-12-09). Regras: `RN-SAU-EXECUCAO-004`, `-006`.

```gherkin
Cenário: Acrescentar série
  Quando o usuário toca em "Adicionar série"
  Então surge uma série nova com os valores da última série
  E o foco vai para o campo de carga só se ela for a série atual

Cenário: Remover série
  Quando o usuário toca em "Remover série", ao lado de "Adicionar série"
  Então a última série ainda não feita some da sessão, sem confirmação, com "Desfazer" no Snackbar

Cenário: O treino não muda sozinho
  Então acrescentar ou remover séries vale só para esta sessão, até o usuário escolher atualizar o treino ao salvar (RF-SAU-EXECUCAO-008)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Acrescentar série | — | and, ios, web | — | and, ios, web |
| C02 Remover série | — | and, ios, web | — | and, ios, web |
| C03 O treino não muda sozinho | agente, sau | and, ios, web | — | and, ios, web |

### RF-SAU-EXECUCAO-004 — Timer de descanso

**Como** membro, **quero** que o descanso comece sozinho depois de cada série e me avise quando acabar, **para** manter o ritmo do treino.

- Origem: pedido (2026-12-09; referência descanso com "−15s", "+15s" e "Pular descanso"); (decidido em 2026-12-09, SAU-P-20). Regras: `RN-SAU-EXECUCAO-005`, `-013`, `-019`; `RN-SAU-TREINO-013`, `-015`.

```gherkin
Cenário: Descanso automático
  Dado que o descanso do exercício é 60 segundos
  Quando o usuário registra uma série
  Então o painel de descanso aparece com 01:00 contando para baixo

Cenário: Ajustar e pular
  Quando o usuário toca em "+15 s"
  Então o tempo restante aumenta 15 segundos
  Quando toca em "Pular descanso"
  Então o painel some e a próxima série fica pronta

Cenário: Fim do descanso com o app em segundo plano
  Dado que o usuário permitiu notificações
  E o app está em segundo plano
  Quando o descanso termina
  Então o aparelho mostra o aviso "Descanso acabou: série 3 de Pullover com halter"

Cenário: Treino visível fora do app (apps mobile)
  Dado uma sessão guiada em andamento no iOS ou no Android
  Quando o usuário sai do app durante o descanso
  Então a Live Activity (iOS) ou a notificação fixa (Android) mostra o exercício, a série e a contagem do descanso
  E oferece "Pular descanso" e "+15 s" sem abrir o app

Cenário: Web sem segundo plano
  Dado uma sessão guiada no web-app
  Então o aviso do fim do descanso aparece só dentro do app, com a aba aberta

Cenário: Superset
  Dado um superset de "Rosca direta" (descanso 1:00) e "Tríceps corda" (descanso 1:30)
  Quando o usuário registra a série da rosca
  Então o descanso não começa e o app vai para o tríceps
  E depois da série do tríceps o descanso começa com 2:30, a soma dos dois

Cenário: Som nos últimos 3 segundos
  Dado que a pessoa ouve música em outro app
  Quando faltam 3 segundos para o fim do descanso
  Então o app toca três pulsos curtos de aviso com 1 segundo de intervalo
  E, quando o descanso termina, toca um sinal mais longo de descanso completo
  E a música continua tocando

Cenário: Movimento reduzido
  Dado que o sistema pede movimento reduzido
  Então o contador muda sem animação e o fim do descanso é anunciado ao leitor de tela

Cenário: Pausar o descanso
  Quando o usuário toca em "Pausar" no contador com 00:40
  Então o contador fica em 00:40, sem som nem aviso, até tocar em "Retomar"
  E o relógio do treino continua

Cenário: Guardar o novo descanso
  Dado que o descanso do exercício é 1:00
  Quando o usuário toca em "+15 s" e depois em "Usar 1:15 sempre"
  Então as próximas séries do exercício descansam 1:15
  E, ao salvar, "Atualizar o treino com essas mudanças" inclui o novo descanso

Cenário: Som com o aparelho no silencioso
  Dado que o aparelho está no modo silencioso e o som do fim do descanso está ligado
  Quando o descanso termina
  Então o som toca no volume de mídia, a música continua e o aparelho vibra

Cenário: Som desligado
  Dado que o usuário desligou "Som do fim do descanso"
  Quando o descanso termina
  Então o aparelho só vibra

Cenário: Celular deitado
  Dado o celular deitado, com o teclado fechado e a letra padrão
  Quando o descanso está correndo
  Então a série atual aparece inteira, sem rolar, acima da faixa do descanso
  E os atalhos do exercício vêm depois das séries
  E, com a letra em 200%, "Pular descanso" aparece inteiro ao rolar
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Descanso automático | agente, sau | and, ios, web | and, ios, web | and, ios, web | — |
| C02 Ajustar e pular | — | and, ios, web | — | and, ios, web | — |
| C03 Fim do descanso com o app em segundo plano | — | and, ios | — | — | segundo plano e aviso do sistema fora do E2E |
| C04 Treino visível fora do app (apps mobile) | — | and, ios | and, ios | — | Live Activity e notificação fixa fora do E2E |
| C05 Web sem segundo plano | — | web | web | web | — |
| C06 Superset | sau | and, ios, web | — | and, ios, web | — |
| C07 Som nos últimos 3 segundos | — | and, ios, web | — | — | som fora do E2E |
| C08 Movimento reduzido | — | and, ios, web | — | — | — |
| C09 Pausar o descanso | and, ios, web | and, ios, web | and, ios, web | and, ios, web | — |
| C10 Guardar o novo descanso | and, ios, web | and, ios, web | and, ios, web | and, ios, web | — |
| C11 Som com o aparelho no silencioso | — | and, ios | — | — | som fora do E2E; conferir em aparelho real |
| C12 Som desligado | — | and, ios | — | — | som fora do E2E |
| C13 Celular deitado | — | and, ios | and, ios | — | — |

### RF-SAU-EXECUCAO-005 — Navegar, trocar, adicionar e pular exercícios durante a sessão

**Como** membro, **quero** mudar a ordem, trocar um exercício quando o aparelho está ocupado ou acrescentar um que não estava no plano, **para** seguir treinando sem perder o registro.

- Origem: pedido (2026-12-09; referência barra de progresso por exercício, "Swap" e "Add exercise"). Regras: `RN-SAU-EXECUCAO-006`; `RN-SAU-TREINO-013`, `-014`.

```gherkin
Cenário: Ir para outro exercício
  Quando o usuário toca no quarto segmento da barra de progresso
  Então vai para o quarto exercício, e o que estava em andamento fica guardado

Cenário: Trocar na hora
  Quando o usuário escolhe "Trocar" em "Remada curvada com barra"
  Então escolhe um equivalente na biblioteca e a sessão segue com ele
  E o treino original não muda

Cenário: Adicionar exercício na hora
  Quando o usuário escolhe "Adicionar exercício" e escolhe "Encolhimento com halteres"
  Então o exercício entra depois do atual, com 3 séries

Cenário: Pular exercício
  Quando o usuário toca em "Pular exercício", visível na tela, sem abrir menu
  Então o segmento fica marcado como pulado e o app vai para o próximo

Cenário: Deslizar entre exercícios
  Quando o usuário desliza para a esquerda no quarto exercício
  Então vai para o quinto, e deslizar para a direita volta ao quarto
  E os botões "Exercício anterior" e "Próximo exercício" e a barra de progresso fazem o mesmo, sem gesto

Cenário: Exercício com registro e não concluído
  Dado que o usuário fez 1 de 3 séries e foi para outro exercício
  Então o segmento do exercício mostra o estado "com registro, não concluído", diferente de feito, atual, pendente e pulado

Cenário: Mudar o superset na sessão
  Quando o usuário liga "Rosca direta" e "Tríceps corda" em superset durante o treino
  Então a tela mostra o superset na hora e o descanso passa a vir depois do tríceps
  E, ao salvar, "Atualizar o treino com essas mudanças" inclui o superset

Cenário: Ver o detalhe do exercício
  Quando o usuário toca no nome do exercício
  Então vê o detalhe com músculos e passos, os relógios continuam e "voltar" cai na mesma série

Cenário: Trocar com séries já feitas
  Dado que o usuário fez 1 de 3 séries do "Abdominal supra", que é por repetições
  Quando escolhe "Trocar" e escolhe "Prancha", que é por tempo
  Então o "Abdominal supra" fica na sessão com a série feita
  E a "Prancha" entra logo depois, com as 2 séries que faltam e o alvo em segundos
  E vale o mesmo quando os dois exercícios são por repetições, ou os dois por tempo
  E, sem nenhuma série feita, a "Prancha" só toma o lugar do "Abdominal supra"

Cenário: Trocar com todas as séries feitas
  Dado que o usuário fez as 3 séries do "Abdominal supra"
  Quando troca por "Prancha"
  Então o "Abdominal supra" fica na sessão com as 3 séries feitas
  E a "Prancha" entra logo depois, com 1 série por fazer

Cenário: Voltar ao exercício trocado
  Dado que o usuário fez 1 de 3 séries do "Abdominal supra" e trocou por "Prancha"
  Quando, sem nenhuma série feita na "Prancha", troca de volta por "Abdominal supra"
  Então a sessão mostra um só "Abdominal supra", com a série feita e as 2 que faltam

Cenário: Exercício trocado que ficou na sessão
  Dado que o "Abdominal supra" ficou na sessão com a série feita, num superset, e a "Prancha" entrou no lugar dele
  Então ele não oferece "Adicionar série", "Pular exercício" nem "Trocar"
  E quem faz parte do superset é a "Prancha": o "Abdominal supra" não conta no limite de 4 exercícios nem na soma do descanso

Cenário: Buscar com o celular deitado
  Dado o celular deitado, com o teclado aberto na busca de "Trocar" ou de "Adicionar exercício"
  Quando o usuário digita "supino"
  Então a busca ocupa a tela inteira e o primeiro resultado aparece inteiro logo abaixo do campo
  E a folha, com o título e a explicação, volta quando o teclado fecha (decidido em 2027-01-01, SAU-P-56)

Cenário: Busca sem resultado durante o treino
  Dado que nenhum exercício se chama "trampolim"
  Quando o usuário digita "trampolim" na busca de "Trocar" ou de "Adicionar exercício"
  Então vê "Nenhum exercício com esse nome" logo abaixo do campo, sem opção de criar exercício
  E a sessão, as séries e os relógios continuam como estavam (decidido em 2027-01-01, SAU-P-59)

Cenário: Buscar um exercício que já está no treino
  Dado que o treino de hoje já tem "Remada unilateral com halter"
  Quando o usuário digita "remada unilateral" na busca de "Trocar" ou de "Adicionar exercício"
  Então vê "Remada unilateral com halter" na lista, com "Já está no treino"
  E tocar nele não troca nem adiciona nada (decidido em 2027-01-02, SAU-P-61)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ir para outro exercício | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Trocar na hora | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Adicionar exercício na hora | — | and, ios, web | — | and, ios, web |
| C04 Pular exercício | — | and, ios, web | — | and, ios, web |
| C05 Deslizar entre exercícios | — | and, ios, web | — | and, ios, web |
| C06 Exercício com registro e não concluído | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C07 Mudar o superset na sessão | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C08 Ver o detalhe do exercício | — | and, ios, web | — | and, ios, web |
| C09 Trocar com séries já feitas | and, ios, web | and, ios, web | — | and, ios, web |
| C10 Trocar com todas as séries feitas | and, ios, web | — | — | — |
| C11 Voltar ao exercício trocado | and, ios, web | — | — | and, ios, web |
| C12 Exercício trocado que ficou na sessão | and, ios, web | and, ios, web | — | — |
| C13 Buscar com o celular deitado | — | and, ios | and, ios | — |
| C14 Busca sem resultado durante o treino | — | and, ios, web | and, ios, web | — |
| C15 Buscar um exercício que já está no treino | — | and, ios, web | and, ios, web | — |

### RF-SAU-EXECUCAO-006 — Anotações da sessão

**Como** membro, **quero** anotar algo sobre um exercício ou o treino, **para** lembrar na próxima vez (ex.: "banco no furo 3", "ombro incomodou").

- Origem: pedido (2026-12-09; referência botão de nota). Regras: `RN-SAU-EXECUCAO-009`.

```gherkin
Cenário: Nota do exercício
  Quando o usuário escreve "banco no furo 3" na nota do "Supino inclinado"
  Então a nota fica na sessão
  E aparece na próxima sessão desse exercício como "Nota da última vez"

Cenário: Nota geral
  Quando o usuário escreve uma nota no resumo
  Então ela fica guardada com a sessão
  E aparece, só para leitura, no resumo do treino já salvo (decidido em 2027-01-01, SAU-P-60)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Nota do exercício | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Nota geral | — | and, ios, web | and, ios, web | and, ios, web |

### RF-SAU-EXECUCAO-007 — Resumo do treino concluído

**Como** membro, **quero** ver um resumo do que fiz ao terminar, **para** sentir o progresso e conferir antes de salvar.

- Origem: pedido (2026-12-09; referência "Workout Complete": duração, volume, recordes, mapa muscular, lista de séries). Regras: `RN-SAU-EXECUCAO-007`, `-008`; `RN-SAU-EXERCICIO-006`, `-007`.

```gherkin
Cenário: Resumo
  Quando o usuário registra a última série do treino
  Então vai para a última página da execução, o resumo, com duração, volume, número de séries e número de recordes
  E vê o mapa muscular com os grupos primários em destaque e os secundários em tom mais claro
  E vê cada exercício com as séries (carga × repetições) e o 1RM estimado

Cenário: Recordes em destaque
  Dado que a sessão teve 2 recordes
  Então o resumo mostra "2 recordes" com o selo de conquista
  E cada série recordista mostra o selo "Recorde"

Cenário: Séries não feitas
  Dado que faltam 3 séries
  Quando o usuário toca em "Salvar treino" na página do resumo
  Então o app pergunta "Concluir com 18 de 21 séries?" com "Concluir" e "Voltar ao treino"

Cenário: Volume com halteres
  Dado 3 séries de 14 kg × 12 por halter no "Pullover com halter" (par)
  Então o volume desse exercício é 14 × 12 × 2 × 3 = 1.008 kg

Cenário: Ir ao resumo e voltar
  Dado que o usuário está no último exercício
  Quando desliza para a esquerda ou toca em "Concluir treino" no rodapé
  Então vê a página do resumo, e deslizar para a direita volta ao último exercício, sem perder nada

Cenário: Corrigir uma série no resumo
  Quando o usuário toca na série 1 do "Pullover com halter" no resumo e muda a carga para 16 kg
  Então a série, o volume e os recordes do resumo são recalculados
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Resumo | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Recordes em destaque | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Séries não feitas | — | and, ios, web | — | and, ios, web |
| C04 Volume com halteres | agente, sau | and, ios, web | — | and, ios, web |
| C05 Ir ao resumo e voltar | — | and, ios, web | — | and, ios, web |
| C06 Corrigir uma série no resumo | and, ios, web | and, ios, web | and, ios, web | and, ios, web |

### RF-SAU-EXECUCAO-008 — Salvar ou descartar a sessão e atualizar o treino

**Como** membro, **quero** salvar a sessão e, se quiser, levar as mudanças do dia para o treino, **para** que a próxima vez já comece certo.

- Origem: pedido (2026-12-09; referência "End & Save Workout" e lixeira). Regras: `RN-SAU-EXECUCAO-006`, `-008`.

```gherkin
Cenário: Salvar
  Quando o usuário toca em "Salvar treino"
  Então a sessão fica concluída, o plano avança para o próximo dia e a lista mostra "feito hoje"

Cenário: Atualizar o treino com as mudanças
  Dado que na sessão o usuário trocou um exercício e acrescentou uma série
  Quando marca "Atualizar o treino com essas mudanças" e salva
  Então o treino passa a ter o exercício trocado e a série a mais

Cenário: Atualizar as cargas alvo
  Quando marca "Usar as cargas de hoje como alvo"
  Então as cargas alvo do treino passam a ser as registradas hoje

Cenário: Descartar
  Quando o usuário toca em "Descartar" e confirma
  Então nada da sessão é guardado e o plano não avança

Cenário: Sem séries
  Dado que nenhuma série foi registrada
  Então "Salvar treino" fica indisponível e o app oferece só "Descartar"

Cenário: Voltar depois de salvar
  Dado que o usuário salvou o treino
  Quando toca em "voltar"
  Então não reabre a execução nem o resumo desse treino

Cenário: O treino mudou durante a sessão
  Dado que alguém editou o "Puxar 1" depois que a sessão começou
  Quando o usuário chega ao resumo
  Então o resumo não mostra as opções de atualizar o treino, e "Salvar treino" guarda só a sessão
  E, se a edição chegar com uma opção já marcada, a sessão é salva, o treino não muda e o app avisa que ele não foi atualizado

Cenário: Uma linha para cada mudança
  Dado que na sessão do "Puxar 1" o usuário acrescentou a "Prancha" e fez 5 séries de "Pullover com halter", que tinha 4
  Quando chega ao resumo
  Então "Atualizar o treino com essas mudanças" mostra "Prancha entra em “Puxar 1”" e "Pullover com halter · 5 séries"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Salvar | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Atualizar o treino com as mudanças | sau | and, ios, web | — | and, ios, web |
| C03 Atualizar as cargas alvo | sau | and, ios, web | — | and, ios, web |
| C04 Descartar | sau | and, ios, web | — | and, ios, web |
| C05 Sem séries | sau | and, ios, web | — | — |
| C06 Voltar depois de salvar | — | and, ios, web | — | and, ios, web |
| C07 O treino mudou durante a sessão | sau | and, ios, web | — | — |
| C08 Uma linha para cada mudança | — | and, ios, web | and, ios, web | — |

### RF-SAU-EXECUCAO-009 — Retomar sessão interrompida

**Como** membro, **quero** que a sessão continue de onde parei se o app fechar ou a rede cair, **para** não perder séries registradas.

- Origem: derivado. Regras: `RN-SAU-EXECUCAO-010`; `RNF-DISP-007`.

```gherkin
Cenário: App fechado
  Dado uma sessão em andamento com 9 séries registradas
  Quando o app é fechado e aberto de novo
  Então a sessão reabre no mesmo exercício, com as 9 séries e o descanso que restava

Cenário: Sem rede
  Dado que o aparelho está sem rede
  Quando o usuário registra séries e salva o treino
  Então a sessão fica salva no aparelho como "Não sincronizada" e é enviada quando a rede voltar

Cenário: Sessão esquecida
  Dado uma sessão sem atividade há 6 horas
  Quando o usuário abre o app
  Então o app pergunta "Concluir com o que foi registrado" ou "Descartar"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 App fechado | agente, sau | and, ios, web | — | and, ios, web | — |
| C02 Sem rede | sau | and, ios, web | — | — | sem rede fora do E2E |
| C03 Sessão esquecida | sau | and, ios, web | — | — | depende do tempo passar, fora do E2E |

### RF-SAU-EXECUCAO-010 — Sessão guiada de um dependente

**Como** responsável, **quero** conduzir o treino do meu filho no meu celular e registrar as séries no perfil dele, **para** acompanhar o treino de quem ainda não tem conta.

- Origem: derivado do contexto familiar (2026-12-09). Regras: `RN-SAU-EXECUCAO-011`; `RN-SAU-TREINO-002`; `RN-IDF-MEMBRO-005`.

```gherkin
Cenário: Responsável conduz
  Dado que "Ana" é responsável pelo "Theo"
  Quando abre o perfil do Theo > Treinos e toca em "Iniciar treino"
  Então a sessão é do Theo, com a faixa "Treino do Theo" visível durante toda a execução
  E a sessão salva registra Ana como quem registrou

Cenário: Dependente com conta
  Dado que "Lia" é dependente com conta vinculada
  Então ela inicia e salva as próprias sessões
  E não pode excluir sessões já salvas (RN-SAU-EXECUCAO-011)

Cenário: Sessões simultâneas na família
  Dado que Guilherme está com uma sessão em andamento
  Quando Marina inicia a dela no próprio celular
  Então as duas sessões seguem independentes
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Responsável conduz | agente, sau | and, ios, web | — | and, ios, web | — |
| C02 Dependente com conta | sau | and, ios, web | — | and, ios, web | — |
| C03 Sessões simultâneas na família | sau | and, ios, web | — | — | dois aparelhos ao mesmo tempo, fora do E2E |

### RF-SAU-EXECUCAO-011 — Pausar e retomar o treino

**Como** membro, **quero** pausar o treino quando preciso parar, **para** que o tempo parado não conte e o descanso não acabe sem mim.

- Origem: 1ª rodada de feedbacks (FB-EXE-02), DEC-528. Regras: `RN-SAU-EXECUCAO-014`, `-001`, `-005`.

```gherkin
Cenário: Pausar o treino
  Dado um treino com 32:14 no relógio e 00:40 de descanso
  Quando o usuário toca no relógio do treino e escolhe pausar
  Então os dois relógios param e a tela mostra "Treino em pausa" com "Retomar"

Cenário: Retomar
  Dado um treino em pausa há 10 minutos
  Quando o usuário toca em "Retomar" ou registra uma série
  Então o relógio do treino volta de 32:14
  E os 10 minutos não entram na duração do resumo

Cenário: Pausa fora do app
  Dado um treino em pausa no iOS ou no Android
  Quando o usuário sai do app
  Então a Live Activity ou a notificação fixa mostra "Em pausa", sem aviso de fim do descanso
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Pausar o treino | and, ios, web | and, ios, web | and, ios, web | and, ios, web | — |
| C02 Retomar | and, ios, web, sau | and, ios, web | — | and, ios, web | — |
| C03 Pausa fora do app | — | and, ios | — | — | Live Activity e notificação fixa fora do E2E |

### RF-SAU-EXECUCAO-012 — Indicação de aumentar, manter ou diminuir a carga

**Como** membro, **quero** saber se já posso mudar a carga, **para** progredir sem fazer conta no histórico.

- Origem: 1ª rodada de feedbacks (FB-EXE-11), DEC-528. Regras: `RN-SAU-EXECUCAO-015`; `RN-SAU-EXERCICIO-006`.

```gherkin
Cenário: Aumentar
  Dado "Pullover com halter" com alvo de 12 repetições
  E que nas 3 últimas sessões todas as séries foram 14 kg × 12 ou mais
  Então a execução mostra "Sugestão: aumentar para 15 kg"

Cenário: Diminuir
  Dado que nas 2 últimas sessões metade ou mais das séries ficou abaixo das repetições alvo
  Então a execução mostra "Sugestão: diminuir para 13 kg"

Cenário: Manter
  Dado que nem todas as séries das 3 últimas sessões chegaram ao alvo, e menos da metade ficou abaixo
  Então a execução mostra "Sugestão: manter 14 kg"

Cenário: Histórico insuficiente
  Dado um exercício com menos de 3 sessões
  Então nenhuma indicação aparece

Cenário: A sugestão não muda a carga
  Quando a indicação aparece
  Então o campo de carga continua com o valor sugerido pela RN-SAU-EXECUCAO-003, até a pessoa tocar na indicação
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Aumentar | and, ios, web | and, ios, web | and, ios, web | — | depende de 3 sessões anteriores, fora do E2E |
| C02 Diminuir | and, ios, web | — | — | — | depende de sessões anteriores, fora do E2E |
| C03 Manter | and, ios, web | — | — | — | depende de sessões anteriores, fora do E2E |
| C04 Histórico insuficiente | and, ios, web | and, ios, web | — | and, ios, web | — |
| C05 A sugestão não muda a carga | — | and, ios, web | — | — | depende de 3 sessões anteriores, fora do E2E |

### RF-SAU-EXECUCAO-013 — Carga na unidade do usuário

**Como** membro que usa libras, **quero** ver e registrar as cargas em lb no treino, na execução e no histórico, **para** não converter de cabeça.

- Origem: 1ª rodada de feedbacks (CFG-02, unidades no treino), ADR-0082 §3. Telas: protótipos `ExecucaoTreino`, `TreinosPlano`, `ResumoTreino` e `BibliotecaExercicios` (só a unidade do texto muda, DEC-649). Regras: `RN-SAU-EXECUCAO-016`; `RN-SAU-EXECUCAO-004`; `RN-IDF-MEMBRO-018`, `-019`.

```gherkin
Cenário: Carga sugerida em libras
  Dado que a carga na preferência do usuário é lb
  E que a última sessão do "Pullover com halter" usou 14 kg por halter
  Então a série 1 aparece com 30,9 lb por halter

Cenário: Registrar em libras
  Dado que a carga na preferência do usuário é lb
  Quando o usuário registra 135 lb na série do "Supino reto com barra"
  Então a série, o resumo e o histórico mostram 135 lb
  E o serviço guarda 61,23 kg

Cenário: Botões de passo em libras
  Dado que a carga na preferência do usuário é lb
  Então o passo da carga é 5 lb na barra e na máquina e 2 lb nos halteres

Cenário: Alvo do treino em libras
  Dado que a carga na preferência do usuário é lb
  E que o alvo do "Leg press 45°" é 3 × 12 com 100 kg
  Então o treino mostra "3 × 12 · 220,5 lb"
  E editar o alvo para 225 lb guarda 102,06 kg

Cenário: Volume e recordes em libras
  Dado que a carga na preferência do usuário é lb
  Então o volume do resumo, o histórico e os recordes do exercício aparecem em lb

Cenário: Treino de outro membro na unidade de quem vê
  Dado que o usuário usa lb e Marina usa kg
  Quando o usuário abre um treino de Marina
  Então as cargas aparecem em lb
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Carga sugerida em libras | and, ios, web | and, ios, web | — | — | — |
| C02 Registrar em libras | and, ios, web | and, ios, web | — | and, ios, web | a jornada troca a unidade em Preferências e registra uma série |
| C03 Botões de passo em libras | and, ios, web | and, ios, web | — | — | — |
| C04 Alvo do treino em libras | and, ios, web | and, ios, web | — | — | — |
| C05 Volume e recordes em libras | and, ios, web | and, ios, web | — | — | — |
| C06 Treino de outro membro na unidade de quem vê | — | and, ios, web | — | — | — |

### RF-SAU-EXECUCAO-014 — Escolher o som do fim do descanso

**Como** membro que treina, **quero** escolher entre dois sons para o fim do descanso, **para** usar o que ouço melhor e acho mais agradável.

- Origem: pedido do Guilherme em 2026-12-19 (revisão r29): manter o som atual como padrão e oferecer um mais grave, os dois com 4 s e um sinal final. Telas: protótipo `Preferencias` (módulo 01), estado `somDescanso`. Regras: `RN-SAU-EXECUCAO-013`; `RN-IDF-MEMBRO-015` (preferências na conta).

```gherkin
Cenário: Som padrão
  Dado que o usuário nunca escolheu o som do fim do descanso
  Então Preferências mostra "Som do fim do descanso" com "Clássico"
  E o descanso termina com o som Clássico

Cenário: Escolher o som grave
  Quando o usuário toca em "Som do fim do descanso" e escolhe "Grave"
  Então o app toca o som Grave uma vez, para ele ouvir
  E Preferências mostra "Grave"
  E os próximos descansos terminam com o som Grave

Cenário: A escolha vale em todos os aparelhos
  Dado que o usuário escolheu "Grave" no celular
  Quando ele treina pelo web
  Então o descanso termina com o som Grave

Cenário: Som desligado na execução
  Dado que o usuário escolheu "Grave"
  E que desligou "Som do fim do descanso" no menu da execução
  Quando o descanso termina
  Então o aparelho só vibra
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Som padrão | and, ios, web | and, ios, web | — | — | — |
| C02 Escolher o som grave | — | and, ios, web | and, ios, web | — | som fora do E2E; a captura é a folha aberta |
| C03 A escolha vale em todos os aparelhos | — | — | — | and, ios, web | a jornada escolhe no app e confere em Preferências no outro |
| C04 Som desligado na execução | and, ios, web | — | — | — | — |

### RF-SAU-EXECUCAO-015 — Treino em andamento à vista nas telas principais

**Como** membro, **quero** ver o treino em andamento em qualquer tela principal do app, **para** voltar a ele com um toque depois de olhar outra coisa.

- Origem: pedido de 2026-12-15 (primeira rodada de feedbacks, TRE-04: "cartão com o botão continuar flutuando acima do menu de navegação, em todas as telas principais"). Regras: `RN-SAU-EXECUCAO-001`, `-010`, `-014`; `RN-APP-NAV-005`. Componente: `SessionBar` (novo).

```gherkin
Cenário: Cartão Continuar
  Dado que "Guilherme" tem o treino "Puxar 1" em andamento há 12 minutos, no exercício 3 de 7
  Quando ele vai para Início, Alimentação, Família ou outra seção de Saúde
  Então vê, logo acima da barra de navegação, o cartão "Puxar 1 · 12:04 · Exercício 3 de 7" com o botão "Continuar"
  E tocar no cartão ou em "Continuar" abre a execução na série em que ele parou

Cenário: Onde não aparece
  Então o cartão não aparece na própria execução, no resumo do treino, em folhas e diálogos, nem nas telas internas sem a barra de navegação

Cenário: Descanso correndo
  Dado que o descanso está correndo
  Então o cartão mostra "Descanso 0:45" no lugar do tempo do treino, e o tempo segue sem abrir a execução

Cenário: Pausado
  Dado que o treino está pausado (RF-SAU-EXECUCAO-011)
  Então o cartão mostra "Pausado" e o tempo parado

Cenário: Tela larga
  Dado o app no tablet ou no web, com a barra lateral
  Então o cartão fica no rodapé da área de conteúdo, alinhado à coluna, sem cobrir a barra lateral

Cenário: Sessão de outro membro
  Dado que o Guilherme conduz o treino do Theo
  Então o cartão diz "Theo · Corpo todo A" e "Continuar" abre a sessão do Theo

Cenário: Leitor de tela
  Então o cartão é um botão só, lido como "Treino em andamento: Puxar 1, 12 minutos, exercício 3 de 7. Continuar"

Cenário: Aviso com o cartão na tela
  Dado que o cartão está em Objetivos
  Quando o dono arquiva um objetivo
  Então o aviso "Objetivo arquivado." aparece acima do cartão, sem cobrir nada dele (decidido em 2027-01-01, SAU-P-54)

Cenário: Letra grande
  Dado o celular em pé com a letra em 200% e o descanso correndo
  Então o cartão mostra "Descanso 0:45 · Exercício 3 de 7" inteiro, em mais de uma linha, sem reticências (decidido em 2027-01-01, SAU-P-55)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Cartão Continuar | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Onde não aparece | — | and, ios, web | — | — |
| C03 Descanso correndo | — | and, ios, web | and, ios, web | — |
| C04 Pausado | — | and, ios, web | — | — |
| C05 Tela larga | — | and, ios, web | and, ios, web | — |
| C06 Sessão de outro membro | — | and, ios, web | — | — |
| C07 Leitor de tela | — | and, ios, web | — | — |
| C08 Aviso com o cartão na tela | — | and, ios, web | and, ios, web | — |
| C09 Letra grande | — | and, ios | and, ios | — |

### RF-SAU-EXECUCAO-016 — Marcar a série por tempo com cronômetro ou contagem regressiva

**Como** membro, **quero** que o app conte o tempo dos exercícios que não são por repetições, **para** fazer a prancha até o tempo combinado e saber quanto corri sem usar outro relógio.

- Origem: pedido (2026-12-24: "corrida é por cronômetro, prancha é um exercício de countdown"). Regras: `RN-SAU-EXECUCAO-017`, `-003`, `-005`, `-010`, `-013`, `-014`; `RN-SAU-EXERCICIO-010`; `RN-SAU-TREINO-003`. Componente: `SetTimer` (novo). Decisões na rodada: `SAU-P-32` a `SAU-P-36`.

```gherkin
Cenário: Iniciar a contagem regressiva
  Dado a "Prancha" com 3 séries de 30 s
  Quando o usuário toca em "Iniciar contagem"
  Então vê "Prepare-se" por 5 s e a contagem começa em 0:30
  E "Começar agora" pula o preparo

Cenário: Contagem chega ao fim
  Dado a contagem da série 1 da "Prancha" nos últimos 3 s
  Quando ela chega a zero
  Então o som e a vibração avisam o fim
  E a série 1 fica feita com 30 s, sem nenhum toque, e o descanso começa

Cenário: Parar antes do fim
  Dado a contagem da "Prancha" com 0:08 restantes de 0:30
  Quando o usuário toca em "Parar e registrar"
  Então a série fica feita com 22 s e o descanso começa

Cenário: Um lado de cada vez
  Dado a "Prancha lateral", por lado, com 30 s
  Quando a contagem do primeiro lado chega a zero
  Então o app mostra "Troque de lado" por 5 s e conta o segundo lado
  E a série só é registrada no fim do segundo, com 30 s por lado

Cenário: Registrar com o cronômetro
  Dado a "Corrida" com 1 série de 20:00
  Quando o usuário toca em "Iniciar cronômetro", corre e toca em "Concluir série" aos 23:41
  Então a série fica feita com 23:41

Cenário: Cronômetro passa do alvo
  Dado o cronômetro da "Corrida" com alvo de 20:00
  Quando ele chega a 20:00
  Então o app toca e vibra uma vez e mostra "Alvo de 20:00 alcançado"
  E o tempo continua contando

Cenário: Pausar o relógio da série
  Dado a contagem da "Prancha" em 0:18
  Quando o usuário toca em "Pausar" e, um minuto depois, em "Retomar"
  Então a contagem segue de 0:18 e o relógio do treino não parou

Cenário: Cancelar sem registrar
  Dado a contagem da "Prancha" correndo
  Quando o usuário toca em "Cancelar"
  Então nada é registrado e a série volta a mostrar o alvo de 30 s

Cenário: Digitar o tempo
  Quando o usuário digita 45 s na série 1 da "Prancha" e toca no check
  Então a série fica feita com 45 s, sem usar o relógio

Cenário: Um relógio de série por vez
  Dado o cronômetro da "Corrida" correndo
  Quando o usuário abre a "Prancha" e toca em "Iniciar contagem"
  Então o app diz "Corrida está contando." e oferece "Ir para Corrida"
  E nenhuma contagem nova começa

Cenário: Fora do app
  Dado a contagem da "Prancha" correndo no iOS ou no Android
  Quando o usuário sai do app
  Então a Live Activity ou a notificação fixa mostra o tempo que falta
  E, no fim, o aviso local diz que a série foi registrada

Cenário: App fechado durante a contagem
  Dado o cronômetro da "Corrida" em 5:00 quando o app é fechado
  Quando o usuário reabre o app 2 minutos depois
  Então o cronômetro mostra 7:00 e continua

Cenário: Leitor de tela
  Dado o leitor de tela ligado e a contagem da "Prancha" correndo
  Então ele anuncia o início, a metade, os últimos 10 segundos e o fim, e não cada segundo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Iniciar a contagem regressiva | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C02 Contagem chega ao fim | and, ios, web, sau | and, ios, web | and, ios, web | and, ios, web |
| C03 Parar antes do fim | and, ios, web, sau | and, ios, web | — | and, ios, web |
| C04 Um lado de cada vez | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C05 Registrar com o cronômetro | and, ios, web, sau | and, ios, web | and, ios, web | and, ios, web |
| C06 Cronômetro passa do alvo | and, ios, web | and, ios, web | and, ios, web | — |
| C07 Pausar o relógio da série | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C08 Cancelar sem registrar | — | and, ios, web | — | and, ios, web |
| C09 Digitar o tempo | sau | and, ios, web | and, ios, web | and, ios, web |
| C10 Um relógio de série por vez | — | and, ios, web | — | — |
| C11 Fora do app | — | and, ios | and, ios | — |
| C12 App fechado durante a contagem | and, ios, web | and, ios, web | — | and, ios, web |
| C13 Leitor de tela | — | and, ios, web | — | — |

### RF-SAU-EXECUCAO-017 — Atualizar o treino pelo resumo de um treino já salvo

**Como** membro, **quero** abrir o resumo do treino que concluí pelo assistente e levar as mudanças do dia para o treino, **para** não perder o que ajustei só porque o treino já foi salvo.

- Origem: derivado (`RF-IA-TREINO-007` C06: "Abrir resumo" traz as opções de atualizar o treino); decidido em 2026-12-24 (PQ-1532). Regras: `RN-SAU-EXECUCAO-018`, `-006`, `-011`. Tela: `ResumoTreino`.

```gherkin
Cenário: Abrir o resumo do treino salvo
  Dado que o usuário concluiu o "Puxar 1" pelo assistente
  Quando toca em "Abrir resumo"
  Então vê a duração, o volume, as séries, os recordes, o mapa muscular e os exercícios do treino salvo
  E não vê "Salvar treino" nem "Descartar", e as séries não podem ser corrigidas ali
  E, se o treino tem nota geral, vê "Nota do treino" com o texto, só para leitura; sem nota, nada aparece no lugar (decidido em 2027-01-01, SAU-P-60)

Cenário: Levar as mudanças para o treino
  Dado que na sessão salva o usuário trocou um exercício
  Quando marca "Atualizar o treino com essas mudanças" e toca em "Atualizar treino"
  Então o treino passa a ter o exercício trocado
  E o app mostra "Treino atualizado." e as opções somem do resumo

Cenário: Usar as cargas de hoje
  Quando marca "Usar as cargas de hoje como alvo" e toca em "Atualizar treino"
  Então as cargas alvo do treino passam a ser as da sessão salva

Cenário: Nenhuma opção marcada
  Então as duas opções aparecem desmarcadas e "Atualizar treino" fica desligado

Cenário: Nada a levar
  Dado que a sessão foi igual ao treino
  Então o resumo não mostra as opções nem "Atualizar treino"

Cenário: O treino mudou depois
  Dado que alguém editou o "Puxar 1" depois que a sessão começou, durante ou depois do treino
  Então o resumo não mostra as opções
  E, se a edição chegar com o resumo já aberto, "Atualizar treino" não muda nada e o app mostra "O treino mudou depois que esta sessão começou. Nada foi atualizado."

Cenário: Treino livre
  Dado que a sessão salva era um treino livre
  Quando o usuário marca "Salvar como treino novo", confere o nome e toca em "Salvar treino novo"
  Então o treino novo entra na lista uma vez só, mesmo que o pedido se repita

Cenário: Resumo de um dependente
  Dado que o responsável concluiu o treino da Lia pelo assistente
  Quando toca em "Abrir resumo"
  Então vê o resumo da Lia, e as opções mudam o treino da Lia

Cenário: Linhas do que muda no treino salvo
  Dado que na sessão salva do "Puxar 1" o usuário acrescentou a "Prancha"
  Quando abre o resumo
  Então "Atualizar o treino com essas mudanças" mostra "Prancha entra em “Puxar 1”"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Abrir o resumo do treino salvo | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Levar as mudanças para o treino | sau | and, ios, web | and, ios, web | and, ios, web |
| C03 Usar as cargas de hoje | sau | and, ios, web | — | and, ios, web |
| C04 Nenhuma opção marcada | — | and, ios, web | and, ios, web | — |
| C05 Nada a levar | sau | and, ios, web | — | — |
| C06 O treino mudou depois | sau | and, ios, web | — | — |
| C07 Treino livre | sau | and, ios, web | and, ios, web | — |
| C08 Resumo de um dependente | sau | and, ios, web | — | and, ios, web |
| C09 Linhas do que muda no treino salvo | sau | and, ios, web | — | — |
