---
id: DS-SONS
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/README.md, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-26
---

# Sons

Sons próprios do My Family Pal. **Rascunho.** O app só toca som quando um requisito pede, e sempre respeita o volume e o modo silencioso do aparelho. Nenhum som de terceiros.

## Catálogo

| Arquivo | Uso | Requisito |
|---|---|---|
| [`rest-countdown.wav`](rest-countdown.wav) | Fim do descanso na execução guiada do treino, som **Clássico** (o padrão) | `RN-SAU-EXECUCAO-013` (decidido em 2026-12-09, SAU-P-20; sinal final na r29) |
| [`rest-countdown-grave.wav`](rest-countdown-grave.wav) | O mesmo, som **Grave**, escolhido em Preferências | `RN-SAU-EXECUCAO-013`, `RF-SAU-EXECUCAO-014` (r29) |

## `rest-countdown.wav`

- **Forma:** os dois sons têm **4,0 s** e a mesma forma (pedido do Guilherme em 2026-12-19, revisão r29): três pulsos curtos de aviso com **1 s de intervalo**, em 0,0 s, 1,0 s e 2,0 s, com ataque de 8 ms e queda de 60 ms, e um **sinal de descanso completo** de 900 ms em 3,0 s, com queda suave. O app começa a tocar quando faltam 3 s, então o sinal longo cai no fim do descanso.
  - **Clássico** (`rest-countdown.wav`, padrão): pulsos de 160 ms em **880 Hz** com um harmônico leve, o som da r01, e o sinal final também em 880 Hz.
  - **Grave** (`rest-countdown-grave.wav`): pulsos de 150 ms em **523 Hz** (dó 5) e o sinal final em **659 Hz** (mi 5).
- **Transição:** o `rest-countdown.wav` deste diretório ainda é o da r01 (3,0 s, sem o sinal final), porque o app do iPhone o empacota direto daqui. Ele é trocado pelo de 4,0 s no PR do som do iPhone.
- **Formato:** WAV PCM linear, 16 bits, mono, 44,1 kHz. Serve direto como som de notificação local no iOS (que aceita até 30 s em WAV, AIFF ou CAF) e no Android (canal de notificação com som próprio). Para o web, a mesma fonte pode ser convertida em build.
- **Canal de áudio:** **separado do canal de música** (pedido do responsável). A música ou o podcast da pessoa **não para**: no máximo abaixa durante o som.

| Plataforma | Como tocar |
|---|---|
| Android | App aberto: `AudioAttributes` com `USAGE_ASSISTANCE_SONIFICATION` e foco transitório com abaixamento (`AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK`). App em segundo plano: o worker em primeiro plano da sessão (ADR-0039) dispara, a 3 s do fim, a notificação do **canal próprio** "Descanso do treino", com este som e vibração, separado dos canais de lembretes |
| iOS | App aberto: `AVAudioSession` com a categoria `.playback` e as opções `.mixWithOthers` e `.duckOthers`, ativada só durante o som. App em segundo plano: notificação local agendada para o fim do descanso menos 3 s, com `UNNotificationSound(named:)` com o arquivo do som escolhido (`rest-countdown.wav` ou `rest-countdown-grave.wav`) |
| Web | `AudioContext` tocando o arquivo, só com a aba aberta: o web-app não executa em segundo plano (ADR-0039) |

A execução em segundo plano de cada app está no [ADR-0039](../../../03-arquitetura/01-sistema/02-decisoes-adr/0039-execucao-em-segundo-plano-nos-apps.md).

## Acessibilidade

- O som nunca é o único aviso: há também vibração (conforme o aparelho), a mudança na tela e o anúncio ao leitor de tela (`RN-SAU-EXECUCAO-005`).
- O Clássico fica na faixa média (880 Hz). Quem o acha agudo escolhe o Grave (523 Hz e 659 Hz) em Preferências.

## Como o arquivo foi gerado

Síntese simples em Python, sem amostras externas (em 2026-12-09, na revisão r01 do módulo 03; refeito em 2026-12-19, revisão r29, com o script [`gerar_rest_countdown.py`](gerar_rest_countdown.py)). Para mudar a forma do som, altere esta seção e gere o arquivo de novo; o requisito descreve o comportamento, não o arquivo.
