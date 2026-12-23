---
status: ativo
---
# 2026-12-23: Implementação do backoffice (módulo 05)

- Pedido: iniciar o desenvolvimento do módulo 05 numa thread própria, na nuvem ([prompt](../../98-prompt/2026-12-23-001-retomada-e-backoffice.md)).
- Ponto de partida (main em c6bc0706): requisitos, 9 telas, 3 fluxos e contratos `Admin*` aprovados; de código, só a base do `web-admin-app`, com dados simulados. O `RESUMO.md` dizia que login, API e MCP já existiam; foi corrigido.
- Portão `pronto 05-backoffice`: não passa. Faltam as telas de `RF-BKO-USOIA-007` e `-008`, textos no catálogo, dados de exemplo, roteiro de captura, `config.json` e specs. A auditoria do protótipo achou 11 bloqueios em `FichaFamilia`, `FichaUsuario` e `Lotes`.
- Ferramenta de auditoria: o `web-admin-app` passou a contar como `web` (DEC-1010). O resultado de `pronto` dos outros sete módulos não mudou, conferido antes e depois.
- Próximos passos: telas dos dois RFs e correções do protótipo na rodada r08; pacote do módulo até o `pronto` passar; depois, a capacidade `acesso-de-operadores`, começando pela prova de passkey com TOTP de reserva (ADR-0060, §8).
- Faixas desta thread: DEC-1010 a 1019, DIV-510 a 519, PQ-605 a 609.
