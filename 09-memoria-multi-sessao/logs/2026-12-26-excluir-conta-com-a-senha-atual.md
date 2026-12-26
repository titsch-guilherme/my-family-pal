---
status: ativo
resumo: "Excluir conta" pede a senha atual para conta com senha, no web (DIV-2194, rodada r37 do 01)
---
# 2026-12-26: excluir a conta com a senha atual (DIV-2194)

- **Pedido:** o Guilherme aprovou a rodada r37 do módulo 01 no chat do projeto, às 17:02 UTC. Ela traz os cenários C05 a C08 do `RF-IDF-AUTH-010`, os estados `reautenticar*` do protótipo `PerfilAdulto` e os textos.
- **Feito no web:** depois da confirmação reforçada, a conta com senha digita a senha atual e a exclusão segue na hora. Quem também tem o Google ligado pode escolher o Google. Login recusado ou de outra conta volta ao perfil com o aviso, e a sessão continua. "Esqueci minha senha" abre a recuperação com a sessão aberta e volta ao perfil.
- **Como o app sabe que há os dois meios:** pelo `identities` do ID token, junto do `cognito:username` sem o prefixo `Google_`.
- **Conferir em dev:** se o Cognito manda o `identities` no login por senha de uma conta ligada ao Google. Os testes usam um token montado. Sem ele, a pessoa vê só a senha.
- **Dados locais:** `?session=with-both`; no sessionStorage, `mfp.dev-fake.old-sign-in` (o serviço pede para entrar de novo) e `mfp.dev-session.other-account` (volta do Google com outra conta).
- **Landing:** a página "Como excluir a conta" ainda fala só do Google (DIV-2195).
- **Texto do FAQ:** "Como excluo a minha conta?" passa a citar a senha só no web (`about.faqAccountAnswersWithPassword`). O Android e o iPhone ainda pedem só o Google e seguem com `about.faqAccountAnswers`; cada um troca o destino no próprio PR (RN-IDF-SOBRE-007).
- **Feito depois do PR 879:** a `main` junta, as capturas do web refeitas e os registros fechados no web e no serviço. PR 884.
- **Falta:** o mesmo no Android e no iPhone, que seguem esta branch, e a jornada E2E do C05 contra dev.
