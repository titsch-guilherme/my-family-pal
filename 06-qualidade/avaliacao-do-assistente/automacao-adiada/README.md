---
id: QUAL-AVALIACAO-AUTOMACAO-ADIADA
status: adiado
deriva_de: [10-revisoes-de-requisitos/04-assistente-ia/revisoes/2026-12-12-r01/decisoes.json, 03-arquitetura/01-sistema/02-decisoes-adr/0053-qualidade-do-assistente-por-telemetria-e-observabilidade.md]
afeta: [api-agente]
atualizado: 2026-12-13
---

# Avaliação automatizada do assistente (adiada)

> **Adiado pelo responsável na rodada r01 do módulo 04 (2026-12-13):** "O custo para executar essas validações de forma automatizada é muito alto para o momento atual do projeto. Deixe a esteira de automação e rubrica via judge no backlog apenas para implementação futura." Item de backlog: `BKL-036`.

Material guardado para quando a esteira for retomada. **Nada aqui entra em portão, no comando de prontidão ou na CI.**

| Pasta ou arquivo | O que é |
|---|---|
| [`casos/`](casos/) | 113 casos em 8 conjuntos: permissões, confirmação, injeção, saúde e segurança, ferramentas, conversa, propostas, idioma. Cada caso cita os cenários de requisito como estavam em 2026-12-13 |
| [`limiares.json`](limiares.json) | Proposta de limiares: conjuntos críticos com todas as execuções passando; conjuntos de qualidade pelo limite inferior do intervalo de Wilson a 95% |
| [`rubricas/`](rubricas/README.md) | Seis rubricas de sim ou não para o juiz |
| [`calibracao/`](calibracao/README.md) | Como calibrar o juiz contra rótulos humanos |

## Para retomar

1. Conferir os cenários citados pelos casos contra as histórias atuais do módulo 04 (os números de cenário podem ter mudado).
2. Recuperar do histórico do repositório os comandos `verificar` (casos) e `decidir` de `avaliacao.py`, retirados em 2026-12-13.
3. Criar o executor dos casos no `api-agente` e medir o custo de uma execução completa antes de decidir a frequência.
4. Rever o ADR-0053 com o resultado.

Gatilho sugerido para reabrir: os sinais de uso real deixarem de explicar as regressões, ou a troca de modelo passar a ser frequente.
