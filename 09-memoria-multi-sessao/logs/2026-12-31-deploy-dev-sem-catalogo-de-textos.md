---
status: ativo
data: 2026-12-31
resumo: "O deploy-dev só roda quando o merge muda o que vai a dev (DEC-2680): textos, testes, dados de exemplo e .md saem do filtro"
pedido: 98-prompt/2026-12-31-deploy-dev-sem-catalogo-de-textos.md
---

# 2026-12-31: menos publicações desnecessárias em dev

- O patch do catálogo de textos veio pronto da thread "Reduzir o tempo das rodadas de jornadas". O Guilherme confirmou a mudança como regra geral, e o mesmo PR levou os outros caminhos que não chegam a `dev`.
- Conferência: os 20 arquivos gerados do catálogo (web, painel e `api-agente`) seguem disparando; nenhum código publicado importa das pastas de testes, de `.md` nem dos dados de exemplo.
- Filtro antigo e novo aplicados aos 437 merges da `main` desde 2026-12-25: 261 disparariam o deploy antes e 198 agora, 63 a menos (44 só pelo catálogo de textos).
