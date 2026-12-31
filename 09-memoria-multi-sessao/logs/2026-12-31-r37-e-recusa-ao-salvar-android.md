---
status: ativo
data: 2026-12-31
resumo: "Android: decisões ALI-P-68 a 74 da r37 da Alimentação e a recusa ao salvar trazida para a vista (DIV-1163)"
pedido: 98-prompt/2026-12-31-r37-e-recusa-ao-salvar-android.md
---

# 2026-12-31: a r37 da Alimentação no Android

- **Restrições não lidas (P-68, P-69):** a página da refeição diz de quem não leu, com "Tentar de novo"; a troca de receita pergunta sempre que falta alguém, com os nomes de quem foi lido e de quem não foi.
- **Prato que saiu do catálogo (P-70):** "Comi o planejado" avisa que não conferiu, inclusive quando os ingredientes ainda se leem.
- **Dieta (P-71):** no diário, a pergunta sobre a dieta tem frase própria.
- **Limite de 9.999 (P-72), "Pelos ingredientes" fora do cadastro pelo código (P-73), "rende 1 porção" (P-74).** A P-67 o Android já cumpria.
- **DIV-1163:** `Modifier.mfpShowAtEach` traz a recusa do serviço para a vista a cada tentativa, no alimento e na receita. O `mfpShowOnAppearing` só o fazia na primeira, porque o mesmo aviso não aparece de novo.
- **Catálogo de textos:** sete chaves novas, com destino só no Android por enquanto; o web e o iPhone acrescentam os seus.
- **Capturas:** `cardapio-refeicao-nao-lida` e `cardapio-trocar-nao-lida`. A receita do desenho entra só no dado da captura.
- **Falta:** jornadas em aparelho.
