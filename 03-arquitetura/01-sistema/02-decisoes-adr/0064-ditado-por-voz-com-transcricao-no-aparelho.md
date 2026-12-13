---
id: ADR-0064
status: aprovado
deriva_de: [10-revisoes-de-requisitos/04-assistente-ia/revisoes/2026-12-12-r01/decisoes.json, 01-requisitos-funcionais/04-assistente-ia (RF-IA-CONVERSA-015, RF-IA-TREINO-003), 02-requisitos-nao-funcionais/02-por-componente/api-agente (RNF-AGENTE-PRIV-004), ADR-0014, ADR-0024]
afeta: [app-android, app-ios, web-app, api-agente]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # revisão holística (04-assistente-ia)
---

# ADR-0064 — Ditado por voz: a fala vira texto no aparelho

## Contexto

Na rodada r01 do módulo 04 (2026-12-13), o responsável decidiu a `IA-P-08`: "Aceitar o envio de fotos, também aceitar o input ditado por voz em áudio". A proposta anterior era não ter recurso próprio de voz e depender do ditado do teclado do sistema.

O uso mais importante é o modo treino (`RF-IA-TREINO-003`): na academia, a pessoa diz "fiz dez com trinta" sem digitar. Voz é dado sensível, e mandar áudio a um serviço de transcrição ou ao modelo tem custo por segundo.

## Decisão (proposta)

1. **Ditado, não conversa por voz.** O microfone transforma a fala em texto no campo de mensagem. O assistente continua respondendo por texto e por cartões. Leitura da resposta em voz alta fica fora desta fase.

2. **A transcrição acontece no aparelho**, com o reconhecimento de fala da plataforma:

| Plataforma | Como | Quando não há |
|---|---|---|
| iOS | Transcrição no aparelho do framework Speech (no iOS 26, `SpeechAnalyzer` com `SpeechTranscriber`) | Aparelho ou idioma sem suporte: o botão de microfone não aparece |
| Android | Reconhecimento no aparelho (`SpeechRecognizer` criado no modo local) | Sem o modo local ou sem o pacote do idioma: o botão não aparece |
| Web | API de fala do navegador, só quando o navegador processa a fala localmente | O botão não aparece |

3. **O servidor só recebe texto.** `CMD-SendMessage` não aceita áudio. O pedido ditado leva a marca `inputMode: voice`, usada só para telemetria (sinal `SIN-IA-16`).

4. **Nenhum áudio é guardado.** O app não grava arquivo de áudio; o que fica na conversa é o texto.

5. **A pessoa vê o que foi entendido antes de qualquer ação.** Fora do modo treino, o texto fica no campo e ela toca em enviar. No modo treino, o texto é enviado ao fim da fala (decidido em 2026-12-13, IA-P-22), e o que o assistente registrar pode ser desfeito com um toque.

6. **Idioma do ditado é o idioma do app** (pt-BR ou en-US).

7. **Permissão de microfone** é pedida no primeiro toque no botão, com a explicação do uso. Negada, o botão continua e leva às configurações do sistema.

## Alternativas consideradas

| Alternativa | Por que não agora |
|---|---|
| Só o ditado do teclado do sistema (a proposta anterior) | Rejeitada pelo responsável. Não permite enviar ao fim da fala no modo treino |
| Enviar o áudio a um serviço de transcrição na nuvem | Custo por segundo de áudio e voz saindo do aparelho; exige retenção, consentimento e mais um subprocessador |
| Enviar o áudio direto a um modelo que entende áudio | O mesmo custo e a mesma questão de privacidade, e prende a escolha de modelo (ADR-0024) |
| Conversa por voz completa, com resposta falada | Outra funcionalidade; fica para depois de medir o uso do ditado |

## Consequências

- Custo de servidor do ditado: zero.
- A qualidade da transcrição é a da plataforma e varia entre aparelhos. Números ditados ("dez com trinta") dependem de o modelo interpretar o texto; o sinal `SIN-IA-07` (desfazer) mostra quando erra.
- Parte dos aparelhos e navegadores fica sem o botão. Neles, continua valendo o ditado do teclado do sistema.
- No web, o processamento local da API de fala ainda é recente e desigual entre navegadores; onde não houver, o áudio iria para o fornecedor do navegador, e por isso o botão não é oferecido.

## Perguntas em aberto

- Enviar ao fim da fala no modo treino, sem revisão (`IA-P-22`, PQ-318).
- Confirmar na implementação a disponibilidade do modo local por versão de sistema e por idioma, em cada plataforma.

## Referências

- Apple, [SpeechAnalyzer](https://developer.apple.com/documentation/speech/speechanalyzer) e sessão [WWDC25 277](https://developer.apple.com/videos/play/wwdc2025/277/).
- MDN, [SpeechRecognition: processLocally](https://developer.mozilla.org/docs/Web/API/SpeechRecognition/processLocally).
- Chromium, [Intent to Ship: On-device Web Speech API](https://groups.google.com/a/chromium.org/g/blink-dev/c/VNOok2dbmHM).
