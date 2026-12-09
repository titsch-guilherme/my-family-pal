---
id: ADR-0039
status: proposto
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/README.md (SAU-P-20 e SAU-P-24, revisão r01 de 2026-12-09), RN-SAU-EXECUCAO-005, RN-SAU-EXECUCAO-010, RN-SAU-EXECUCAO-013, RNF-DISP-007, ADR-0022, ADR-0031, ADR-0038, 05-design/design-system/sons]
afeta: [app-android, app-ios, web-app, codigo/apps/app-android, codigo/apps/app-ios, codigo/apps/web-app]
atualizado: 2026-12-09
---

# ADR-0039 — Execução em segundo plano nos apps: o timer não roda em segundo plano, o aviso é agendado

## Contexto

- Na revisão r01 do módulo 03 (2026-12-09), o responsável aprovou a `SAU-P-24` e pediu um ADR sobre **como cada app trata a execução em segundo plano**.
- O caso que puxa a decisão é o treino guiado:
  - o descanso precisa avisar quando acaba, mesmo com o app em segundo plano (`RN-SAU-EXECUCAO-005`);
  - o aviso é o som de três pulsos nos últimos 3 s, num canal separado do de música (`RN-SAU-EXECUCAO-013`, [`sons`](../../../05-design/design-system/sons/README.md));
  - as séries feitas sem rede precisam ser enviadas quando a rede voltar (`RN-SAU-EXECUCAO-010`, ADR-0038).
- Os sistemas limitam o trabalho em segundo plano. O iOS suspende o app pouco depois que ele sai da tela. O Android restringe serviços em primeiro plano e alarmes exatos (a permissão `SCHEDULE_EXACT_ALARM` vem negada por padrão a partir do Android 14). O navegador desacelera os timers das abas ocultas.

## Decisão

### 1. Princípio: guardar o instante, agendar o aviso

O timer de descanso **não é um processo rodando**: é um instante de término.

1. Ao começar um descanso, o app grava o instante de término na sessão local (ADR-0038).
2. Na tela, o app calcula o tempo restante a partir desse instante.
3. Ao ir para o segundo plano, o app **agenda uma notificação local** para o término menos 3 s, com o som `rest-countdown.wav`.
4. Ao voltar, o app cancela a notificação pendente e recalcula o restante.

Ajustar o tempo (±15 s) ou pular o descanso reagenda ou cancela a notificação. Nenhum app mantém serviço, *background task* ou áudio silencioso só para contar o tempo.

### 2. Por plataforma

| Necessidade | Android | iOS | web-app |
|---|---|---|---|
| Aviso do fim do descanso com o app em segundo plano | `AlarmManager.setExactAndAllowWhileIdle` quando `canScheduleExactAlarms()`; sem a permissão, `setAndAllowWhileIdle`, que pode atrasar alguns segundos. O alarme dispara a notificação no **canal "Descanso do treino"**, com o som próprio | `UNUserNotificationCenter` com `UNTimeIntervalNotificationTrigger` e `UNNotificationSound(named: "rest-countdown.wav")` | Sem aviso fora do app nesta fase; só o aviso dentro do app |
| Contagem visível fora do app | Notificação contínua da sessão com cronômetro regressivo do sistema (`setUsesChronometer(true)` + `setChronometerCountDown(true)`), sem serviço | Live Activity (ActivityKit) com `Text(timerInterval:)` na tela de bloqueio e na Dynamic Island, enquanto houver sessão em andamento (pergunta 2) | Título da aba com o tempo restante |
| Som com o app aberto | `AudioAttributes` `USAGE_ASSISTANCE_SONIFICATION` com foco transitório e abaixamento | `AVAudioSession` `.playback` com `.mixWithOthers` + `.duckOthers`, ativada só durante o som | `AudioContext` |
| Envio da fila (escritas sem rede) | `WorkManager` com restrição de rede e *backoff* exponencial; também ao voltar ao primeiro plano | Ao voltar ao primeiro plano e por `BGAppRefreshTask` (`BGTaskScheduler`), sem garantia de horário | Evento `online` e ao voltar à aba |
| Permissão | `POST_NOTIFICATIONS` pedida na primeira sessão guiada (`RN-SAU-EXECUCAO-005`). Alarme exato: o app **não** pede `SCHEDULE_EXACT_ALARM` nem `USE_EXACT_ALARM` nesta fase (pergunta 1) | Autorização de notificação pedida na primeira sessão guiada | — |

### 3. O que fica proibido

- Serviço em primeiro plano só para o timer.
- Áudio silencioso para manter o app vivo.
- *Background modes* do iOS que não se aplicam (`audio`, `location`).
- Notificação remota (push) para o timer: o timer é local; o push serve para outros fins (`03-arquitetura/01-sistema/06-integracoes`).

### 4. Onde fica o código

- **Android:**
  - `:core:notifications`, um módulo técnico novo que entra em `09-modulos-e-camadas`, com os canais de notificação e o agendamento;
  - `:feature:workouts` (regras do descanso);
  - `:core:storage` (fila de envio e `WorkManager`).
- **iOS:**
  - `MFPNotifications`, um target novo em `Packages/Core`;
  - `MFPFeatureWorkouts`, com a Live Activity num *widget extension* do app.
- **Web:** módulo de treinos do web-app.

## Alternativas consideradas

- **Serviço em primeiro plano durante toda a sessão (Android):** mantém a contagem exata, mas exige um tipo de serviço que se aplique. `health` pede permissões de sensores ou de reconhecimento de atividade que o app não usa, e `shortService` tem limite de poucos minutos. Ficou de fora.
- **Pedir `SCHEDULE_EXACT_ALARM`:** dá precisão, mas leva a pessoa às configurações do sistema, e a loja restringe o uso a apps de alarme e calendário. Fica como pergunta 1.
- **Push do servidor no fim do descanso:** depende de rede, que é justamente o que falta na academia.

## Consequências

- **Positivas:**
  - Consumo de bateria mínimo.
  - Nenhuma permissão sensível nova.
  - O mesmo desenho nas três plataformas.
- **Negativas:**
  - No Android sem alarme exato, o aviso pode atrasar alguns segundos em modo de economia. O cronômetro da notificação mostra o tempo certo mesmo assim.
  - No web, não há aviso com a aba fechada.
- **Requisitos:** `RN-SAU-EXECUCAO-005` e `-013` já descrevem o comportamento; este ADR só diz como.

## Perguntas em aberto

1. O atraso possível do aviso no Android, sem alarme exato, é aceitável? Se não for, avaliar o pedido de `SCHEDULE_EXACT_ALARM` com explicação antes.
2. A Live Activity entra na primeira versão do iOS ou depois?
3. O web-app terá notificações do navegador (Notification API + service worker) numa fase futura?
