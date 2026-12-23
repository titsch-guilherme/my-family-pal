---
status: ativo
---
# 2026-12-23: Implementação do backoffice (módulo 05)

- Pedido: iniciar o desenvolvimento do módulo 05 numa thread própria, na nuvem ([prompt](../../98-prompt/2026-12-23-001-retomada-e-backoffice.md)).
- Ponto de partida (main em c6bc0706): requisitos, 9 telas, 3 fluxos e contratos `Admin*` aprovados; de código, só a base do `web-admin-app`, com dados simulados. O `RESUMO.md` dizia que login, API e MCP já existiam; foi corrigido.
- Portão `pronto 05-backoffice`: não passa. Faltam as telas de `RF-BKO-USOIA-007` e `-008`, textos no catálogo, dados de exemplo, roteiro de captura, `config.json` e specs. A auditoria do protótipo achou 11 bloqueios em `FichaFamilia`, `FichaUsuario` e `Lotes`.
- Ferramenta de auditoria: o `web-admin-app` passou a contar como `web` (DEC-1010). O resultado de `pronto` dos outros sete módulos não mudou, conferido antes e depois.
- PR 414 (ferramenta) na `main` em 2026-12-23 18:26 UTC (2fb95f848). Pendência para a primeira jornada E2E do 05: `suites_de_jornada` cria a suíte web sempre com o componente `web-app`, então uma suíte do backoffice que falhe não entra nos bloqueios do portão de qualidade ([achado 2](../../08-governanca/atas-e-decisoes/revisoes-de-pr/pr-414.md)).
- Telas de `RF-BKO-USOIA-007` e `-008` desenhadas em `FichaFamilia` e `UsoDoAssistente`, na rodada r08 (3 itens, com a capacidade), à espera do responsável. Contratos alinhados às regras aprovadas (DIV-510 a DIV-512).
- Próximos passos: telas dos dois RFs e correções do protótipo na rodada r08; pacote do módulo até o `pronto` passar; depois, a capacidade `acesso-de-operadores`, começando pela prova de passkey com TOTP de reserva (ADR-0060, §8).
- Faixas desta thread: DEC-1010 a 1019, DIV-510 a 519, PQ-605 a 609.
