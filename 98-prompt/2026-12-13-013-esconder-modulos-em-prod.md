# 2026-12-13 — Esconder em prod os módulos do web-app sem serviço

Depois do merge do PR 92 (web-app em prod), o coordenador perguntou ao Guilherme se escondia em prod alimentação, receitas, cardápio e assistente, que ainda não têm serviço na AWS e mostrariam erro (ADR-0051). Resposta do Guilherme: "Sim pode esconder".

Em seguida o Guilherme pediu: "Coloque um item no backlog para controlar a visibilidade desses itens com app config".

Contexto passado pelo coordenador: abrir um PR antes do deploy de prod; o item de backlog pode entrar no mesmo PR; a revisão e o merge ficam com a thread "Revisar código dos PRs abertos".
