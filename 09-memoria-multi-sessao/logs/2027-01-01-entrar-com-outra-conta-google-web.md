---
status: ativo
data: 2027-01-01
resumo: "Web: \"Entrar com outra conta Google\" passa a perguntar a conta (DIV-2780); Android e iPhone na DIV-2781"
pedido: 98-prompt/2027-01-01-entrar-com-outra-conta-google-web.md
atualizado: 2027-01-01
---
# 2027-01-01 — Entrar com outra conta Google (web)

- **Agente:** Claude Code (nuvem)
- **Objetivo:** conferir a `DIV-2780` e corrigir, se fosse falha.

## O que foi conferido

- Código: o botão do convite de vínculo fazia duas trocas de página seguidas, a saída e o login. O navegador fica com a segunda.
- Dev, sem conta Google e sem entrar: o pedido de login do web chega ao Google sem `prompt`. Com `prompt=login select_account`, o Cognito repassa os dois valores e o Google abre a página de escolha sem recusar.
- Documentação da AWS (endpoint de autorização): `select_account` sozinho não vale contra uma sessão aberta no Cognito; `login` vale, e os valores podem ser combinados.
- O `/logout` do Cognito com os dados do login também foi tentado: ele para na página de login do Cognito, e não no Google. Descartado.

## O que foi feito

- `signOut({ stayOnPage: true })` encerra a sessão do app (e o cookie) sem trocar de página, e `signIn({ chooseAccount: true })` manda escolher a conta.
- Android e iPhone têm o mesmo problema, por leitura do código: `DIV-2781`.

## Limites

- Ninguém viu a escolha com uma conta Google de verdade: a nuvem não entra numa.
- Quem desiste na página do Google fica sem sessão no app, como antes. A sessão do servidor de login continua no navegador, e "Entrar com Google" pode voltar com a conta anterior.
