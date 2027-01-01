---
status: ativo
data: 2027-01-01
resumo: "No Android, o convite aberto volta a pedir o login quando a sessão termina, sem dizer a família de quem saiu (DIV-2773), e \"Entrar com outra conta Google\" pergunta qual conta (DIV-2781)"
pedido: 98-prompt/2027-01-01-convite-quando-a-sessao-termina-android.md
---

# 2027-01-01: convite quando a sessão termina, no Android

- `InviteViewModel` acompanha o fim da sessão e lê o convite de novo; uma leitura da conta anterior ainda a caminho é cancelada. Entrar já lia de novo, por isso só o fim é acompanhado: com os dois, o aceite automático correria duas vezes.
- A pergunta de confirmação aberta, que também diz o nome da família, fecha junto.
- Os três testes novos falham sem a mudança.
- **Outra conta (DIV-2781):** "Entrar com outra conta Google" encerra a sessão do app e entra com `prompt=login select_account`, como o web no PR 1184. Sem isso, o navegador guarda a sessão do Cognito e a do Google, e a mesma conta podia voltar sem perguntar. Quem cancela fica sem sessão, no convite com o botão de entrar. Achado na revisão: o login seguinte ia sem o pedido e a conta anterior podia voltar; agora todo login pergunta a conta até alguém entrar. Coberto em `CognitoSessionProviderTest` e `InvitesTest`; **falta** ver num aparelho com duas contas Google.
- **Falta:** conferir o mesmo no web e no iPhone.
