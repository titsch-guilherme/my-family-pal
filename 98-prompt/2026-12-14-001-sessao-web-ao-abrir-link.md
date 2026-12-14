# 2026-12-14 — Sessão do web-app ao abrir um link direto

Pedido do Guilherme na thread do projeto:

> Na parte web mesmo autenticado quando tento acessar a URL diretamente, por exemplo https://my-family-pal.com/app/auth/sign-in?returnTo=%2Fworkouts%2Fnew%3Fex%3Dback-squat
> Sou redirecionado para o login, isso não pode acontecer, já temos um requisito para tratar isso ?

Contexto passado pelo coordenador: trabalhar no Mac, numa worktree do clone principal; responder primeiro se já existe requisito (citar o RF); achar a causa e corrigir, reproduzindo em `dev.my-family-pal.com`; se faltar requisito, propor o RF para aprovação sem implementar além do bug; cobrir com teste na camada certa e E2E Playwright caixa preta contra dev, coordenando com a thread "Tornar E2E caixa preta com login de teste"; faixa de decisões DEC-300 a DEC-309; revisão e merge pela thread "Revisar código dos PRs abertos".
