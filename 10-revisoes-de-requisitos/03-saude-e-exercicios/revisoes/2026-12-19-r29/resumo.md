# Rodada r29 do módulo 03: som do fim do descanso

Pedidos do Guilherme em 2026-12-19: às 15:00 UTC, "O pitch de som do treino está muito agudo, e falta um sinal no fim. Vamos aumentar o som para 4 segundos, com 3 pitchs de aviso e um sinal mais longo de descanso completo"; às 15:59 UTC, "Vamos manter os 2 sons no app e deixar configuravel no settings? Adicione o pitch final no audio atual para o dois terem 4 segs, deixar o atual como padrao".

## O que muda

- **RN-SAU-EXECUCAO-013:** o som dura 4 s: três pulsos de aviso quando faltam 3, 2 e 1 s e um sinal longo quando o descanso termina. Há dois sons com essa forma: **Clássico** (o padrão, no tom de hoje, 880 Hz) e **Grave** (523 Hz e 659 Hz). A escolha fica em Preferências e vai para a conta.
- **RF-SAU-EXECUCAO-004, C07:** ganha a linha do sinal longo de descanso completo. O título fica igual.
- **RF-SAU-EXECUCAO-014 (novo):** escolher o som em Preferências, com quatro cenários e a tabela de casos de teste.
- **Sons do design system:** `rest-countdown.wav` (Clássico, agora com o sinal final) e `rest-countdown-grave.wav` (Grave), gerados por `gerar_rest_countdown.py`.

A tela Preferências é do módulo 01 e está na rodada r31 do 01.

## O que não muda

O som continua começando quando faltam 3 s, no canal separado da música, no volume de mídia. O liga e desliga continua no menu da execução, guardado no aparelho, e a vibração continua.
