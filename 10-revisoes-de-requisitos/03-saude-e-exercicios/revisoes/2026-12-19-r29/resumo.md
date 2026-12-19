# Rodada r29 do módulo 03: som do fim do descanso

Pedido do Guilherme em 2026-12-19 15:00 UTC: "O pitch de som do treino está muito agudo, e falta um sinal no fim. Vamos aumentar o som para 4 segundos, com 3 pitchs de aviso e um sinal mais longo de descanso completo."

## O que muda

- **RN-SAU-EXECUCAO-013:** o som dura 4 s. Três pulsos curtos de aviso quando faltam 3, 2 e 1 s, e um sinal mais longo quando o descanso termina. Tons médios e graves.
- **RF-SAU-EXECUCAO-004, cenário "Som nos últimos 3 segundos" (C07):** ganha a linha "E, quando o descanso termina, toca um sinal mais longo de descanso completo". O título do cenário fica igual, então os testes não mudam de nome.
- **Sons do design system (`rest-countdown.wav`):** pulsos de 150 ms em 523 Hz (dó 5), no lugar de 880 Hz, e sinal final de 900 ms em 659 Hz (mi 5). O arquivo agora tem um gerador no repositório.

## Como ouvir

Abra `05-design/design-system/sons/rest-countdown.wav` pelo servidor da rodada. Se quiser outro tom ou duração, diga no feedback: o gerador muda em segundos.

## O que não muda

O som continua começando quando faltam 3 s, no canal separado da música, no volume de mídia, com a opção de desligar e com a vibração. Com o app em segundo plano a notificação continua agendada a 3 s do fim e toca o arquivo novo.
