---
id: DS-SONS
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/README.md, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-09
---

# Sons

Sons próprios do My Family Pal. **Rascunho.** O app só toca som quando um requisito pede, e sempre respeita o volume e o modo silencioso do aparelho. Nenhum som de terceiros.

## Catálogo

| Arquivo | Uso | Requisito |
|---|---|---|
| [`rest-countdown.wav`](rest-countdown.wav) | Fim do descanso na execução guiada do treino | `RN-SAU-EXECUCAO-013` (decidido em 2026-12-09, SAU-P-20) |

## `rest-countdown.wav`

- **Forma:** três pulsos iguais, com **1 s de intervalo**, para os **últimos 3 s** do descanso. O arquivo tem 3,0 s: pulsos em 0,0 s, 1,0 s e 2,0 s, cada um com 160 ms (tom de 880 Hz com um harmônico leve, ataque de 8 ms e queda de 60 ms). O app começa a tocar quando faltam 3 s; o fim do arquivo coincide com o fim do descanso.
- **Formato:** WAV PCM linear, 16 bits, mono, 44,1 kHz. Serve direto como som de notificação local no iOS (que aceita até 30 s em WAV, AIFF ou CAF) e no Android (canal de notificação com som próprio). Para o web, a mesma fonte pode ser convertida em build.
- **Canal de áudio:** **separado do canal de música** (pedido do responsável). A música ou o podcast da pessoa **não para**: no máximo abaixa durante o som.

| Plataforma | Como tocar |
|---|---|
| Android | App aberto: `AudioAttributes` com `USAGE_ASSISTANCE_SONIFICATION` e foco transitório com abaixamento (`AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK`). App em segundo plano: o worker em primeiro plano da sessão (ADR-0039) dispara, a 3 s do fim, a notificação do **canal próprio** "Descanso do treino", com este som e vibração, separado dos canais de lembretes |
| iOS | App aberto: `AVAudioSession` com a categoria `.playback` e as opções `.mixWithOthers` e `.duckOthers`, ativada só durante o som. App em segundo plano: notificação local agendada para o fim do descanso menos 3 s, com `UNNotificationSound(named: "rest-countdown.wav")` |
| Web | `AudioContext` tocando o arquivo, só com a aba aberta: o web-app não executa em segundo plano (ADR-0039) |

A execução em segundo plano de cada app está no [ADR-0039](../../../03-arquitetura/01-sistema/02-decisoes-adr/0039-execucao-em-segundo-plano-nos-apps.md).

## Acessibilidade

- O som nunca é o único aviso: há também vibração (conforme o aparelho), a mudança na tela e o anúncio ao leitor de tela (`RN-SAU-EXECUCAO-005`).
- Os pulsos ficam na faixa média (880 Hz), audível para a maioria das pessoas e sem agudos estridentes.

## Como o arquivo foi gerado

Síntese simples em Python, sem amostras externas (em 2026-12-09, na revisão r01 do módulo 03). Para mudar a forma do som, altere esta seção e gere o arquivo de novo; o requisito descreve o comportamento, não o arquivo.
