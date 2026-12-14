# 2026-12-13 — Web-app publicado em prod

Pergunta do Guilherme no chat do projeto: "O web-app também foi publicado em prod ?"

O coordenador respondeu que em prod só a landing estava publicada e perguntou se deveria ligar o web-app em prod também, com a mesma aprovação manual. Resposta do Guilherme: "Sim, faça isso".

Contexto passado pelo coordenador:
- Publicar o web-app em my-family-pal.com/app pelo mesmo caminho da landing de prod (mfp-prod-preview, deploy-prod com aprovação do environment `prod`).
- O web-app de prod não pode conter código de mock (thread "Garantir que nenhum mock chegue à AWS", PR 91); o login por e-mail e senha é só de dev.
- Registrar no PR que o app fica acessível a qualquer conta Google; o Guilherme aceitou isso.
- Abrir o PR; a revisão e o merge ficam com a thread "Revisar código dos PRs abertos".
