---
status: ativo
data: 2026-12-26
resumo: "Android ganha cronômetro e contagem regressiva para as séries por tempo"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Relógio da série no Android

- A série por tempo tem cronômetro ou contagem regressiva, com preparo, pausa, troca de lado e aviso em segundo plano (RF-SAU-EXECUCAO-016).
- Criar um exercício por tempo escolhe o modo do relógio (RF-SAU-EXERCICIO-003 C05), o que fecha a DIV-1613: o Android mostrava o exercício por tempo como "Repetições", com carga.
- A captura do relógio em segundo plano é só evidência, sem comparação com o protótipo (DIV-2092, precedente DEC-039): quem desenha a notificação é o sistema.
- Compose guarda a altura inteira da fonte quando a linha é menor que ela; `Modifier.lineBox`, em `MfpHealth.kt`, dá aos relógios a altura do protótipo.
- O PR 540 (padrões de série) mexe nos mesmos arquivos: quem entrar depois troca o `stopwatch` dele pelo `timerMode` daqui.
- Da revisão do PR 816: a tela e o resumo releem a sessão do aparelho quando a notificação a muda, e a contagem que chega a zero com o resumo aberto entra no treino salvo. O relógio volta à notificação quando acaba o descanso de outro exercício.
