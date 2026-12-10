---
id: ADR-0040
status: aprovado
deriva_de: [ADR-0039, 10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-10-r03/resumo.md, RNF-PRIV-002, RNF-PRIV-003, RNF-PRIV-004, RNF-PRIV-008, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino (RF-SAU-EXECUCAO-004, RN-SAU-EXECUCAO-005), 05-design/telas/3-aprovado/saude-e-exercicios/ExecucaoTreino]
afeta: [app-android, app-ios, codigo/apps/app-android, codigo/apps/app-ios]
atualizado: 2026-12-10
aprovado_em: 2026-12-10   # revisão holística (03-saude-e-exercicios)
---

# ADR-0040 — Privacidade do treino em segundo plano: permissão mínima no Android e conteúdo mínimo na tela de bloqueio

## Contexto

- O responsável aprovou o [ADR-0039](0039-execucao-em-segundo-plano-nos-apps.md) na revisão r03 do módulo 03 (2026-12-10) e pediu a revisão de privacidade que o próprio ADR deixava em aberto (pergunta 1): o texto antes do pedido de `ACTIVITY_RECOGNITION`.
- Um ADR aprovado não é editado. Este ADR guarda o resultado da revisão e **substitui** a parte de permissões do Android do ADR-0039 (seção 3, "Permissões" e "Sem `ACTIVITY_RECOGNITION`"). O resto do ADR-0039 continua valendo.
- No Android 14 ou mais novo, o serviço em primeiro plano do tipo `health` exige, além de `FOREGROUND_SERVICE_HEALTH`, **uma** destas condições: declarar `HIGH_SAMPLING_RATE_SENSORS` no manifesto, ou ter concedida uma permissão de tempo de execução como `ACTIVITY_RECOGNITION`, `READ_HEART_RATE` ou `BODY_SENSORS` ([Android, tipos de serviço em primeiro plano](https://developer.android.com/develop/background-work/services/fgs/service-types)).
- O app não lê sensores, passos nem reconhecimento de atividade. A permissão serve só para o tipo de serviço.
- A Live Activity, a Dynamic Island e a notificação fixa aparecem com o aparelho bloqueado, e o treino é dado de saúde (`RNF-PRIV-002`).

## Decisão

### 1. Android: `HIGH_SAMPLING_RATE_SENSORS` no lugar de `ACTIVITY_RECOGNITION`

- O manifesto declara `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_HEALTH` e **`HIGH_SAMPLING_RATE_SENSORS`**. Essa permissão é concedida na instalação, não abre pedido na tela e não dá acesso a dados da pessoa (`RNF-PRIV-004`).
- `ACTIVITY_RECOGNITION` **não é pedida**.
- Em tempo de execução, só `POST_NOTIFICATIONS` (Android 13 ou mais novo), na primeira sessão guiada.
- **Sem `POST_NOTIFICATIONS`:** o worker continua em primeiro plano, mas o sistema esconde a notificação fixa da gaveta. O aviso do fim do descanso fica só dentro do app, como em `RN-SAU-EXECUCAO-005`.

### 2. Conteúdo mínimo fora do app

- A Live Activity, a Dynamic Island e a notificação fixa mostram só o nome do treino, o exercício, a série ("Série 2 de 4") e o tempo de descanso. Não mostram cargas, repetições feitas, recordes, medidas corporais nem objetivos.
- Quando o responsável conduz o treino do dependente no próprio aparelho, o conteúdo fora do app não mostra o nome do dependente: aparece "Treino em andamento" (`RNF-PRIV-003`).
- No Android, a notificação fixa usa `VISIBILITY_PRIVATE`, com uma versão pública ("Treino em andamento" e o cronômetro) para quem esconde conteúdo sensível na tela de bloqueio.
- Tudo é montado no aparelho, a partir da sessão local (ADR-0038). Não há push do servidor nem atualização remota da Live Activity, e esse conteúdo não vai para telemetria (`RNF-PRIV-008`).

### 3. Explicação antes do pedido

- Vale a folha já aprovada da tela `ExecucaoTreino` (estado `permissao`), mostrada uma vez, antes do pedido do sistema: "Quer um aviso quando o descanso acabar?", com o exemplo do que aparece ("Descanso acabou: série 2 de Pullover com halter"), a frase de que dá para mudar depois e os botões "Continuar" e "Agora não".
- A revisão considerou esse texto adequado: diz a finalidade, mostra que o conteúdo é só exercício e série, e recusar é tão fácil quanto aceitar. Como `ACTIVITY_RECOGNITION` saiu, não há segundo pedido.

### 4. Loja

- **Google Play:** declarar o tipo `health` em *Política > Conteúdo do app*, com o caso de uso de treino em andamento, o impacto de uma interrupção e um vídeo da pessoa começando uma sessão guiada ([Google Play, requisitos de serviço em primeiro plano](https://support.google.com/googleplay/android-developer/answer/13392821)). A declaração explica que `HIGH_SAMPLING_RATE_SENSORS` existe só pelo tipo `health`.
- **Segurança dos dados (Play) e rótulo de privacidade (App Store):** nenhum tipo de dado novo, porque essas permissões não coletam nada.

## Alternativas consideradas

- **`ACTIVITY_RECOGNITION` (ADR-0039):** abre um pedido sobre "atividade física" que assusta e dá acesso a dados que o app não usa. Foi trocada.
- **`READ_HEART_RATE` ou `BODY_SENSORS`:** pedem acesso a dados de saúde que o app não usa.
- **Mostrar cargas e o nome do membro na tela de bloqueio:** mais informação durante o treino, mas expõe dado de saúde e o nome de criança com o aparelho bloqueado.

## Consequências

- **Positivas:** no Android, um pedido a menos na primeira sessão; nenhuma permissão com acesso a dados da pessoa; o conteúdo fora do app é o mesmo nas duas plataformas.
- **Negativas:** `HIGH_SAMPLING_RATE_SENSORS` aparece na lista de permissões do app sem uso de sensores, e a análise da loja pode questionar. Se a loja recusar, volta `ACTIVITY_RECOGNITION`, com a mesma folha de explicação e um segundo pedido.
- **Validação jurídica:** continua adiada (PQ-050, PQ-054). Esta revisão é técnica e segue o desenho conservador de `RNF-PRIV-001` a `RNF-PRIV-004`.

## Perguntas em aberto

Nenhuma.
