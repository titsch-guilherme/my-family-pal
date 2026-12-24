---
status: ativo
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
