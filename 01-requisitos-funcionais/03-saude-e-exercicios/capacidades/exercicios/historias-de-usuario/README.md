---
id: HU-SAU-EXERCICIO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios]
afeta: [app-android, app-ios, web-app, servico-saude]
atualizado: 2026-12-27
---

# historias-de-usuario — exercicios

Histórico e recordes são dado de saúde: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. Tela em rascunho: [`BibliotecaExercicios`](../../../../../05-design/telas/3-aprovado/saude-e-exercicios/BibliotecaExercicios/README.md).

### RF-SAU-EXERCICIO-001 — Buscar e filtrar exercícios da biblioteca

**Como** membro adulto, **quero** buscar exercícios por nome e filtrar por grupo muscular e equipamento, **para** montar e ajustar meus treinos rápido.

- Origem: pedido (2026-12-09); pedido de 2026-12-15 (primeira rodada de feedbacks, EXR-01: filtros recolhidos). Regras: `RN-SAU-EXERCICIO-001`, `-002`, `-004`. Fluxo: `FL-SAU-EXERCICIO-01`.

```gherkin
Cenário: Buscar por nome
  Quando o usuário digita "remada"
  Então vê os exercícios com "remada" no nome ou num sinônimo, base e personalizados da família
  E eles aparecem por relevância (RN-SAU-EXERCICIO-004): os que começam com "remada" antes dos que só a têm no meio do nome

Cenário: Filtrar por grupo muscular e equipamento
  Quando escolhe "Costas" e "Halteres"
  Então vê só os exercícios com costas como grupo primário ou secundário e equipamento halteres
  E os filtros ativos aparecem como Chips removíveis

Cenário: Busca no idioma do app
  Dado que o app está em en-US
  Quando o usuário busca "row"
  Então vê os mesmos exercícios base, com os nomes em inglês

Cenário: Nada encontrado
  Quando a busca não acha nada
  Então vê "Nenhum exercício com esse nome" e a ação "Criar exercício da família" com o nome já preenchido

Cenário: Escolher vários para o treino
  Dado que o usuário chegou pela ação "Adicionar exercício" de um treino
  Quando marca três exercícios e toca em "Adicionar 3"
  Então os três entram no fim do treino com 3 séries e o descanso padrão

Cenário: Buscar com erro de digitação
  Quando o usuário digita "agachameto", com uma letra a menos
  Então vê os exercícios de agachamento, com "Agachamento livre" entre os três primeiros

Cenário: Filtros recolhidos (pedido de 2026-12-15, EXR-01)
  Quando o usuário abre "Adicionar exercício"
  Então os filtros ficam recolhidos atrás do botão "Filtros", ao lado da busca
  E tocar nele abre os grupos musculares e os equipamentos
  E, fechados, só os filtros escolhidos aparecem abaixo da busca, cada um como um Chip com "×" para tirá-lo
  E o botão mostra quantos filtros estão ativos, como em "Filtros, 2 ativos"

Cenário: Buscar com o celular deitado (decidido em 2026-12-31, SAU-P-48)
  Dado o celular deitado, com o teclado aberto na busca
  Quando o usuário digita "remada"
  Então o primeiro resultado aparece inteiro logo abaixo do campo
  E o título, "Filtros" e "Criar exercício da família" voltam quando o teclado fecha
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Buscar por nome | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Filtrar por grupo muscular e equipamento | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Busca no idioma do app | — | and, ios, web | and, ios, web | and, ios, web |
| C04 Nada encontrado | — | and, ios, web | and, ios, web | and, ios, web |
| C05 Escolher vários para o treino | — | and, ios, web | — | and, ios, web |
| C06 Buscar com erro de digitação | sau | and, ios, web | — | — |
| C07 Filtros recolhidos (pedido de 2026-12-15, EXR-01) | — | and, ios, web | and, ios, web | and, ios, web |
| C08 Buscar com o celular deitado | — | and, ios | and, ios | — |

### RF-SAU-EXERCICIO-002 — Ver exercício

**Como** membro adulto, **quero** ver como fazer um exercício e quais músculos ele trabalha, **para** executar com segurança.

- Origem: pedido (2026-12-09). Regras: `RN-SAU-EXERCICIO-001`, `-002`, `-010`.

```gherkin
Cenário: Detalhe de um exercício base
  Quando o usuário abre "Pullover com halter"
  Então vê a ilustração, os grupos musculares primários e secundários no mapa muscular, o equipamento e os passos de execução
  E vê o aviso "Este app não substitui orientação de um profissional de educação física"

Cenário: Atalho para o histórico
  Dado que o membro já fez o exercício
  Então o detalhe mostra o último registro e o 1RM estimado, com o link "Ver histórico"

Cenário: Como o tempo é contado (proposta, 2026-12-24)
  Quando o usuário abre "Prancha"
  Então a ficha diz "Tempo com contagem regressiva"
  E a de "Corrida" diz "Distância e tempo (cronômetro)"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Detalhe de um exercício base | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Atalho para o histórico | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C03 Como o tempo é contado (proposta, 2026-12-24) | sau | and, ios, web | — | and, ios, web |

### RF-SAU-EXERCICIO-003 — Criar exercício personalizado da família

**Como** membro adulto, **quero** criar um exercício que não está na biblioteca, **para** registrar o que faço de verdade.

- Origem: pedido (2026-12-09); pedido de 2026-12-15 (primeira rodada de feedbacks, EXR-02: atalho na busca). Regras: `RN-SAU-EXERCICIO-002`, `-003`, `-010`.

```gherkin
Cenário: Criar
  Quando o usuário cria "Subida no caixote com mochila" com grupo primário "Pernas", equipamento "Outro" e registro "carga e repetições"
  Então o exercício fica disponível para todos os membros da família, marcado "Da família"

Cenário: Campos mínimos
  Quando tenta salvar sem nome ou sem tipo de registro
  Então o app destaca os campos e nada é salvo

Cenário: Sem grupo muscular
  Quando o usuário não informa grupo muscular
  Então o exercício é salvo e não aparece no mapa muscular do resumo

Cenário: Atalho na busca (pedido de 2026-12-15, EXR-02)
  Dado que o usuário está em "Adicionar exercício"
  Então ao lado do botão "Filtros" há o botão "Criar exercício da família", com a dica "Não achou? Crie um exercício da família."
  E tocar nele abre a criação com o texto da busca já como nome

Cenário: Exercício por tempo (proposta, 2026-12-24)
  Quando o usuário cria "Cadeirinha na parede" com registro "Tempo com contagem regressiva"
  Então, no treino, a série da "Cadeirinha na parede" conta para baixo a partir do alvo (RF-SAU-EXECUCAO-016)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Criar | agente, sau | and, ios, web | — | and, ios, web |
| C02 Campos mínimos | sau | and, ios, web | — | and, ios, web |
| C03 Sem grupo muscular | — | and, ios, web | and, ios, web | web |
| C04 Atalho na busca (pedido de 2026-12-15, EXR-02) | — | and, ios, web | and, ios, web | and, ios, web |
| C05 Exercício por tempo (proposta, 2026-12-24) | agente, sau | and, ios, web | and, ios, web | and, ios, web |

### RF-SAU-EXERCICIO-004 — Editar e excluir exercício personalizado

**Como** adulto da família, **quero** corrigir ou apagar um exercício personalizado, **para** manter a biblioteca da família arrumada.

- Origem: derivado. Regras: `RN-SAU-EXERCICIO-003`, `-005`.

```gherkin
Cenário: Editar
  Quando o adulto renomeia o exercício personalizado
  Então os treinos que o usam mostram o nome novo
  E as sessões já registradas mantêm o nome de quando foram feitas (RN-SAU-TREINO-006)

Cenário: Excluir em uso
  Dado que o exercício está em 2 treinos da família
  Quando o adulto pede para excluir
  Então a confirmação simples diz "Ele sai de 2 treinos. As sessões já registradas ficam."

Cenário: Exercício base não é editável
  Então exercícios base não oferecem editar nem excluir; o usuário pode "Duplicar como exercício da família"

Cenário: Excluir o único exercício de um treino
  Dado que "Subida no caixote" é o único exercício de um treino da família
  Quando o adulto confirma a exclusão
  Então nada é excluído, e o app diz "“Subida no caixote” é o único exercício de um treino. Edite ou exclua esse treino antes."
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Editar | agente, sau | and, ios, web | — | and, ios, web |
| C02 Excluir em uso | sau | and, ios, web | — | and, ios, web |
| C03 Exercício base não é editável | sau | and, ios, web | — | and, ios, web |
| C04 Excluir o único exercício de um treino | sau | and, ios, web | — | — |

### RF-SAU-EXERCICIO-005 — Ver o histórico do exercício de um membro

**Como** membro adulto, **quero** ver as cargas e repetições que já fiz num exercício e um gráfico da evolução, **para** saber quanto aumentar.

- Origem: pedido (2026-12-09; referência: gráfico do exercício e "1RM: 40"). Regras: `RN-SAU-EXERCICIO-006`, `RN-SAU-TREINO-002`.

```gherkin
Cenário: Histórico
  Dado que Guilherme fez "Pullover com halter" em 6 sessões
  Quando abre o histórico do exercício
  Então vê cada sessão com data e séries (carga × repetições)
  E vê um gráfico do 1RM estimado por sessão, com a opção de mostrar a maior carga ou o volume

Cenário: Durante a execução
  Dado uma sessão guiada em andamento
  Quando o usuário toca em "Histórico" no exercício atual
  Então vê a última sessão desse exercício sem sair da execução

Cenário: Histórico de outro membro
  Dado que Marina é adulta da família
  Então Guilherme vê o histórico de Marina no mesmo exercício (PQ-028)
  E um dependente com conta vê só o próprio
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Histórico | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Durante a execução | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Histórico de outro membro | agente, sau | and, ios, web | and, ios, web | and, ios, web |

### RF-SAU-EXERCICIO-006 — Recordes pessoais por exercício

**Como** membro, **quero** saber quando bati um recorde, **para** comemorar a evolução.

- Origem: pedido (2026-12-09; referência: "Records" no resumo). Regras: `RN-SAU-EXERCICIO-007`.

```gherkin
Cenário: Recorde na sessão
  Dado que a maior carga de Marina no agachamento era 60 kg
  Quando ela conclui uma série com 62,5 kg
  Então a série ganha o selo "Recorde" e o resumo conta 1 recorde

Cenário: Lista de recordes
  Quando o usuário abre os recordes do exercício
  Então vê maior carga, maior 1RM estimado, mais repetições numa série e maior volume numa sessão, cada um com a data

Cenário: Primeira vez não é recorde
  Dado que é a primeira sessão do exercício
  Então nenhuma série recebe o selo de recorde
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Recorde na sessão | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Lista de recordes | sau | and, ios, web | and, ios, web | and, ios, web |
| C03 Primeira vez não é recorde | sau | and, ios, web | and, ios, web | and, ios, web |


### RF-SAU-EXERCICIO-007 — Vídeo de execução do exercício

**Como** membro adulto, **quero** guardar no exercício o link de um vídeo do YouTube que mostra a execução, **para** a família revê-lo na hora de treinar.

- Origem: pedido de 2026-12-15 (primeira rodada de feedbacks, TRE-14; decidido: vale para os exercícios da base e os da família, e o link só é visto e editado pela família). Regras: `RN-SAU-EXERCICIO-003`, `-009`.

```gherkin
Cenário: Adicionar o vídeo
  Quando "Guilherme" abre "Pullover com halter" e escolhe "Adicionar vídeo"
  E cola "https://youtu.be/abc123XYZ_0"
  Então o detalhe mostra "Vídeo da família" com o link e quem o adicionou

Cenário: Só a família vê
  Dado que a família do Guilherme guardou um vídeo no "Pullover com halter", que é um exercício da base
  Então outra família que abre o mesmo exercício não vê o vídeo

Cenário: Link que não é do YouTube
  Quando o usuário cola "https://example.com/video"
  Então o app diz "Use um link do YouTube." e nada é salvo

Cenário: Abrir o vídeo
  Quando o usuário toca em "Ver vídeo"
  Então o vídeo abre no app do YouTube ou no navegador, fora do app
  E o app não carrega nada do YouTube antes do toque (RNF-PRIV-004)

Cenário: Trocar ou tirar o vídeo
  Quando um adulto da família escolhe "Trocar vídeo" ou "Tirar vídeo"
  Então o link muda ou some para toda a família

Cenário: Na execução
  Dado que o exercício tem vídeo da família
  Quando o usuário toca no nome do exercício durante o treino
  Então o detalhe do exercício abre com "Ver vídeo", e os relógios continuam (RF-SAU-EXERCICIO-002)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Adicionar o vídeo | agente, sau | and, ios, web | and, ios, web | and, ios, web |
| C02 Só a família vê | sau | — | — | — |
| C03 Link que não é do YouTube | sau | and, ios, web | — | — |
| C04 Abrir o vídeo | — | and, ios, web | — | — |
| C05 Trocar ou tirar o vídeo | sau | and, ios, web | — | and, ios, web |
| C06 Na execução | — | and, ios, web | — | — |
