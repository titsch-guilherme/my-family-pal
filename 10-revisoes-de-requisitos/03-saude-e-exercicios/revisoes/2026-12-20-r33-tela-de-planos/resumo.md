---
id: REV-SAU-2026-12-20-r33
status: registrado
deriva_de: [10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-20-r33-tela-de-planos/decisoes.json]
afeta: [05-design/telas/3-aprovado/saude-e-exercicios/TreinosPlano]
atualizado: 2026-12-20
---

# Rodada 2026-12-20-r33 (tela de planos), 03-saude-e-exercicios

Revisor: **Guilherme**, exportado em 2026-12-20T19:33:20Z. Rodada própria pedida no P06 da revisão de pendências do open-items. Resultado: **3 de 3 decididos, todos na opção recomendada (A)**: o protótipo segue o RF e o web.

| Item | Decisão |
|---|---|
| T01 | A troca de modelo ("Por dia da semana" / "Por estrutura") volta ao menu do plano no protótipo (`acoesPlano`), como pede o RF-SAU-TREINO-010 C08. Fecha a REV-011. |
| T02 | O protótipo `planos` mostra também os treinos dos planos guardados em Treinos livres (RF-SAU-TREINO-018 C02). |
| T03 | No estado `semPlano`, o aviso "foi guardado" fica no lugar padrão, acima da barra de abas. |

Próximo passo (thread da tela de treinos): atualizar o protótipo `TreinosPlano` por correção mecânica (DEC-054), sem nova rodada, recarimbar as capturas web `acoesPlano`, `planos` (compact e expanded), `arquivarPlano`, `excluirPlano` e `semPlano` e tirar as exceções da DEC-811 da `config.json` do 03. Depois disso a DEC-811 pode ser arquivada como cumprida.
