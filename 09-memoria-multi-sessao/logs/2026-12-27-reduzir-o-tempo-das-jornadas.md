---
status: ativo
data: 2026-12-27
resumo: "Medição do tempo das jornadas em aparelho e cinco decisões; neste PR, validade por área e rodada por lote no portão"
pedido: 98-prompt/2026-12-27-reduzir-o-tempo-das-jornadas.md
atualizado: 2026-12-27
---
# 2026-12-27: Reduzir o tempo das jornadas em aparelho

- **Medição:** 444 execuções salvas de 24 a 27/12, 40,1 h de aparelho. Repetir porque o roteiro mudou levou 13,7 h; a primeira rodada, 11,7 h; porque a área mudou, 9,2 h. Relatório: https://claude.ai/artifact/4fvNuP9ksjN5bxd6FswKY7.
- **Simulação da validade por área (`DEC-2380`):** em 35 PRs, as repetições caem de 24,6 h para 17,2 h, comparando com a regra da `DEC-2252` aplicada à risca.
- **Neste PR:** o portão confere a validade por área, contando também o que veio da `main`, e aceita a rodada de um lote (`DEC-2382`); regras dos sete aparelhos (`DEC-2381`). Nada em `codigo/e2e-mobile` muda, então nenhuma jornada vence por causa dele.
- **No segundo PR, que não vence jornada:** checagem do roteiro e registro das tentativas (`DEC-2384`), `rodada-completa.sh` ao lado de outro Maestro e o telefone Android (`DEC-2381`). O fechamento da janela "Salvar senha" no telefone ainda não foi exercitado em aparelho.
- **Suítes antigas da variante `mock` do Maestro:** venciam com qualquer mudança em `codigo/e2e-mobile`, o que prendeu o PR 873 por causa de jornadas de outros PRs. Passam a vencer só com o que elas usam e com os módulos das telas delas (`DEC-2380`).
- **Aceite do convite pela API (`DEC-2383`):** vale em cinco jornadas do iPhone; a 02/10 passou no simulador do MacBook Air em 12 min 30 s, com os dois aceites em 2,5 s cada. A 00/01 falhou antes do convite, porque o teclado do simulador não voltou; daí a `DEC-2385`.
- **Roteiro mudado só para uma plataforma:** deixa de vencer a jornada na outra (`DEC-2380`).
- **Rodada que falhou:** o JUnit e as capturas ficam em `falhas-das-jornadas/`, ao lado do clone principal (`DEC-2384`).
- **Link do convite pela API (`DEC-2386`):** os dois simuladores de um Mac dividem a área de transferência, e a 01/03 colou o link que a 02/20 tinha copiado. Fora da 01/03, o link passa a ser lido pela API. Falta a prova em aparelho.
- **Falta:** a fila automática entre aparelhos.
- **Depois da revisão (`pr-943.md`):** a área passou a somar as seções que a jornada abre e os módulos que citam os RFs dela. Refeita com essa área, a mesma simulação dá cerca de 17 h de repetições: a economia continua perto de 30%.
