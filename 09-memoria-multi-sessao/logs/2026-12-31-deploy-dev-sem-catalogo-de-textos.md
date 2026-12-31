---
status: ativo
data: 2026-12-31
resumo: "Merge que só muda o catálogo de textos deixa de publicar dev (DEC-2680, a revisar)"
pedido: 98-prompt/2026-12-31-deploy-dev-sem-catalogo-de-textos.md
---

# 2026-12-31: menos publicações desnecessárias em dev

- O patch veio pronto da thread "Reduzir o tempo das rodadas de jornadas"; aqui ele foi conferido, aplicado sobre a `main` e virou PR, que espera o ok do Guilherme porque ajusta a `DEC-1650`.
- Conferência do filtro: os 20 arquivos gerados do catálogo que vão a `dev` (web, painel e `api-agente`) seguem disparando o deploy, e só os três arquivos da pasta do catálogo deixam de disparar.
- Filtro antigo e novo aplicados aos 437 merges da `main` desde 2026-12-25: 261 disparariam o deploy antes e 217 agora, 44 a menos.
