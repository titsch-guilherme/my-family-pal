---
status: ativo
resumo: as telas do login por e-mail e senha chegam ao web, com a troca da senha no perfil e a captura dos estados que a DEC-1661 deixava de fora
---
# 2026-12-26: Telas do login por e-mail e senha no web

- **O que entra:** entrar, criar conta, confirmar o e-mail, esqueci a senha, criar nova senha e trocar a senha (`RF-IDF-SENHA-001` a `007` e `009`, só no web). O trabalho veio pronto até "criar nova senha" da branch `claude/project-thread-0ke9ty`; a troca da senha e as capturas são desta sessão.
- **Como o app sabe que a conta tem senha:** pelo `cognito:username` do token. A conta criada com o Google tem o prefixo `Google_`. Por isso "Trocar senha" só aparece no próprio perfil: o serviço não diz como as outras pessoas da família entram, e a lista da família continua a mostrar "Conta Google" para todas.
- **Trocar a senha:** a tela confere a senha atual entrando com ela, manda a troca e entra de novo com a nova, porque a troca encerra todas as sessões. A troca não leva `Idempotency-Key`, porque o serviço não guarda nada deste comando (contrato `ChangePassword.v1`).
- **Protótipos:** três telas contradiziam o próprio requisito (DIV-2193). Duas trocas de estado: `LoginComSenha` perde `vazio`, e `TrocarSenha` `trocada` vira `PerfilAdulto` `senhaTrocada`.
- **Botão ocupado:** continua com a cor e o foco e ignora o segundo toque, como a DIV-2192 já fez nas outras telas.
- **Dados locais:** `?session=password` abre a entrada com a senha ligada, e `?session=with-password` abre uma sessão que tem senha. Senhas e códigos que provocam cada recusa estão em `local-password-gateway.local.ts`. Nada disso vai para o build publicado.
- **Tamanho da nova senha:** os três formulários dizem se o tamanho está certo enquanto a pessoa digita (`RF-IDF-SENHA-005` C05); a regra e o texto ficam em `passwordHint`, no `@mfp/web-auth`.
- **Falta:** a jornada E2E `01-primeiro-acesso` em dev. Ela ainda espera o texto "Só para contas de teste neste ambiente.", que saiu da tela, e só pode ser corrigida e rodada depois de este PR chegar a dev. A mudança está pronta e vai num PR próprio, logo depois do merge, com esta thread como dona. Faltam também as mesmas telas no Android e no iPhone.
- **Excluir conta:** depois de 5 minutos do login, o web ainda pede a conta Google também a quem usa senha (DIV-2194). Falta o protótipo do pedido da senha atual; resolver antes de ligar o toggle em prod.
