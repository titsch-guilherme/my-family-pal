---
id: HU-APP-DADOS
status: proposto
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# historias-de-usuario

Valem para **toda tela que mostra dados do usuário ou da família**, em qualquer módulo (lista de telas já definidas no [README da capacidade](../README.md#telas-já-definidas-que-passam-a-seguir-esta-capacidade)).

### RF-APP-DADOS-001 — Abrir com o que está guardado e atualizar sozinho

**Como** membro, **quero** que a tela mostre na hora o que eu já tinha visto e se atualize sozinha, **para** não esperar a rede para ver minhas informações.

- Origem: INI-P-05 (revisão r01 do `07-inicio`); ADR-0042; `RNF-DISP-007`.
- Regras: `RN-APP-DADOS-001`, `RN-APP-DADOS-002`, `RN-APP-DADOS-007` (esqueleto com brilho, `BL-APP-DADOS-01`, revisto em 2026-12-14).
- Fluxo: `FL-APP-DADOS-01`.
- Design: componente [Skeleton](../../../../../05-design/design-system/componentes/3-aprovado/Skeleton/README.md).
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Abrir com o que está guardado
  Dado que o Guilherme já abriu a tela Família neste aparelho
  Quando ele abre Família de novo, com conexão
  Então a lista de membros aparece na hora, com os dados guardados
  E é atualizada quando os dados novos chegam, sem a tela piscar nem a rolagem pular

Cenário: Primeira vez no aparelho
  Dado que o Guilherme nunca abriu Família neste aparelho
  Quando ele abre Família
  Então a tela mostra o esqueleto da lista de membros, com o brilho, até os dados chegarem (RN-APP-DADOS-007)
  E o leitor de tela anuncia "Carregando membros" uma vez

Cenário: Primeira vez com movimento reduzido
  Dado que o aparelho do Guilherme está com "reduzir movimento" ligado
  Quando ele abre Família pela primeira vez
  Então o esqueleto aparece parado, sem o brilho

Cenário: Carga rápida não pisca
  Dado que o Guilherme nunca abriu Família neste aparelho
  Quando os dados chegam em até 300 ms
  Então a lista aparece direto, sem o esqueleto

Cenário: Navegador
  Dado que o Guilherme usa o web-app
  Quando ele volta a uma tela já vista na mesma aba
  Então a tela aparece na hora com os dados da sessão e se atualiza
  E, depois de recarregar a página, os dados são buscados de novo (nada de saúde fica guardado no navegador)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Abrir com o que está guardado | and, ios, web | and, ios, web | — | and, ios, web |
| C02 Primeira vez no aparelho | — | and, ios, web | and, ios, web | — |
| C03 Primeira vez com movimento reduzido | — | and, ios, web | and, ios, web | — |
| C04 Carga rápida não pisca | and, ios, web | — | — | — |
| C05 Navegador | web | web | — | — |

### RF-APP-DADOS-002 — Puxar para atualizar (decidido em 2026-12-10, APP-P-09)

**Como** membro, **quero** puxar a tela para baixo para forçar a atualização, **para** ter certeza de que estou vendo o mais recente quando desconfio que algo está desatualizado.

- Origem: revisão r02 do `00-compartilhado` (pedido do responsável em 2026-12-10, no ADR-0042); computador: (decidido em 2026-12-10, APP-P-09).
- Regras: `RN-APP-DADOS-003`.
- Fluxo: `FL-APP-DADOS-02`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Puxar para atualizar no celular
  Dado que o Guilherme está na tela Família no topo da lista
  Quando ele puxa a tela para baixo e solta
  Então aparece o indicador de atualização
  E a lista é buscada de novo e atualizada
  E o indicador some quando termina

Cenário: Puxar no meio da lista não atualiza
  Dado que o Guilherme rolou a lista de membros até o meio
  Quando ele arrasta para baixo
  Então a lista só rola para cima, sem atualizar

Cenário: Leitor de tela
  Dado que o Guilherme usa TalkBack ou VoiceOver
  Então a tela oferece a ação "Atualizar" sem precisar do gesto de puxar
  E anuncia "Atualizado" quando termina

Cenário: Computador (decidido em 2026-12-10, APP-P-09)
  Dado que o Guilherme usa o web-app numa janela expanded ou maior
  Então a TopBar das telas com dados mostra o botão "Atualizar"
  E tocar nele atualiza a tela como o gesto de puxar

Cenário: Puxar sem conexão
  Dado que o Guilherme está sem conexão
  Quando ele puxa a tela para atualizar
  Então o indicador some
  E a tela mostra "Sem conexão. Os dados são de {hora}" e continua com o que estava guardado

Cenário: Tela de tarefa em andamento não tem puxar
  Dado que o Guilherme está no treino em andamento
  Quando ele arrasta a tela para baixo
  Então nada é atualizado e a sessão continua como está
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Puxar para atualizar no celular | — | and, ios | and, ios | and, ios |
| C02 Puxar no meio da lista não atualiza | — | and, ios | — | — |
| C03 Leitor de tela | — | and, ios, web | — | — |
| C04 Computador (decidido em 2026-12-10, APP-P-09) | — | web | web | web |
| C05 Puxar sem conexão | — | and, ios, web | and, ios, web | — |
| C06 Tela de tarefa em andamento não tem puxar | — | and, ios | — | — |

### RF-APP-DADOS-003 — Sem conexão: a tela continua legível (decidido em 2026-12-10, APP-P-10)

**Como** membro, **quero** continuar vendo minhas informações sem conexão e saber de quando elas são, **para** usar o app mesmo com rede ruim.

- Origem: INI-P-05; ADR-0042; quando avisar: (decidido em 2026-12-10, APP-P-10).
- Regras: `RN-APP-DADOS-004`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Abrir sem conexão
  Dado que o Guilherme já viu o cardápio da semana neste aparelho
  E está sem conexão
  Quando ele abre o cardápio
  Então vê o cardápio guardado com o aviso "Sem conexão, mostrando dados de {hora}"

Cenário: A conexão volta
  Dado que a tela mostra o aviso de sem conexão
  Quando a conexão volta
  Então a tela se atualiza sozinha e o aviso some

Cenário: Com conexão, sem aviso de dado antigo (decidido em 2026-12-10, APP-P-10)
  Dado que o Guilherme está com conexão e a atualização está em andamento
  Então a tela mostra só um indicador discreto de progresso no topo, sem texto
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Abrir sem conexão | — | and, ios, web | and, ios, web | — |
| C02 A conexão volta | — | and, ios, web | — | — |
| C03 Com conexão, sem aviso de dado antigo (decidido em 2026-12-10, APP-P-10) | — | — | and, ios, web | and, ios, web |

### RF-APP-DADOS-004 — Sem conexão: ações da família ficam indisponíveis

**Como** membro, **quero** saber na hora que uma ação precisa de conexão, **para** não achar que fiz algo que não foi feito.

- Origem: INI-P-05 ("online first para a execução de ações"); ADR-0042.
- Regras: `RN-APP-DADOS-005`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Ação que muda dados da família
  Dado que o Guilherme está sem conexão no cardápio em Rascunho
  Então "Aprovar cardápio" aparece indisponível
  E tocar nele mostra "Sem conexão. Tente quando estiver online"

Cenário: Nada é enfileirado
  Dado que o Guilherme está sem conexão
  Quando ele tenta convidar um membro
  Então nenhum convite é guardado para envio posterior

Cenário: A ação volta com a conexão
  Dado que "Aprovar cardápio" estava indisponível por falta de conexão
  Quando a conexão volta
  Então a ação fica disponível sem o Guilherme sair da tela
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ação que muda dados da família | — | and, ios, web | and, ios, web | — |
| C02 Nada é enfileirado | and, ios, web | and, ios, web | — | — |
| C03 A ação volta com a conexão | — | and, ios, web | — | — |

### RF-APP-DADOS-005 — Preferências e trabalho em andamento sem conexão

**Como** membro, **quero** que minhas preferências e o trabalho que o app já permite fazer offline valham na hora, **para** não perder o que fiz quando a rede cai.

- Origem: ADR-0042 (exceções); ADR-0038 (fila de envio, PR 14).
- Regras: `RN-APP-DADOS-006`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Preferência sem conexão
  Dado que o Guilherme está sem conexão
  Quando ele dispensa um aviso do Início ou muda a ordem da navegação
  Então a mudança vale na hora neste aparelho
  E é enviada quando a conexão volta, valendo nos outros aparelhos dele

Cenário: Conflito de preferência entre aparelhos
  Dado que o Guilherme mudou a ordem da navegação no celular sem conexão
  E depois mudou de novo no computador, com conexão
  Quando o celular volta a ter conexão
  Então vale a mudança mais recente

Cenário: Trabalho em andamento previsto em requisito
  Dado que o Guilherme registra séries de um treino em andamento sem conexão
  Então as séries ficam guardadas e são enviadas quando a conexão voltar (RN-SAU-EXECUCAO-010)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Preferência sem conexão | and, ios, web | and, ios, web | — | — |
| C02 Conflito de preferência entre aparelhos | and, ios, web | — | — | — |
| C03 Trabalho em andamento previsto em requisito | and, ios, web | — | — | — |

### RF-APP-DADOS-006 — Voltar de uma criação atualiza a tela de origem

**Como** membro, **quero** que a tela de onde saí para criar algo já mostre o que criei quando eu voltar, **para** não achar que a criação falhou.

- Origem: pedido do responsável (2026-12-14, thread do E2E caixa preta, `BL-APP-DADOS-02`): "criou um objetivo e, ao voltar da tela de criar para a lista de objetivos, a lista continuou mostrando que não havia nenhum". Primeiro round de melhorias (`DEC-520`).
- Regras: `RN-APP-DADOS-008`.
- Fluxo: `FL-APP-DADOS-03`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Criar e voltar
  Dado que o Guilherme está na lista de objetivos, que não tem nenhum objetivo
  Quando ele cria o objetivo "Correr 5 km" e volta para a lista
  Então a lista mostra "Correr 5 km" assim que ele volta, sem puxar para atualizar
  E o estado vazio não aparece

Cenário: A lista já tinha itens
  Dado que a lista de membros de Família tem 4 pessoas
  Quando o Guilherme adiciona a Bia e volta para Família
  Então a Bia aparece no lugar dela na lista, sem a tela piscar nem a rolagem pular

Cenário: Voltar sem criar
  Dado que o Guilherme abriu "Novo objetivo" a partir da lista de objetivos
  Quando ele cancela e volta
  Então a lista fica como estava, sem buscar de novo

Cenário: O serviço ainda não mostra o item novo
  Dado que o serviço confirmou a criação do objetivo, mas a leitura ainda não tem o item (projeção atrasada)
  Quando o Guilherme volta para a lista
  Então o objetivo novo aparece mesmo assim, com os dados que ele acabou de salvar
  E a lista se acerta sozinha quando a leitura alcança

Cenário: Criação feita por outro caminho
  Dado que o Guilherme criou uma receita pelo assistente
  Quando ele abre a lista de receitas
  Então a receita aparece (RN-APP-DADOS-001: a tela abre e atualiza sozinha)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Criar e voltar | and, ios, web | and, ios, web | — | and, ios, web | — |
| C02 A lista já tinha itens | and, ios, web | and, ios, web | and, ios, web | — | — |
| C03 Voltar sem criar | and, ios, web | — | — | — | — |
| C04 O serviço ainda não mostra o item novo | and, ios, web | and, ios, web | — | — | — |
| C05 Criação feita por outro caminho | — | and, ios, web | — | — | volta ao E2E quando o Assistente for lançado em dev |
