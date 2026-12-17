---
id: ADR-0039
status: aprovado
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/README.md (SAU-P-20 e SAU-P-24, revisões r01 e r02 de 2026-12-09), RN-SAU-EXECUCAO-005, RN-SAU-EXECUCAO-010, RN-SAU-EXECUCAO-013, RNF-DISP-007, ADR-0022, ADR-0031, ADR-0038, 05-design/design-system/sons]
afeta: [app-android, app-ios, codigo/apps/app-android, codigo/apps/app-ios]
atualizado: 2026-12-16
aprovado_em: 2026-12-10   # revisão holística (03-saude-e-exercicios)
---

# ADR-0039 — Execução em segundo plano nos apps mobile: Live Activity no iOS, worker em primeiro plano com notificação fixa no Android

> **Revisto em 2026-12-10 (decisão do responsável na revisão r02 do módulo 03):** no iOS, a sessão em andamento usa **Live Activity**. No Android, ela usa um **worker do WorkManager promovido a primeiro plano**, com uma **notificação fixa** que reproduz o comportamento da Live Activity. O **web-app fica fora** deste ADR: só os apps mobile executam em segundo plano. A versão anterior agendava só notificações locais, sem serviço; ela foi rejeitada.

> **Mudança proposta em 2026-12-16 (DEC-525, DEC-528; rodada da etapa B do módulo 03, a reaprovar):** (1) no **Android**, o worker toca o som com `USAGE_MEDIA`, no volume de mídia, também no modo silencioso, abaixando a música, e a notificação do canal "Descanso do treino" passa a só vibrar. (2) No **iOS**, com o app aberto nada muda (`.playback` já toca no silencioso); em segundo plano o som continua o da notificação, que o sistema cala no modo silencioso (`SAU-P-29`). (3) A Live Activity e a notificação fixa ganham "Pausar" e "Retomar" e o estado "Em pausa"; pausar cancela o aviso do fim, e retomar o agenda de novo. (4) A opção "Som do fim do descanso" fica guardada no aparelho.

## Contexto

- Na revisão r01 do módulo 03 (2026-12-09), o responsável aprovou a `SAU-P-24` e pediu um ADR sobre **como cada app trata a execução em segundo plano**.
- O caso que puxa a decisão é o treino guiado:
  - o descanso avisa quando acaba, mesmo com o app em segundo plano (`RN-SAU-EXECUCAO-005`);
  - o aviso é o som de três pulsos nos últimos 3 s, num canal separado do de música (`RN-SAU-EXECUCAO-013`, [`sons`](../../../05-design/design-system/sons/README.md));
  - as séries feitas sem rede são enviadas quando a rede volta (`RN-SAU-EXECUCAO-010`, ADR-0038).
- Na revisão r02, o responsável pediu que a pessoa **veja a sessão e o descanso fora do app**, no mesmo padrão nas duas plataformas: Live Activity no iOS e notificação fixa no Android.
- Os sistemas limitam o trabalho em segundo plano:
  - o iOS suspende o app pouco depois que ele sai da tela;
  - o Android 14 ou mais novo exige um **tipo** para todo serviço em primeiro plano, e o tipo `health`, o indicado para apps de exercício, exige uma permissão de execução.
- **Fonte:** [Android, tipos de serviço em primeiro plano](https://developer.android.com/develop/background-work/services/fgs/service-types) e [workers de longa duração](https://developer.android.com/guide/background/persistent/how-to/long-running).

## Decisão

### 1. Princípio: o tempo é um instante guardado, a apresentação é do sistema

- O descanso é um **instante de término** gravado na sessão local (ADR-0038). Ele não é uma contagem feita pelo app.
- Tela, Live Activity e notificação fixa calculam o tempo restante a partir desse instante.
- Se o processo morrer, nada se perde: ao voltar, o app recalcula a partir do instante.

### 2. iOS: Live Activity

- **Quando:** a sessão guiada abre uma **Live Activity** (ActivityKit) ao começar e a encerra ao concluir ou descartar.
- **O que mostra**, na tela de bloqueio e na Dynamic Island:
  - o nome do treino;
  - o exercício e a série atuais;
  - durante o descanso, a contagem regressiva com `Text(timerInterval:)`, calculada pelo sistema sem acordar o app.
- **Ações:** "Pular descanso" e "+15 s" por *App Intents* (`LiveActivityIntent`), que atualizam o instante de término sem abrir o app.
- **Aviso do fim:** notificação local agendada para o término menos 3 s (`UNTimeIntervalNotificationTrigger`) com `UNNotificationSound(named: "rest-countdown.wav")`. Ajustar o tempo ou pular o descanso reagenda ou cancela o aviso. Com o app aberto, o som é tocado em `AVAudioSession` `.playback` com `.mixWithOthers` + `.duckOthers`.
- **Envio da fila:** ao voltar ao primeiro plano e por `BGAppRefreshTask` (`BGTaskScheduler`), sem garantia de horário.
- **Permissões:**
  - autorização de notificação, pedida na primeira sessão guiada;
  - Live Activities, que a pessoa pode desligar nos Ajustes; sem elas, fica só o aviso.

### 3. Android: worker do WorkManager em primeiro plano, com notificação fixa

- **Quando:** ao começar a sessão guiada, com o app visível, o app enfileira um **worker de longa duração** do WorkManager (`CoroutineWorker`). O worker chama `setForeground(ForegroundInfo(...))` e vira um serviço em primeiro plano do tipo **`health`**, que vale para apps de exercício. O worker termina ao concluir ou descartar a sessão. Se a sessão ficar 6 horas sem atividade, ele também termina, e vale `RN-SAU-EXECUCAO-010`.
- **Notificação fixa** (*ongoing*), que reproduz a Live Activity:
  - fica no canal "Treino em andamento", silencioso;
  - mostra o treino, o exercício e a série atuais;
  - no descanso, mostra o cronômetro regressivo do sistema (`setUsesChronometer(true)` + `setChronometerCountDown(true)`);
  - tem as ações "Pular descanso" e "+15 s";
  - no Android 16 ou mais novo, usa o estilo de notificação de progresso (*Live Updates*), quando disponível.
- **Aviso do fim:** o próprio worker dispara, quando faltam 3 s, a notificação do **canal "Descanso do treino"**, com o som `rest-countdown.wav` (`AudioAttributes` `USAGE_ASSISTANCE_SONIFICATION`) e vibração. Como o processo está em primeiro plano, não é preciso alarme exato.
- **Envio da fila:** um `WorkManager` comum, com restrição de rede e *backoff* exponencial (ADR-0038).
- **Permissões:**
  - `FOREGROUND_SERVICE` e `FOREGROUND_SERVICE_HEALTH` no manifesto;
  - em tempo de execução, `POST_NOTIFICATIONS` e **`ACTIVITY_RECOGNITION`**, que o tipo `health` exige. As duas são pedidas na primeira sessão guiada, com uma explicação antes do pedido do sistema ("Para mostrar o treino e o descanso fora do app").
- **Sem `ACTIVITY_RECOGNITION`:** não há serviço em primeiro plano. O app agenda só a notificação do fim do descanso (`AlarmManager.setAndAllowWhileIdle`, que pode atrasar alguns segundos) e mostra uma notificação simples com o cronômetro, sem garantia de que o processo continue vivo.

### 4. Fora deste ADR

- **web-app:** não executa em segundo plano. O aviso do descanso é só dentro do app, com a aba aberta (`RN-SAU-EXECUCAO-005`).
- **Proibido:**
  - áudio silencioso para manter o app vivo;
  - *background modes* do iOS que não se aplicam (`audio`, `location`);
  - push do servidor para o timer.

### 5. Onde fica o código

- **Android:**
  - `:core:notifications`, módulo técnico novo, que entra em `09-modulos-e-camadas`, com os canais e o estilo da notificação fixa;
  - `:feature:workouts`, com o worker da sessão e as regras do descanso;
  - `:core:storage`, com a fila de envio.
- **iOS:**
  - `MFPNotifications`, target novo em `Packages/Core`;
  - `MFPFeatureWorkouts`, com os atributos da Live Activity;
  - um *widget extension* do app com a apresentação da Live Activity.

## Alternativas consideradas

- **Só notificações agendadas, sem serviço (versão anterior deste ADR):** gasta menos bateria, mas não dá a experiência de Live Activity no Android. Foi rejeitada na revisão r02.
- **Serviço em primeiro plano próprio em vez de WorkManager (Android):** dá o mesmo resultado, mas o WorkManager já cuida de reinício, restrições e testes. Foi a escolha do responsável.
- **Tipo `specialUse` ou `shortService`:** o `specialUse` passa por análise da loja, e o `shortService` tem limite de cerca de 3 minutos. O `health` é o tipo previsto para exercício.

## Consequências

- **Positivas:**
  - A pessoa acompanha o treino e o descanso sem abrir o app, com o mesmo padrão nas duas plataformas.
  - No Android, o aviso não depende de alarme exato.
- **Negativas:**
  - No Android, mais uma permissão (`ACTIVITY_RECOGNITION`), que precisa de explicação clara.
  - O serviço em primeiro plano gasta mais bateria durante a sessão.
  - No iOS, é preciso um *widget extension* a mais no projeto (XcodeGen).
- **Requisitos:** `RN-SAU-EXECUCAO-005` passa a citar a Live Activity e a notificação fixa; o web-app fica de fora.

## Perguntas em aberto

1. O texto da explicação antes do pedido de `ACTIVITY_RECOGNITION` precisa de revisão de privacidade (`privacidade-e-conformidade`), por ser permissão ligada a dados de atividade física. O app não lê dados de atividade; a permissão serve só para o tipo de serviço.
