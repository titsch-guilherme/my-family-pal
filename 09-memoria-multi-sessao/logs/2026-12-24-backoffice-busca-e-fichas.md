---
status: ativo
---
# 2026-12-24: Busca e fichas do backoffice (módulo 05)

- Pedido: o desenvolvimento do módulo 05 ([prompt](../../98-prompt/2026-12-23-001-retomada-e-backoffice.md)), dividido em frentes. Esta frente faz `RF-BKO-VISAO-001`, `-002`, `-003`, `-005` e `-006` e a parte de família de `RF-BKO-API-002`; o `RF-BKO-VISAO-004` vem depois.
- **Serviço:** as consultas `AdminSearchAccounts`, `AdminGetUser` e `AdminGetFamily` no `query-side` da identidade, numa função própria (`AdminQuery`) na API dos operadores. A função só lê as projeções. Motivo, papel e trilha vêm do `@mfp/admin-kit`.
- O último acesso e as sessões saem do gatilho de token do Cognito que já existia; a busca percorre a tabela de leitura (DEC-1401 a DEC-1403, a revisar pelo responsável).
- Campo combinado para o bloqueio, que as ações vão gravar: `block { since, by, reasonCategory }`.
- **Telas:** prontas em branch local, com os protótipos das fichas alinhados aos requisitos (DIV-1400, DEC-1400) e a r20 aprovada pelo responsável em 2026-12-24 11:42 UTC. Entram no PR seguinte.
- 2026-12-24 12:55 UTC: `main` trazida com o `@mfp/admin-kit` (PR 523); o PR deste serviço fica pronto para revisão.
- **Revelar e dados do membro, nos serviços:** `AdminRevealSensitiveData` na identidade (dois passos, 30 minutos, evento `SensitiveDataRevealed`) e `AdminGetMemberData` na alimentação e na saúde, que guardam a cópia da revelação (DEC-1410, a revisar pelo responsável). As telas vêm nos PRs seguintes.
- **Forma de entrar na ficha:** a revisão do PR 521 achou que a ficha dizia sempre "Google"; agora vem do login de cada conta (DEC-1411), no PR das telas.
- **Telas da busca e das fichas:** no PR delas, com 18 capturas entre 95% e 99%. O protótipo da ficha da família perdeu o botão da ficha do usuário para dependente sem conta (DIV-1405), e a captura `bko-ficha-usuario-ficha` encerra um dos adiamentos da DEC-1467.
- **Linha do tempo, no serviço:** a identidade guarda os fatos dos três serviços e os logins numa tabela própria e soma as ações da equipe, lidas da trilha por um índice (DEC-1404 a DEC-1407, a revisar pelo responsável). Lista de compras e vídeo do exercício ficam fora, porque ainda não têm texto aprovado. PR separado do das telas, pelo tamanho (DEC-732).
- **Falta:** o PR das telas do revelar, da linha do tempo e dos dados do membro, e as jornadas E2E.
- Faixa desta frente: 1400 a 1419 para DEC, DIV e PQ; rodadas r20 a r29.
