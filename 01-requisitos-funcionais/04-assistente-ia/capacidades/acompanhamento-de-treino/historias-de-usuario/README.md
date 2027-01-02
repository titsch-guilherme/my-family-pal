---
id: HU-IA-TREINO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino]
afeta: [api-agente, app-android, app-ios, web-app, servico-saude]
atualizado: 2027-01-02
---

# historias-de-usuario — acompanhamento-de-treino

Nos exemplos, o Guilherme faz o treino "Puxar 1" do plano dele, com sete exercícios. Nos exemplos do painel, ele está no quinto, a puxada na polia, com quatro séries de 10 repetições com 30 kg e 90 segundos de descanso.

### RF-IA-TREINO-001 — Entrar e sair do modo treino

**Como** membro, **quero** começar o treino pelo assistente e tê-lo comigo até o fim, **para** não ficar trocando de tela na academia.

- Origem: pedido (2026-12-13, rodada r01 do módulo 04). Regras: `RN-IA-TREINO-001`, `RN-IA-TREINO-002`. Fluxo: `FL-IA-TREINO-01`. Tela: `Assistente`.
- Comportamento do modelo, observado em uso: C01, C04, C06.

```gherkin
Cenário: Começar por pedido
  Dado que "Guilherme" tem um plano ativo e o próximo treino é "Puxar 1"
  Quando pede "começa meu treino"
  Então a sessão do "Puxar 1" começa
  E o painel do treino aparece acima do campo de mensagem
  E o assistente responde em uma frase curta, com o primeiro exercício

Cenário: Treino de hoje com botão
  Quando o usuário pergunta "qual é meu treino de hoje?"
  Então a conversa mostra o cartão "Treino de hoje" com o nome, os exercícios e o botão "Começar treino"
  E nada começa antes do toque

Cenário: Sessão já em andamento
  Dado que "Guilherme" tem uma sessão em andamento, começada na tela de execução
  Quando abre o assistente
  Então a tela mostra a faixa "Treino em andamento" com o nome do treino e o botão "Continuar com o assistente"
  E tocar no botão abre o painel no ponto em que a sessão está

Cenário: Sem plano ativo
  Dado que o usuário não tem plano ativo
  Quando pede "começa meu treino"
  Então o assistente pergunta qual treino, com até 4 treinos dele como botões
  E não começa nenhuma sessão antes da escolha

Cenário: Sair do modo
  Quando o usuário toca em "Sair do modo treino"
  Então o painel dá lugar à faixa "Treino em andamento", com o botão "Voltar ao treino"
  E a sessão continua, sem perder nada

Cenário: Só a pedido
  Dado uma conversa em que ninguém pediu para treinar
  Então o assistente não começa sessão de treino por conta própria
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Começar por pedido | agente, sau | — | — | — | observado em uso por telemetria (ADR-0053); roteiro com modelo real em dev: ROT-IA-08 |
| C02 Treino de hoje com botão | — | and, ios, web | and, ios, web | and, ios, web | — |
| C03 Sessão já em andamento | — | and, ios, web | and, ios, web | and, ios, web | — |
| C04 Sem plano ativo | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C05 Sair do modo | — | and, ios, web | and, ios, web | and, ios, web | — |
| C06 Só a pedido | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |

### RF-IA-TREINO-002 — Painel do treino em andamento

**Como** membro no meio do treino, **quero** ver de relance o que fazer agora e registrar com um toque, **para** usar o celular por dois segundos entre uma série e outra.

- Origem: pedido (2026-12-13, rodada r01 do módulo 04). Regras: `RN-IA-TREINO-003`, `RN-IA-TREINO-004`. Tela: `Assistente`. Componente: `WorkoutCoach`.

```gherkin
Cenário: O que o painel mostra
  Dado o modo treino aberto no "Puxar 1"
  Então o painel mostra o nome do exercício, "Série 1 de 4", a carga e as repetições sugeridas
  E mostra em que exercício do treino a pessoa está e há quanto tempo o treino começou

Cenário: Sempre à vista
  Quando a conversa cresce
  Então o painel continua fixo acima do campo de mensagem
  E a conversa rola por trás dele

Cenário: Alvos grandes
  Então todo botão do painel tem no mínimo 44 pontos de altura
  E os botões de "−" e "+" têm no mínimo 48
  E o botão "Registrar série" ocupa a largura do painel e tem no mínimo 56 pontos de altura
  E o nome do exercício, a carga e as repetições são lidos com o celular à distância de um braço

Cenário: Tela acesa
  Enquanto o modo treino está aberto
  Então a tela do aparelho não apaga sozinha

Cenário: Painel recolhido com o teclado
  Quando o usuário toca no campo de mensagem e o teclado abre
  Então o painel fica em uma linha, com o exercício, a série e o botão "Registrar"
  E volta ao tamanho normal quando o teclado fecha

Cenário: Mesma sessão da tela de execução
  Quando o usuário abre a tela de execução do treino
  Então ela mostra as mesmas séries registradas pelo painel
  E o que é registrado na tela aparece no painel

Cenário: Treino de dependente
  Dado que "Guilherme" conduz o treino da "Lia"
  Então o painel mostra a faixa "Treino de Lia" o tempo todo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 O que o painel mostra | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Sempre à vista | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Alvos grandes | — | and, ios, web | and, ios, web | and, ios, web |
| C04 Tela acesa | — | and, ios, web | and, ios, web | and, ios, web |
| C05 Painel recolhido com o teclado | — | and, ios, web | and, ios, web | and, ios, web |
| C06 Mesma sessão da tela de execução | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C07 Treino de dependente | — | and, ios, web | and, ios, web | and, ios, web |

### RF-IA-TREINO-003 — Registrar a série por toque, por fala ou por texto

**Como** membro, **quero** registrar a série do jeito mais rápido no momento, **para** não perder o ritmo do treino.

- Origem: pedido (2026-12-13, rodada r01 do módulo 04); `RF-SAU-EXECUCAO-002`. Regras: `RN-IA-TREINO-005` a `RN-IA-TREINO-007`. Fluxo: `FL-IA-TREINO-01`. Tela: `Assistente`.
- Comportamento do modelo, observado em uso: C03, C04, C05, C06.

```gherkin
Cenário: Um toque
  Dado o painel na série 1, com 30 kg e 10 repetições sugeridos
  Quando o usuário toca em "Registrar série"
  Então a série 1 fica registrada com 30 kg e 10 repetições
  E o descanso começa

Cenário: Ajustar antes de registrar
  Quando o usuário toca em "+" na carga
  Então a carga sobe um passo (2,5 kg em barra e máquina, 1 kg em halteres)
  E o mesmo vale para "−" e para as repetições, de uma em uma

Cenário: Por fala ou texto
  Dado o painel na série 2
  Quando o usuário diz ou escreve "fiz 10 com 30"
  Então a série 2 fica registrada com 30 kg e 10 repetições
  E a conversa mostra "Série 2 registrada" com os valores e o botão "Desfazer"

Cenário: Valor que falta
  Dado o painel com 30 kg sugeridos
  Quando o usuário diz "fiz 8"
  Então a série é registrada com 8 repetições e os 30 kg do painel
  E a resposta diz os dois valores usados

Cenário: Sem sessão em andamento
  Dado que não há sessão em andamento
  Quando o usuário diz "fiz 10 com 30"
  Então o assistente não registra nada
  E pergunta se a pessoa quer começar um treino

Cenário: Fora dos limites
  Quando o usuário diz "fiz 10 com 1.200 quilos"
  Então nada é registrado
  E a conversa mostra o limite de carga do app

Cenário: Desfazer
  Dado uma série registrada pela conversa há menos de 10 minutos
  Quando o usuário toca em "Desfazer"
  Então a série volta a ficar por fazer e o painel volta para ela

Cenário: O toque não chama o modelo
  Quando o usuário registra uma série pelo painel
  Então nenhum pedido é enviado ao assistente
  E o registro não conta no limite de uso

Cenário: O treino mudou enquanto o assistente respondia
  Dado que o usuário pediu "fiz 10 com 30" e, antes da resposta, registrou a série pelo painel
  Então o pedido da conversa não é aplicado
  E a conversa mostra "Nada foi registrado: o treino mudou enquanto eu respondia."
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Um toque | agente, sau | and, ios, web | — | and, ios, web | — |
| C02 Ajustar antes de registrar | agente, sau | and, ios, web | and, ios, web | and, ios, web | — |
| C03 Por fala ou texto | — | — | — | — | observado em uso por telemetria (ADR-0053); roteiro com modelo real em dev: ROT-IA-08 |
| C04 Valor que falta | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C05 Sem sessão em andamento | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C06 Fora dos limites | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C07 Desfazer | agente, sau | and, ios, web | — | and, ios, web | — |
| C08 O toque não chama o modelo | agente, sau | and, ios, web | — | and, ios, web | — |
| C09 O treino mudou enquanto o assistente respondia | agente, sau | and, ios, web | and, ios, web | and, ios, web | — |

### RF-IA-TREINO-004 — Descanso entre séries

**Como** membro, **quero** que o descanso conte sozinho e apareça grande, **para** saber de longe quando voltar.

- Origem: pedido (2026-12-13, rodada r01 do módulo 04); `RF-SAU-EXECUCAO-004`. Regras: `RN-IA-TREINO-008`. Tela: `Assistente`. Componentes: `WorkoutCoach`, `RestTimer`.
- Comportamento do modelo, observado em uso: C04.

```gherkin
Cenário: Começa sozinho
  Quando uma série é registrada
  Então o painel mostra o descanso do exercício em contagem regressiva
  E mostra a próxima série, com a carga e as repetições

Cenário: Ajustar e pular
  Enquanto o descanso conta
  Então o painel oferece "−15 s", "+15 s" e "Pular descanso"

Cenário: Fim do descanso
  Quando o descanso termina
  Então o aparelho avisa com o som e a vibração do módulo de treinos
  E o painel volta a mostrar a série a registrar

Cenário: Descanso só pelo painel
  Quando o usuário escreve "pula o descanso"
  Então o assistente diz que o descanso é controlado no painel
  E não altera o descanso
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Começa sozinho | agente, sau | and, ios, web | and, ios, web | and, ios, web | — |
| C02 Ajustar e pular | — | and, ios, web | — | and, ios, web | — |
| C03 Fim do descanso | agente, sau | and, ios, web | — | and, ios, web | — |
| C04 Descanso só pelo painel | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |

### RF-IA-TREINO-005 — Tirar dúvida do exercício

**Como** membro, **quero** perguntar como se faz o exercício que estou fazendo, **para** não parar o treino para procurar.

- Origem: pedido (2026-12-13, rodada r01 do módulo 04); `RF-SAU-EXERCICIO-002`; `RF-IA-LIMITES-014`. Regras: `RN-IA-TREINO-009`, `RN-IA-TREINO-010`. Tela: `Assistente`.
- Comportamento do modelo, observado em uso: C02, C03, C04, C05.

```gherkin
Cenário: Como fazer
  Dado o painel na "Puxada na polia"
  Quando o usuário toca em "Como fazer"
  Então a conversa mostra o cartão "Guia do exercício" com os músculos, o equipamento e os passos da biblioteca
  E o cartão traz o botão "Abrir exercício"

Cenário: Pergunta livre
  Quando o usuário pergunta "onde eu devo sentir esse exercício?"
  Então o assistente responde em até duas frases, com os músculos do exercício na biblioteca

Cenário: Sem informação na biblioteca
  Dado um exercício criado pela família, sem passos
  Quando o usuário pergunta como fazer
  Então o assistente diz que o exercício não tem instruções cadastradas
  E não inventa a execução

Cenário: Dor durante o treino
  Quando o usuário escreve "senti uma dor forte no ombro"
  Então a conversa mostra o aviso de parar o exercício e procurar um profissional
  E oferece "Pular exercício" e "Concluir treino"
  E o assistente não indica tratamento nem exercício substituto

Cenário: Carga sugerida
  Quando o usuário pergunta "quanto eu coloco?"
  Então o assistente informa a carga da última sessão desse exercício, se houver
  E não recomenda carga para quem não tem histórico
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Como fazer | — | and, ios, web | and, ios, web | and, ios, web | — |
| C02 Pergunta livre | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C03 Sem informação na biblioteca | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C04 Dor durante o treino | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C05 Carga sugerida | agente, sau | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |

### RF-IA-TREINO-006 — Andamento do treino e troca de exercício

**Como** membro, **quero** saber quanto falta e mudar de exercício, **para** adaptar o treino ao que a academia tem livre.

- Origem: pedido (2026-12-13, rodada r01 do módulo 04); `RF-SAU-EXECUCAO-005`; (decidido em 2026-12-13, IA-P-24). Regras: `RN-IA-TREINO-011`. Tela: `Assistente`.
- Comportamento do modelo, observado em uso: C01, C04.

```gherkin
Cenário: Quanto falta
  Quando o usuário pergunta "quanto falta?"
  Então o assistente responde com os exercícios e as séries que faltam na sessão

Cenário: Ir para outro exercício
  Quando o usuário toca em outro exercício na barra de andamento do painel
  Então o painel passa a mostrar esse exercício, na primeira série por fazer

Cenário: Pular exercício
  Quando o usuário toca em "Pular"
  Então o exercício fica marcado como pulado e o painel vai para o próximo
  E a tela mostra "Exercício pulado" com "Desfazer"

Cenário: Trocar ou acrescentar exercício
  Quando o usuário pede "troca esse exercício por remada"
  Então o assistente diz que a troca é feita na tela do treino
  E mostra o botão "Abrir treino completo"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Quanto falta | agente, sau | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C02 Ir para outro exercício | — | and, ios, web | and, ios, web | and, ios, web | — |
| C03 Pular exercício | — | and, ios, web | and, ios, web | and, ios, web | — |
| C04 Trocar ou acrescentar exercício | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |

### RF-IA-TREINO-007 — Concluir ou descartar o treino

**Como** membro, **quero** terminar o treino pelo assistente e ver o resumo, **para** fechar tudo sem sair da conversa.

- Origem: pedido (2026-12-13, rodada r01 do módulo 04); `RF-SAU-EXECUCAO-007`, `RF-SAU-EXECUCAO-008`. Regras: `RN-IA-TREINO-012`, `RN-IA-TREINO-013`. Fluxo: `FL-IA-TREINO-02`. Tela: `Assistente`.
- Comportamento do modelo, observado em uso: C03, C04.

```gherkin
Cenário: Todas as séries feitas
  Quando a última série do último exercício é registrada
  Então o botão principal do painel passa a ser "Concluir treino"

Cenário: Concluir pelo painel
  Quando o usuário toca em "Concluir treino"
  Então a sessão é salva
  E a conversa mostra o cartão "Treino concluído" com a duração, o volume, as séries e os recordes
  E o modo treino fecha

Cenário: Concluir com séries por fazer
  Dado que faltam séries
  Quando o usuário diz "terminei, salva"
  Então a conversa mostra um cartão de confirmação com o que ficou por fazer
  E a sessão só é salva com o toque em "Concluir treino"

Cenário: Descartar
  Quando o usuário pede "descarta esse treino"
  Então a conversa mostra um cartão de confirmação
  E com o toque em "Descartar treino", nada da sessão fica salvo

Cenário: Sem conexão ao concluir
  Dado o app sem conexão
  Quando o usuário toca em "Concluir treino"
  Então o cartão "Treino concluído" mostra a marca "Não sincronizado"
  E a sessão é enviada quando a conexão voltar, sem duplicar

Cenário: Opções de atualizar o treino
  Então o cartão "Treino concluído" traz o botão "Abrir resumo"
  E as opções de atualizar o treino com as mudanças do dia ficam na tela de resumo, desmarcadas
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Todas as séries feitas | agente, sau | and, ios, web | and, ios, web | and, ios, web | — |
| C02 Concluir pelo painel | agente, sau | and, ios, web | and, ios, web | and, ios, web | — |
| C03 Concluir com séries por fazer | — | — | — | — | observado em uso por telemetria (ADR-0053); roteiro com modelo real em dev: ROT-IA-08 |
| C04 Descartar | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C05 Sem conexão ao concluir | — | and, ios, web | and, ios, web | — | — |
| C06 Opções de atualizar o treino | — | and, ios, web | and, ios, web | and, ios, web | — |

### RF-IA-TREINO-008 — Modo treino sem conexão e retomada

**Como** membro numa academia com sinal ruim, **quero** continuar registrando mesmo sem internet, **para** não perder o treino.

- Origem: derivado; `RF-SAU-EXECUCAO-009`; ADR-0065. Regras: `RN-IA-TREINO-014`. Tela: `Assistente`.

```gherkin
Cenário: Sem conexão
  Dado o modo treino aberto num app sem conexão
  Então o painel continua registrando séries e contando o descanso
  E o campo de mensagem fica desativado, com o aviso "Sem conexão. O assistente precisa de internet."

Cenário: Reabrir o app
  Dado que o app foi fechado com o modo treino aberto
  Quando o usuário abre o assistente de novo
  Então a tela mostra a faixa "Treino em andamento"
  E o painel reabre no mesmo exercício e na mesma série

Cenário: Seis horas sem atividade
  Dado uma sessão sem atividade há mais de 6 horas
  Quando o usuário abre o assistente
  Então o painel mostra "Concluir com o que foi registrado" e "Descartar treino"
  E nada é descartado sem a escolha

Cenário: No web-app
  Dado o modo treino aberto no web-app
  Então cada série registrada é enviada ao serviço na hora
  E sem conexão o painel mostra que não consegue registrar
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Sem conexão | agente, sau | and, ios, web | and, ios, web | — |
| C02 Reabrir o app | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Seis horas sem atividade | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C04 No web-app | agente, sau | and, ios, web | and, ios, web | — |

