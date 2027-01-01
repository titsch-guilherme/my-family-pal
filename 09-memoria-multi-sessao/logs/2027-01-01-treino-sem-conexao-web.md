---
status: ativo
data: 2027-01-01
resumo: "Web: séries e treino salvos sem conexão ficam na página e vão uma vez só quando ela volta (DIV-2787)"
pedido: 98-prompt/2027-01-01-treino-sem-conexao-web.md
atualizado: 2027-01-01
---
# 2027-01-01 — Treino sem conexão no web

- **Agente:** Claude Code (nuvem)
- **Objetivo:** fazer valer no web o `RF-SAU-EXECUCAO-009` C02 e o `RF-APP-DADOS-005` C03, com o erro real do cliente do app.

## No Chromium, com o build de produção e a API simulada

| Caso | Antes | Agora |
|---|---|---|
| Duas séries sem conexão | erro, e as duas somem | ficam na tela e chegam num rascunho só |
| Salvar o treino sem conexão | erro, e nada vai depois | aviso de espera; um `Finish` só, e a tela segue para Treinos |
| Terminar as séries e salvar, tudo sem conexão | não passa da primeira série | o treino chega inteiro, uma vez só |
| Sair da execução e voltar, sem conexão | a série some | a série continua, e recarregar a página avisa antes |
| Rede que não alcança nada e volta sem o evento `online` | as séries somem | chegam em até uns 10 s |

## Como ficou

- O que espera fica na memória da página, no caso de uso (`session-use-cases.ts`), e não no adaptador: outra tela de treino aberta nesse meio tempo lê a sessão que espera.
- O reenvio é disparado pelo evento `online` ou por um relógio de 5 s que dobra até 60 s.
- Repetir o `Finish` não duplica: o serviço responde de novo o que já salvou, pela `sessionId`. O rascunho leva a sessão inteira e a revisão do serviço.
- Trocar de família ou de conta descarta o que esperava.

## Cuidados

- Teste de falta de conexão usa `HttpError({ kind: 'network' })`, nunca `TypeError`: o cliente do app não deixa o erro do `fetch` passar.
- Começar um treino sem conexão continua a mostrar erro: o requisito fala do treino já iniciado.
