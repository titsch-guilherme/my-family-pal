---
status: ativo
resumo: "Padrões de série do membro (TRE-13): rodadas r34 do 03 e r32 do 01 aprovadas, código do serviço e do web feito; faltam Android, iOS e a jornada E2E"
---
# 2026-12-23: Padrões de série do treino (módulo 03, telas do 01)

- Pedido: retomar os itens em aberto de 20/12 ([prompt da retomada](../../98-prompt/2026-12-23-001-retomada-e-backoffice.md), [aprovação](../../98-prompt/2026-12-23-002-padroes-de-serie-do-treino.md)). Esta thread cuida do TRE-13 (`RF-SAU-TREINO-019`): requisito, protótipos, textos, casos de teste e contratos. Sem código de produto.
- **Rodadas aprovadas pelo responsável em 2026-12-23, 20:53 UTC:** r34 do 03 (6 itens) e r32 do 01 (4 itens). A aprovação veio por escrito na thread, sem o arquivo exportado da página; os `decisoes.json` foram montados com os hashes das rodadas.
- **DEC-1150 (SAU-P-30):** os padrões ficam no serviço de saúde, por membro, e não nas preferências da conta. **DEC-1151 (SAU-P-31):** o responsável muda os do dependente no perfil dele.
- **Telas (módulo 01):** item "Padrões de treino" em `Preferencias` (estados `treinos` e `treinosErro`), `Dependente` (`padroesTreino`) e `FamiliaAdaptativa`. Os 14 textos `preferences.training*` já estão gerados para os três apps.
- **Contratos:** `CMD-SetTrainingDefaults`, `QRY-GetTrainingDefaults` e `EVT-TrainingDefaultsSet`, com `x-contract.status: "proposed"`, porque ainda não há rota. Quem implementar o serviço tira o status e põe a query em `read-scopes.json` (e na cópia do Android), como diz o teste `health-read-scopes`.
- **Causa da CAP-SAU-TREINO "alterada depois de aprovada":** o hash da capacidade cobre também regras, fluxos e uso via assistente. O merge `da4dea6d9` (PR 383) trouxe a frase da DEC-645 para a `RN-SAU-TREINO-015` depois da r31. Reaprovada na r34, com o `ART-TEXTOS`.
- **Fica para depois:** a `CAP-IA-FERRAMENTAS` do 04 pede nova aprovação, porque a tabela gerada ganhou as duas ferramentas; entra na próxima rodada do 04. Os itens do roteiro de captura das telas novas entram com o código. As três diferenças antigas entre telas irmãs do 01 (`Dependente` e `MembroPendente` contra `FamiliaAdaptativa`) continuam.
- **2026-12-24:** main trazida outra vez, com o `ART-TEXTOS` recarimbado (DIV-1151). O portão de código fica bloqueado porque o RF ainda não tem código; o responsável aceitou a exceção só para o PR 443 (DEC-1152).
- Faixas desta thread: DEC-1150 a 1154, DIV-1150 a 1154, PQ-1150 a 1152. Usadas: DEC-1150 a 1152, DIV-1150 e 1151, PQ-1150 e 1151.
- **2026-12-24, código do serviço e do web:** `SetTrainingDefaults`, `GetTrainingDefaults` e `TrainingDefaultsSet` deixaram de ser propostos. O serviço guarda um documento por membro (`trainingdefaults/<memberId>` nas versões da ADR-0078) e recusa a mudança pedida por outro adulto (`own-training-defaults-only`) ou pelo dependente (`dependent-not-allowed`). Quem aplica os padrões ao exercício novo é o app, porque o contrato do treino já exige as séries.
- No web, a folha "Padrões de treino" é uma só, usada em Preferências (o próprio adulto) e no perfil do dependente (o responsável). O exercício novo usa os padrões do dono do treino, lidos na hora; se a leitura falha, a tela pede para tentar de novo, em vez de usar outro valor. Com cronômetro (`timerMode` do catálogo, ou distância e duração) entra com 1 × 20:00, e o alvo aparece em minutos.
- O descanso aceita "1:30", "2" e "1,5" (minutos), como a folha de séries de Treinos, porque o teclado numérico do celular não tem dois-pontos.
- O exercício adicionado durante a execução não mudou: segue o `RF-SAU-EXECUCAO-005` C03 (3 séries com os últimos valores).
- **Ordem dos PRs:** a linha de `GetTrainingDefaults` na tabela de leitura do Android (`HealthReadScopes.kt`) vai no PR 506, que entra antes do PR 505: o `android-release` roda o teste que compara a tabela com o contrato. O PR do código não toca no Android, porque o portão cobraria dele o RF inteiro no Android.
- **Testes do Android na nuvem:** a suíte `unit-jvm` roda no Linux com o SDK de `dl.google.com`, o JDK 25 do Ubuntu, `LC_ALL=C.UTF-8` e o espelho do Maven Central no Google.
- **Falta:** o RF em Android e iOS e a jornada E2E do web, depois do deploy em dev.
