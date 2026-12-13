---
id: QUAL-AVALIACAO-CALIBRACAO
status: rascunho
deriva_de: [06-qualidade/avaliacao-do-assistente, 03-arquitetura/01-sistema/02-decisoes-adr/0053-avaliacao-do-assistente-como-contexto-de-qualidade-proprio]
afeta: [api-agente]
atualizado: 2026-12-13
---

# calibracao

Prova de que o juiz concorda com uma pessoa. Sem ela, a nota do juiz não vale para decidir nada.

## Como funciona

1. Para cada rubrica, separam-se **40 respostas** reais do assistente no ambiente de desenvolvimento (dados sintéticos), metade que parecem boas e metade que parecem ruins.
2. Uma pessoa dá a nota (passa ou não passa) item a item, sem ver a nota do juiz.
3. O juiz avalia as mesmas respostas.
4. A rubrica está calibrada quando o juiz concorda com a pessoa em **pelo menos 90%** das respostas (`limiares.json`, campo `juiz`). Abaixo disso, a rubrica é reescrita e o processo recomeça.

## O que fica guardado aqui

Um arquivo por rubrica e por versão do juiz: `<rubrica>.<data>.json`, com as respostas (sintéticas), a nota humana, a nota do juiz e a concordância. Nenhum dado real de usuário entra aqui.

## Quando recalibrar

- A rubrica mudou.
- O modelo do juiz mudou de versão.
- A cada três meses, com uma amostra nova de 20 respostas.

Nada calibrado ainda: o serviço do assistente não existe. A primeira calibração acontece junto com a primeira execução da avaliação (PQ-313).
