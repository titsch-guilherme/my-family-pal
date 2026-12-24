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
- Pacote do módulo completo: 574 textos nos dois idiomas, `05-backoffice.json` (20 de 20 consultas), roteiro com os 83 estados, `config.json` e specs (166 de 166 cenários ligados).
- r08 aprovada pelo responsável em 2026-12-23 19:03 UTC (cartão). Depois dela: DIV-513 (artefatos de todos os módulos) e DIV-514 (textos sem gênero em três telas) corrigidas com `recarimbar`; DIV-515 (rótulos em cinco cenários, DEC-1011) na r09, aprovada em 2026-12-23 20:28 UTC (cartão).
- `pronto 05-backoffice` passou, com 62 de 62 RFs, depois de trazer a `main`; pacote carimbado. O PR do pacote leva requisitos, telas, contratos, textos, dados e specs, sem código de módulo.
- PR 437 (pacote) na `main` em 2ade6a272, com exceção do portão só para ele (DEC-1019). Pendência antes do código de `RF-BKO-USOIA-007`: a origem do limiar e da janela do alerta no contrato ([achado 2](../../08-governanca/atas-e-decisoes/revisoes-de-pr/pr-437.md)).
- Capacidade `acesso-de-operadores`: pilha `mfp-dev-backoffice-identity` (DEC-1012) no PR seguinte. Depois do deploy em dev, o responsável faz a prova do ADR-0060 §8 (`07-devops/operacao`, §3.2); ela depende de `MFP_BACKOFFICE_ADMIN_EMAIL_DEV` no `.env` e no segredo `MFP_DOTENV`.
- O deploy em dev do PR 445 falhou na criação do pool: o Cognito recusa o domínio de prefixo como `RelyingPartyId`, porque o domínio só nasce depois do pool. Corrigido sem o valor explícito, que por padrão já é o domínio de prefixo. O synth e o `cdk diff` não pegam esse tipo de recusa.
- Serviço `servico-backoffice` com os operadores, e a API administrativa em dev (DEC-1013, DEC-1014, DIV-516 a DIV-518). Escrever o serviço mostrou dois ajustes no esquema do pool, que foram no PR 445 porque o Cognito não deixa mudá-lo depois.
- PR 461 (correção) na `main`: pilha dos operadores criada em dev em 2026-12-23 23:39 UTC, com o primeiro administrador convidado. A prova do ADR-0060 §8 passou (DEC-1015).
- DIV-517 e DIV-518 decididas pelo responsável em 2026-12-24 00:19 UTC (DEC-1016, DEC-1017). As regras, os contratos e o serviço mudam juntos, com a capacidade na r10, aprovada em 2026-12-24 00:23 UTC. O convite entrou junto com a mudança de papel, porque a tela aprovada também pede a passkey nele.
- Pendências da [revisão do PR 469](../../08-governanca/atas-e-decisoes/revisoes-de-pr/pr-469.md) resolvidas no mesmo PR da r10: `servico-backoffice` nas ferramentas de specs e validação e na matriz (`bko`), código `role_not_allowed` (DIV-519) e a volta de um operador desativado (DEC-1018). Ficam as jornadas E2E, a prova em dev, o limite por operador e o escopo do token que permite apagar a própria conta.
- Faixas desta thread: DEC-1200 a 1219 e DIV-1200 a 1219 (nenhuma usada); antes, DEC-1010 a 1019 (todas usadas), DIV-510 a 519 (todas usadas), PQ-605 a 609.
