---
status: ativo
resumo: fila de entrada por área (DEC-2250), jornadas do Android também no Air (DEC-2251) e evidência de jornada que vale enquanto o código do app não muda (DEC-2252)
---
# 2026-12-26: Agilizar a fila de merges

- Pedido: [prompt](../../98-prompt/2026-12-26-agilizar-a-fila-de-merges.md).
- **Decisões:** DEC-2250 substitui a DEC-730, DEC-2252 substitui a DEC-2046 e DEC-2251 completa a DEC-672. As duas substituídas foram para o arquivo.
- **Portão, sem mudança:** o `estado_da_suite` compara só `codigo/e2e-mobile` entre o SHA da rodada e a worktree. Testado com SHAs reais: com a pasta igual, o resultado vale mesmo com 858 commits novos na `main`. Ele não compara o `src/main` do app; essa conferência ficou com a thread autora e a revisão, com o comando no ways of working.
- **Ficou como estava:** as mensagens do `auditoria_dev.py` ainda citam a DEC-730, que está no arquivo e aponta para a DEC-2250.
