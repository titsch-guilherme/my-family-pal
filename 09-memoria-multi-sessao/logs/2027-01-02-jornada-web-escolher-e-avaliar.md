---
status: ativo
data: 2027-01-02
resumo: "Jornada 04/07 do site: quem abre o assistente, a escolha por botão e a avaliação de uma resposta"
pedido: 98-prompt/2027-01-02-jornada-web-escolher-e-avaliar.md
---

# 2027-01-02: A jornada de escolher e avaliar no assistente

- O que o modelo escreve nunca é comparado: só o que o sistema desenha e o que a página envia.
- "Não ajudou" envia a nota sozinha no toque, e o motivo vai depois, com "Enviar": a jornada confere os dois envios.
- "Salvando…" dura menos que o intervalo entre duas olhadas do Playwright (até 500 ms). `seen`, no apoio do assistente, olha a cada quadro.
- O navegador das jornadas não transcreve a fala: por fora só se prova que o microfone não aparece. Os outros casos da voz, o limite de uso e os erros do modelo ficam na matriz como não cobertos, com o motivo.
