---
id: GOV-DECISOES-VIGENTES
status: ativo
deriva_de: [08-governanca/atas-e-decisoes/decisoes-de-implementacao.md, 03-arquitetura/01-sistema/02-decisoes-adr]
afeta: [AGENTS.md, .claude/skills]
atualizado: 2026-12-24
---

# Decisões vigentes

Índice único do que vale hoje. Gerado por `python3 08-governanca/atas-e-decisoes/decisoes.py indice`; não edite à mão.
O texto completo de cada DEC está no [registro](atas-e-decisoes/decisoes-de-implementacao.md); as que deixaram de valer, no [arquivo](atas-e-decisoes/arquivo/decisoes-arquivadas.md).
Decisões adiadas (ainda sem decisão) ficam em [`09-memoria-multi-sessao/decisoes-adiadas.md`](../09-memoria-multi-sessao/decisoes-adiadas.md) e perguntas em [`backlog/perguntas-em-aberto.md`](backlog/perguntas-em-aberto.md).

## Decisões de implementação perenes (296)

| ID | Decisão | Onde vale |
|---|---|---|
| DEC-001 | No iOS, o app segue o protótipo e não os componentes do sistema: TopBar, TabBar e Dialog são do design system (o Dialog é apresentado como `fullScreenCover` com fundo… | iOS; `05-design/design-system` (ficha do TabBar, item pendente em EP-07) |
| DEC-002 | Família e perfis de membro em `expanded` e `large` (tablet e web) seguem o FamiliaAdaptativa (lista à esquerda, perfil à direita, gaveta da navegação no `large`), e a auditoria… | Web, Android, iOS; roteiro de captura do módulo 01 |
| DEC-003 | Quando um requisito aprovado é mais novo que o protótipo aprovado, o protótipo muda (uma vez, para as três plataformas) e volta para reaprovação; o requisito não é ajustado ao… | Todos os módulos; skill `/sincronizar-prototipo` |
| DEC-004 | As capturas nativas do iOS são medidas como as do Android: a área do app sem as barras do sistema, sem corte. O limiar de 95% continua | `comparar-design.cjs` |
| DEC-005 | Um protótipo único por tela. Variação por plataforma só para o que é nativo de propósito (`design_por_plataforma`). Nas capturas do Maestro, as barras do aparelho são mascaradas… | Roteiro de captura e `comparar-design.cjs` |
| DEC-006 | (a) A captura da folha nativa de compartilhar é só evidência (`so_evidencia`), sem nota; (b) na lista-detalhe, o app segue o FamiliaAdaptativa e usa "Sem conta", que é o texto do… | Roteiro de captura do módulo 01; PerfilAdulto (reaprovação pendente) |
| DEC-007 | Renomear a família também no tablet: um lápis na TopBar do FamiliaAdaptativa abre o diálogo "Nome da família" (reaprovação pendente). iOS e Android seguem corrigindo até 95% | FamiliaAdaptativa; iOS e Android |
| DEC-008 | Aderência mínima ao protótipo de 95% no módulo 01, sem divergência localizada. O limiar só baixa com decisão do responsável | `06-qualidade/auditorias-de-desenvolvimento/<modulo>/config.json` |
| DEC-011 | Autorização permanente para o que é reversível (push em `claude/*` e na branch do PR da própria thread, PR sem merge, worktree, servidor local, gerar rodadas e relatórios). Merge,… | `AGENTS.md`, seção 7, regra 15 |
| DEC-012 | Entre adultos da família, as informações (inclusive medidas) são sempre visíveis e editáveis: o texto de privacidade do FamiliaAdaptativa segue o PerfilAdulto e o catálogo | FamiliaAdaptativa (reaprovado na r06 do módulo 01) |
| DEC-013 | O avatar de um membro tem a mesma cor em todas as telas, derivada do id (regra da web); a Ana do MembroPendente fica no tom 2, como na lista da Família | MembroPendente (reaprovado na r06); iOS, Android e web |
| DEC-014 | As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras | `MfpEntryScreen` (iOS) e equivalente no Android; `comparar-design.cjs` (modo `cortadas`) |
| DEC-015 | Nos protótipos: a seta de "Personalizar navegação" fica na mesma linha (PerfilAdulto e FamiliaAdaptativa), o PerfilAdulto ganha o estado `confirmarSairContaUltimoAdmin` e os… | PerfilAdulto e FamiliaAdaptativa (reaprovados na r06); roteiro de captura do módulo 01 |
| DEC-016 | No diálogo de excluir conta que apaga a família, quem perde o acesso e o que é excluído aparecem só pelo nome, sem o papel ("Perdem o acesso: Marina."; "São excluídos: Lia, os… | PerfilAdulto (`confirmarExcluirContaUnico`, `confirmarExcluirContaUltimoAdmin`; reaprovação pendente) |
| DEC-018 | Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric:… | Android, módulo 01; `excecoes_aderencia` em… |
| DEC-019 | No celular, a ConviteWeb é a própria página do convite na landing, aberta no navegador. A captura web com user agent de Android (selo do Google Play) ou de iPhone (selo da App… | RF-IDF-CONVITE-004; `telas_por_plataforma` em… |
| DEC-024 | Módulo 03, segundo plano: ExecucaoTreino e o fluxo `02-fazer-treino-guiado` ganham o estado `segundoPlano` (Live Activity no iOS, notificação fixa no Android, aviso só com a aba… | `05-design/telas/3-aprovado/saude-e-exercicios/ExecucaoTreino`;… |
| DEC-025 | Módulo 03, textos e estados: (a) o termo é "exercício da família": RF-SAU-EXERCICIO-001 e -004 trocam "personalizado" e a BibliotecaExercicios ganha "Duplicar como exercício da… | Protótipos BibliotecaExercicios, TreinosPlano, ExecucaoTreino e Progresso; RF-SAU-EXERCICIO-001, -004; DIV-002 a DIV-007 |
| DEC-026 | Módulo 03, plataformas: as 7 telas valem em Android, iOS e web; o estado `segundoPlano` da ExecucaoTreino só em Android e iOS (ADR-0039). Registrado em `telas_por_plataforma` na… | `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/config.json`; DIV-009 |
| DEC-028 | Módulo 03: os 26 RFs sem fluxo (objetivos, progresso, biblioteca e plano) ficam sem fluxo desenhado; são jornadas de uma tela, cobertas pelos estados das telas. O aviso "Fluxo… | Auditoria de prontidão do 03 |
| DEC-029 | Módulo 03: RF-SAU-EXECUCAO-003, -004, -005, -006, -010 e RF-SAU-TREINO-009 são só de interface, sem uso via assistente. O aviso "Uso via assistente" da auditoria não pede ação (D6) | Auditoria de prontidão do 03 |
| DEC-031 | A navegação principal e os estados de dados e conexão do `00-compartilhado` têm protótipos próprios (`compartilhado/NavegacaoPrincipal` e `compartilhado/DadosEConexao`, aprovados… | Web, Android, iOS; `05-design/telas/3-aprovado/compartilhado`; auditoria do 00-compartilhado |
| DEC-032 | No `00-compartilhado`, o RF-APP-NAV-010 fecha com a personalização da ordem da navegação (Início fixo, restaurar padrão); a escolha dos atalhos do Início (`RF-INI-ATALHO-001` a… | `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/config.json`;… |
| DEC-035 | Exceção de aderência ao protótipo para as capturas do `00-compartilhado` (web, Android e iOS) abaixo de 95%: a navegação (barra, trilho, gaveta, Mais, Personalizar) segue o… | `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/config.json` |
| DEC-036 | Selo e capturas do `00-compartilhado`. (1) O selo de Família (RF-APP-NAV-006) conta os convites expirados, que o administrador precisa gerar de novo; a tela Família publica o selo… | `codigo/apps/web-app/modules/family`; `codigo/apps/app-android/feature/family`;… |
| DEC-037 | Módulo 03, textos da r09: (a) o tipo de objetivo de nome e unidade livres chama-se "Desempenho" (RF-SAU-OBJETIVO-002 muda; protótipo Objetivos e `goals.typePerformance` voltam a… | RF-SAU-OBJETIVO-002, -005; Objetivos; catálogo de textos; DIV-011, DIV-014 |
| DEC-038 | Pullover com halter usa halteres em par (`dumbbell_pair`) no catálogo de exercícios, como os exemplos dos RFs (RF-SAU-EXECUCAO-002 C01, -007 C04) | ART-EXERCICIOS; DIV-019 |
| DEC-039 | O estado `segundoPlano` da ExecucaoTreino (Live Activity no iOS, notificação fixa no Android) é só evidência (`so_evidencia`): prova o fluxo, sem nota de aderência e sem bloquear… | Roteiro de captura do 03; DIV-035 |
| DEC-043 | Resumo de músculos de um treino: primário vale 2, secundário 1; quadríceps, posteriores e panturrilhas contam como "Pernas"; nomeia quem soma 4 ou mais, até 3 nomes; se menos de… | TreinosPlano; apps (workouts) |
| DEC-044 | Sugestões de troca seguem a RN-SAU-TREINO-014 literalmente: mais músculos primários em comum, depois mesmo equipamento, depois nome; excluem o próprio exercício e os que já estão… | BibliotecaExercicios, TreinosPlano, ExecucaoTreino |
| DEC-045 | O cabeçalho do resumo do treino usa a data longa da plataforma ("terça-feira, 8 de dezembro"), sem texto do catálogo | ResumoTreino |
| DEC-046 | Salvar treino livre como novo pede o nome, preenchido com "Treino livre"; o checkbox começa desmarcado | ResumoTreino `livre`; RN-SAU-EXECUCAO-006 |
| DEC-047 | O véu da Sheet e do Dialog cobre a janela inteira, TopBar incluída (padrão nativo) | COMP Sheet; todas as plataformas |
| DEC-048 | NavigationRail ganha linhas de seção (Saúde: Treinos, Objetivos, Medidas) no tamanho large, conforme RF-APP-NAV-007 | COMP NavigationRail |
| DEC-050 | Contrato de saúde: nova consulta `ListBodyAssessments` (id, data, protocolo, nº de medidas, % de gordura estimada); comandos que criam devolvem `aggregateId` (CreateGoal →… | `codigo/contratos/health`; servico-saude; DIV-063..065 |
| DEC-052 | Rodada r12 do módulo 03 aprovada (6 telas e catálogo de textos; DIV-066..076): datas no formato do DatePicker ("Hoje · 8 dez 2026"), Objetivos em 2 colunas a partir de medium… | Responsável: "Aprovado" na thread, 2026-12-12 23:41 UTC, em resposta às 4 recomendações da rodada. |
| DEC-053 | (DEC-043 a DEC-052 são do módulo 03.) Pronto é um comando que passa (D1 da análise de 2026-12-12). O código de um módulo só começa depois de `auditoria_dev.py pronto <modulo>`… | `AGENTS.md` regra 20; `/implementar-rf`; `/sincronizar-prototipo` |
| DEC-054 | Correção mecânica sem rodada | `AGENTS.md` regras 15 e 21; `divergencias.md` |
| DEC-055 | O web abre caminho | `AGENTS.md` regra 22; `/implementar-rf` |
| DEC-056 | Ferramenta primeiro, módulo 02 antes de qualquer código | `auditoria_dev.py`; config da auditoria |
| DEC-057 | No módulo 02, o diário alimentar, a busca para registrar, a meta nutricional e as restrições ficam no módulo de código `foods` (web, Android e iOS); receitas em `recipes` e… | `11-especificacoes/02-alimentacao/config.json`; destinos do catálogo de textos; roteiro de captura do 02 |
| DEC-058 | No módulo 02, só dois elementos são do sistema e ficam fora da nota de aderência (`nativos`, com máscara): a imagem da câmera no leitor de código de barras e as barras do… | `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/config.json` |
| DEC-059 | As regras já decididas nas DIV-012 (perfil de saúde opcional com sexo e idade), DIV-014 (quarta seção "Diário" em Alimentação) e DIV-015 (qualquer adulto gerencia os dependentes)… | `01-requisitos-funcionais/00-compartilhado`, `01-identidade-e-familia`, `03-saude-e-treinos`; DIV-012, DIV-014, DIV-015 |
| DEC-060 | No módulo 02, quando a frase entre aspas de um cenário e a tela aprovada dizem o mesmo com palavras diferentes, vale a redação da tela (que é a do catálogo de textos); o cenário é… | `01-requisitos-funcionais/02-alimentacao`; DIV-081 |
| DEC-061 | Com o responsável ausente, a thread segue a decisão que parecer correta e só documenta; ele pode desfazer depois. Aplicado no módulo 02: os ajustes de frase da r07 contam como… | Módulo 02; PR 63 |
| DEC-071 | Implementação do catálogo de alimentos (módulo 02). | `codigo/contratos/nutrition/queries/SearchFoods.v1.json`; `codigo/servicos/servicos-cqrs/servico-alimentacao`;… |
| DEC-080 | A variante dev dos apps vai aos testadores pelo Firebase App Distribution (grupo `dev-testers`); o Android assina o release na CI com uma chave de upload por ambiente guardada nos… | `app-android`, `app-ios`, `.github/workflows/android-release.yml` |
| DEC-081 | Dois contextos de qualidade para o assistente | `auditoria_dev.py`; `06-qualidade/avaliacao-do-assistente`; config do módulo 04 |
| DEC-082 | As telas do assistente mostram conversas gravadas. | `05-design/telas/1-rascunho/assistente-ia`; roteiro de captura do módulo 04; `auditoria_dev.py` |
| DEC-083 | As tabelas do catálogo de ferramentas são geradas dos contratos | `01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas` |
| DEC-084 | "Responsável pelo dependente" segue o módulo dono do dado | `RF-IA-LIMITES-006`, `RN-IA-LIMITES-008`; casos `EVAL-PERM-008`, `-009` |
| DEC-085 | Cardápio por pedido sem tocar no contrato aprovado. | `RF-IA-CARDAPIO-001`; `RN-IA-CARDAPIO-*` |
| DEC-086 | Propostas com compensação em vez de commands em lote | `api-agente`; `RF-IA-PLANOS-001`, `RF-IA-REGISTRO-001`, `RF-IA-RECEITA-001` |
| DEC-088 | Qualidade do modelo por telemetria, sem portão automático | `06-qualidade/avaliacao-do-assistente`; `auditoria_dev.py`; ADR-0053 |
| DEC-089 | Modo treino: o painel é do app, não do modelo | `RF-IA-TREINO-001` a `-008`; `codigo/contratos/agent` |
| DEC-090 | Seis cartões de visualização agora, quatro depois | `05-design/telas/assistente-ia.md`; `IA-P-23` |
| DEC-091 | Limites por pedido do agente | `RF-IA-LIMITES-015`; `RNF-AGENTE-CUSTOS-003` |
| DEC-092 | Ditado transcrito no aparelho | `RF-IA-CONVERSA-015`; `IA-P-22` |
| DEC-093 | Foto na conversa além de receita, sem editar o ADR-0055 aprovado. | `RF-IA-CONVERSA-014`; `IA-P-21` |
| DEC-114 | Unidade imperial do RF-ALI-ALIMENTO-011 C02 nos apps. | RF-ALI-ALIMENTO-011 (registro de validação) |
| DEC-115 | Avisos de restrição no detalhe do alimento e "Alérgenos não informados". | RF-ALI-RESTRICAO-005; web-app, Android e iOS (Alimentos) |
| DEC-117 | Cenários só de tela ou só de serviço no registro de validação do módulo 02. | Registros de validação do módulo 02 |
| DEC-161 | O `servico-lista-de-espera` (ADR-0037) é implementado só com o lado command (a lista não tem query); os tokens dos links são HMACs de um nonce guardado com o segredo do ambiente… | `servico-lista-de-espera`, `codigo/infra`, `04-componentes/servicos-cqrs/servico-lista-de-espera` |
| DEC-162 | Riscos do review do PR 76 no `servico-lista-de-espera`: (a) as funções leem o segredo do HMAC e o de pseudonimização do Secrets Manager na partida a frio (só os nomes vão nas… | `servico-lista-de-espera`, `codigo/infra`, ADR-0037 §3 e §6 |
| DEC-165 | O `mfp-dev-preview` (landing e web-app no Amplify, em dev.my-family-pal.com) entra no pipeline: o deploy-dev o publica a cada merge na main que toque em infra, serviços, pacotes,… | `codigo/infra/envs/dev.ts`, `.github/actions/infra-setup`, `.github/workflows/deploy-dev.yml` |
| DEC-166 | O `mfp-prod-preview` passa a servir também o web-app em my-family-pal.com/app (shell e remotes), junto com a landing. Vai no mesmo deploy-prod da landing, com a aprovação do… | `codigo/infra/envs/prod.ts`, `codigo/infra/lib/preview-stack.ts` |
| DEC-120 | (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o… | `servico-saude`, contratos `health`, web-app, Android, iOS |
| DEC-121 | Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command… | `servico-saude`, `codigo/infra`, web-app, Android, iOS |
| DEC-182 | Os pontos 1 a 3 do catálogo administrativo do backoffice (um arquivo com uma seção por serviço; funções próprias para operadores, clientes conectados e trilha em… | `03-arquitetura/01-sistema/02-decisoes-adr/0069-catalogo-administrativo-unico-funcoes-do-backoffice-e-espelho-gerado.md`… |
| DEC-150 | "Sobre o app" (r13 do 01, IDF-P-20 e IDF-P-21): o FAQ vai empacotado no app, no catálogo de textos (grupo `about`); a lista de licenças é gerada no build com AboutLibraries… | `01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app` (`RN-IDF-SOBRE-005`, `RN-IDF-SOBRE-007`) |
| DEC-193 | `GetProgressHistory` só com `memberId` devolve todos os registros do membro, como o contrato já permitia (só `familyId` e `memberId` são obrigatórios). O serviço recusava com 400… | `servico-saude` (query side) |
| DEC-211 | Ferramentas de licença (ADR-0068, proposto) | ADR-0068; `codigo/apps/*` |
| DEC-213 | No tablet e no web (a partir de `expanded`), a tela Sobre o app abre no painel de detalhe da lista-detalhe da Família, com a lista visível (`RF-IDF-SOBRE-001` C03 e o README do… | roteiro de captura do 01 (itens `sobre-*`); `codigo/apps/*` (rota `family/about`) |
| DEC-214 | O código do "Sobre o app" fica no módulo de domínio `family` das três plataformas (rota `family/about` no web-app), não num módulo novo: os textos do grupo `about` já vão para os… | `11-especificacoes/01-identidade-e-familia/config.json` (`modulo_por_capacidade`); catálogo de textos |
| DEC-215 | No celular (compact), as telas do "Sobre o app" são telas internas da Família e seguem o `RF-APP-NAV-005` ("Tela interna no celular": a barra do rodapé some e a tela mostra… | web-app (e Android e iOS, pelo mesmo RF); `05-design/telas/3-aprovado/identidade-e-familia/SobreApp` |
| DEC-216 | Texto das licenças no Android. | app-android; ADR-0068 |
| DEC-217 | Accordion nos apps. | app-android, app-ios; `05-design/design-system/componentes/3-aprovado/Accordion` |
| DEC-218 | Capturas do Sobre o app no Android e no iOS. | `codigo/apps/app-android` (`AboutScreens.kt`, `FamilyUi.kt`, `MfpBrand.kt`); `capturas.json` e `aderencia-design.json`… |
| DEC-219 | Captura do FAQ aberto no Android escuro aceita por exceção. | `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/config.json` (`excecoes_aderencia`) |
| DEC-220 | (DEC-201 a DEC-219 são de outras threads.) Maestro e Playwright são testes E2E e usam tudo real, sem nenhum mock: 100% caixa preta, contra a API de dev. Testes automatizados… | `06-qualidade/estrategia-de-testes` §1 e §2.7; `RNF-MANUT-016`; ADR-0066; `codigo/e2e-mobile`; `codigo/e2e-web` |
| DEC-221 | Para o E2E ser viável, o app ganha login por e-mail e senha atrás de um toggle, habilitado só na build de dev, com AWS AppConfig e, no mobile, Firebase. Sem verificação de e-mail… | `RF-IDF-TESTE-002`, `-003`; `RNF-SEG-019`; ADR-0066 |
| DEC-222 | Criação de conta só por API | `RF-IDF-TESTE-001`; `CMD-CreateTestAccount`; ADR-0066 |
| DEC-223 | Os cenários de teste E2E cobrem o fluxo sempre a partir de uma conta vazia | `06-qualidade/estrategia-de-testes` §2.7, regra 3; ADR-0066 |
| DEC-224 | Regra do Playwright e do Maestro: otimizar os fluxos para cobrir o máximo de cenários possíveis numa única iteração (jornadas longas e encadeadas, não um fluxo por tela) | `06-qualidade/estrategia-de-testes` §2.7, regra 4; READMEs de `codigo/e2e-mobile` e `codigo/e2e-web`; `AGENTS.md` |
| DEC-225 | A comparação de design com o protótipo usa só capturas de estado (Roborazzi, swift-snapshot-testing e a captura de design do web com simulados, `capturar-web.cjs`, que não é E2E).… | ADR-0066, decisão 6; `06-qualidade/auditorias-de-desenvolvimento` |
| DEC-226 | O login por senha usa o mesmo pool do Cognito (`USER_PASSWORD_AUTH`) e emite os mesmos tokens. Só contas de teste têm senha: e-mail gerado pelo servidor no domínio reservado… | ADR-0066, decisões 2 e 3; `codigo/infra`; `servico-identidade-familia` |
| DEC-227 | Uma flag por fonte (ADR-0013): `auth.password-sign-in.enabled` no AWS AppConfig (servidor; o web recebe por `QRY-GetFeatureFlags`, que passa a ser a rota do `/api/flags`… | ADR-0066, decisão 3; `codigo/contratos/flags/flags.yaml` |
| DEC-228 | `CMD-CreateTestAccount` e `CMD-DeleteTestAccount` exigem uma chave (`x-mfp-test-key`) guardada no Secrets Manager de dev e no `.env` local (`MFP_E2E_TEST_KEY`), para a API não… | ADR-0066, decisão 4; `RN-IDF-TESTE-003`, `-008`, `-010`, `-011` |
| DEC-229 | O formulário de e-mail e senha é recurso de teste da build de dev: usa componentes aprovados e textos do catálogo (`intro.test*`), mas não tem estado no protótipo da tela `Login`… | `RF-IDF-TESTE-002`; capacidade `login-de-teste` |
| DEC-230 | Os fluxos Maestro deixam de ser um por item do roteiro de captura e viram jornadas por módulo (`flows/<modulo>/NN-<jornada>.yaml`). O que o E2E não alcança (convite expirado, erro… | ADR-0066, decisões 1 e 6; `codigo/e2e-mobile` |
| DEC-231 | O E2E (Maestro e Playwright) deve ter a cobertura mais alta possível de todos os casos de uso dos requisitos, sem mocks | `06-qualidade/estrategia-de-testes` §2.7, regra 7; `RNF-MANUT-016`; ADR-0066, decisão 7 |
| DEC-232 | A cobertura E2E é registrada numa matriz por RF, cenário e plataforma (`cobertura-e2e.json` em cada módulo da auditoria de desenvolvimento): `coberto` com a jornada ou… | ADR-0066, decisão 7; `06-qualidade/auditorias-de-desenvolvimento` |
| DEC-233 | O catálogo de flags é `codigo/contratos/flags/flags.json` (JSON, não YAML): o CDK, os serviços e os clientes leem o mesmo arquivo sem um analisador a mais. A pilha `flags` do CDK… | `codigo/contratos/flags`; `codigo/infra/lib/flags-stack.ts`; ADR-0066 |
| DEC-234 | A chave de teste (`x-mfp-test-key`) é gerada pelo CDK no Secrets Manager de dev (`mfp/dev/identity/test-account-key`), sem passo manual. Quem roda o E2E lê o valor com o perfil… | `codigo/infra/lib/services/identidade-familia-stack.ts`; `07-devops/ambientes`; `RN-IDF-TESTE-005` |
| DEC-235 | As rotas de conta de teste não têm limite próprio de requisições: valem o limite do estágio da API e o teto de 200 contas vivas. Limite por rota na HTTP API acoplaria a pilha da… | `RN-IDF-TESTE-008`; ADR-0066 |
| DEC-236 | A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão… | `@mfp/web-auth`, `core/auth` (Android), `MFPAuth` (iOS); `RF-IDF-TESTE-002` |
| DEC-237 | Nos apps, o login de teste só existe na build de dev: no Android a fiação fica em `app/src/dev` (`VariantTestSignIn`, com Remote Config só em `devImplementation`) e a de… | `codigo/apps/app-android`, `codigo/apps/app-ios`; `RN-IDF-TESTE-006`; `RF-IDF-TESTE-003` |
| DEC-239 | `codigo/e2e-web` é um pacote do workspace pnpm (`@mfp/e2e-web`) com `@playwright/test` fixado como dependência de desenvolvimento: a suíte é código do produto e precisa da mesma… | `codigo/e2e-web`, `codigo/e2e-mobile/scripts`; ADR-0066 |
| DEC-240 | Nos serviços CQRS, `main/container.ts` é a entrada da Lambda e só monta adaptadores da AWS (recusa `STORE`, `TOKEN_CIPHER` e `MAILER` que não sejam `dynamodb`, `kms` e `ses`);… | `codigo/servicos/servicos-cqrs` (todos os serviços e o template); ADR-0067 |
| DEC-241 | As peças locais do `@mfp/service-kit` moram no subpath `@mfp/service-kit/local` (`InMemoryIdempotencyStore`, identidade por `x-dev-actor`, cifra local e a chave de… | `codigo/pacotes/service-kit`; ADR-0067 |
| DEC-242 | Na lista de espera, o segredo local do HMAC e os padrões locais (`withLocalDefaults`) moram em `main/local.ts`; a configuração da Lambda exige `WAITLIST_SECRET`. Na saúde,… | `servico-lista-de-espera`, `servico-saude`; ADR-0067 |
| DEC-243 | No web, o que é só local mora num arquivo `*.local.ts(x)` com um gêmeo `*.release.ts(x)` (que exporta `undefined` ou o vazio). O build de produção troca um pelo outro… | `codigo/apps/web-app`, `web-admin-app`, `landing-page`, `codigo/pacotes/web-runtime`, `web-auth`… |
| DEC-244 | A flag `dev.fakeAdapters` só existe dentro do build local (escolhe entre os perfis memória e completo do `pnpm local:up`): a leitura dela fica no arquivo `*.local` (gancho… | `codigo/pacotes/web-config`, módulos do web-app; ADR-0067 |
| DEC-245 | Módulos web sem serviço recebem em dev e prod um adaptador vazio ou indisponível, nunca o simulado: no web-app, `home`, `foods`, `recipes`, `menu` e `assistant` listam vazio; no… | web-app, web-admin-app; ADR-0067 |
| DEC-246 | A checagem de artefatos aceita, por nome, código real que parece simulado: `InMemorySessionStore` (o web-auth guarda os tokens em memória de propósito), `InMemoryCacheStore`… | `codigo/infra/scripts/verificar-sem-mock.ts`; ADR-0067 |
| DEC-248 | A checagem `verificar-sem-mock` roda: no synth (`lib/paths.ts` passa cada `dist/` antes de virar asset, o que cobre o deploy feito à mão; aspecto `NoLocalModeGuard` contra Lambda… | `codigo/infra`, `.github/workflows`; ADR-0067 |
| DEC-249 | O login de teste e a criação de contas de teste do ADR-0066 são código real e podem estar nos artefatos de prod com o interruptor desligado. A checagem não reprova a presença… | `codigo/infra/scripts/verificar-sem-mock.ts`; ADR-0067, ADR-0066 |
| DEC-260 | Os casos de teste ficam na seção de cada RF, numa tabela depois dos cenários (uma linha por cenário `C01`…, casos a mais `T01`…, e uma coluna por camada com os componentes). A… | `01-requisitos-funcionais/_template-modulo`; `10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py`;… |
| DEC-261 | Quatro camadas: unitário (unidade isolada com dublês, sem tela e sem pilha HTTP), mockado (tela desenhada ou integração com dados e adaptadores simulados), screenshot (captura de… | `06-qualidade/estrategia-de-testes` §2.9; `06-qualidade/validacoes` |
| DEC-263 | Na auditoria de desenvolvimento, cada caso × componente precisa de teste na camada declarada: unitário e mockado por linha do registro com `Nível` da camada e `passou`; screenshot… | `auditoria_dev.py`; `06-qualidade/auditorias-de-desenvolvimento/README.md`; `06-qualidade/estrategia-de-testes` §2.7 e… |
| DEC-265 | Fim da transição de `DEC-262`: com os casos de teste dos módulos 00 a 07 aprovados, RF sem a tabela Casos de teste ou com casos ainda não aprovados numa rodada passa a ser falha… | `10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py`; `06-qualidade/estrategia-de-testes/README.md` §2.9;… |
| DEC-266 | Casos de teste do módulo 01 (opção A): Mockado fica só onde já há teste; as células Mockado e Screenshot sem teste são retiradas (117 e 104 células; Screenshot sem estado aprovado… | `01-requisitos-funcionais/01-identidade-e-familia` (tabelas Casos de teste); `revisao_requisitos.py`… |
| DEC-291 | A camada mockado do iOS (DEC-261) usa o ViewInspector (`nalexn/ViewInspector`, versão exata): as telas SwiftUI são montadas com o modelo e os adaptadores em memória e o teste lê e… | `codigo/apps/app-ios/Packages/Features/Family/Package.swift`; `06-qualidade/estrategia-de-testes` §2.9 |
| DEC-300 | Aprovado pelo Guilherme em 2026-12-14 (PQ-062, "Aceito as sugestões" na thread): | `@mfp/web-auth`, `RF-IDF-AUTH-006`, `RNF-WEB-SEG-001`, `03-arquitetura/01-sistema/05-seguranca-e-autenticacao` |
| DEC-301 | Rotas do token handler: `POST /api/auth/v1/token` (troca o código do managed login no servidor, então o refresh token de um login Google nunca chega ao navegador), `/refresh` e… | `servico-identidade-familia/query-side` (`adapters/inbound/auth/token-handler.ts`) |
| DEC-302 | CSRF do token handler: cookie `SameSite=Strict`, cabeçalho obrigatório `x-mfp-auth: 1` (fora da lista de CORS, então uma página de outro site não consegue mandar) e, quando o… | idem |
| DEC-303 | `POST /api/auth/v1/session` (guardar no cookie o refresh token de um login por senha) só existe onde há contas de teste do E2E (ADR-0066), nunca em prod; o handler valida o token… | idem; `identidade-familia-stack.ts` |
| DEC-304 | O token handler é uma Lambda do lado query do `servico-identidade-familia` (`mfp-<env>-identidade-familia-tokenhandler`), sem autorizador JWT e sem nenhuma permissão AWS (só chama… | `codigo/infra`, `@mfp/web-config`, `@mfp/web-runtime` |
| DEC-305 | O login web não depende do token handler: se `/api/auth/v1/token` não existe, falha (5xx) ou não responde, o callback troca o código direto no Cognito e essa sessão renova com o… | `@mfp/web-auth` (`cognito-session-provider.ts`), RF-IDF-AUTH-009 |
| DEC-311 | Preferências do próprio membro que valem em todos os aparelhos (dispensa de aviso, dispensa dos primeiros passos, atalhos do Início e ordem da navegação) ficam no servidor, num… | ADR-0070; `03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md`;… |
| DEC-314 | A auditoria de prontidão (`revisao_requisitos.py auditar`) aceita como "Tela desenhada" uma tela aprovada de outro módulo (`05-design/telas/3-aprovado/<outro>/`) cuja linha… | `10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py` |
| DEC-317 | ADR-0078 na alimentação: o que fica fora de `versions` e como a exclusão conta (detalhe da DEC-900). | ADR-0078; DEC-900, DEC-338; `servico-alimentacao`; `codigo/contratos/nutrition/read-scopes.json` |
| DEC-318 | Como o serviço guarda e usa o plano em vigor em cada dia (detalhe da INI-P-19). | Rodada r11 do 07 (INI-P-19, INI-P-20); RN-INI-PAINEL-005, -007 e -009; RN-INI-PASSOS-005; ADR-0078; `servico-saude` |
| DEC-320 | Na família nova, o aviso "Ainda não há cardápio para esta semana" espera o guia. | `RN-INI-RESUMO-002`; `InicioPainel`, estado `vazio`; web, e Android e iPhone quando o painel entrar |
| DEC-332 | Receitas no Android sem a captura `large`. | `codigo/apps/app-android/feature/recipes/src/test/.../capturas/Moldura.kt`,… |
| DEC-333 | "Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal). | `codigo/servicos/servicos-cqrs/servico-alimentacao/*/src/domain/local-date.ts`, clientes HTTP de alimentação do web,… |
| DEC-335 | `TransactionConflict` do DynamoDB é alteração concorrente nos outros serviços | `codigo/servicos/servicos-cqrs/{servico-alimentacao,servico-lista-de-espera,_template-servico}/command-side` |
| DEC-339 | Casos de teste do módulo 02 (opção A, como a DEC-266 do 01): | `01-requisitos-funcionais/02-alimentacao` (tabelas Casos de teste) |
| DEC-340 | Câmera no E2E do módulo 02: | `01-requisitos-funcionais/02-alimentacao` (casos de teste de RF-ALI-ALIMENTO-002 e RF-ALI-DIARIO-004) |
| DEC-341 | Pedidos do cardápio no serviço (`options.constraints`, PR 188, DEC-438): | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side` (`domain/menu.ts`, `application/menu-commands.ts`) |
| DEC-342 | Alimentação no Android de dev: | `codigo/apps/app-android/app/src/{dev,prod,live}` |
| DEC-343 | Alimentação no iOS de dev: | `codigo/apps/app-ios` (`MyFamilyPal/Live/LiveDependencies.swift`,… |
| DEC-344 | Alimentação visível no web-app de prod, antes do G0 do 02. | `codigo/infra/envs/prod.ts`, `codigo/infra/test/web-app-modules.test.ts` |
| DEC-350 | O login de teste vira o login por e-mail e senha do produto, ainda atrás de toggle, para reduzir o risco de recusa na App Store (Diretriz 4.8, RISCO-001). Promove `BL-IDF-AUTH-01`… | `01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha`, `login-de-teste`, ADR-0071 |
| DEC-351 | Telas do login por e-mail e senha aprovadas (r26 do 01). | `05-design/telas/3-aprovado/identidade-e-familia`, `RN-IDF-SENHA-003`, `-005` |
| DEC-352 | Textos dos e-mails aprovados (IDF-P-22, PQ-341): | `autenticacao-email-senha/regras-de-negocio` |
| DEC-353 | Limite de códigos também para reenviar e "Esqueci minha senha" (IDF-P-23, PQ-342): | `RN-IDF-SENHA-008`, `servico-identidade-familia` |
| DEC-354 | RISCO-029 aceito (IDF-P-24): | `08-governanca/riscos` (RISCO-029), ADR-0071 |
| DEC-355 | Login por senha do web-app passa pelo token handler (cr01 IDF-012). | `servico-identidade-familia/query-side` (token handler); DEC-300; ADR-0071 |
| DEC-371 | App do iOS: a tela não espera a leitura alcançar o comando. | `codigo/apps/app-ios/Packages/Features/Family` (`FamilyModels.swift`, `FamilyTests.swift`) |
| DEC-372 | App do iOS: recuo e janela no lugar da espera única (pedido da revisão do PR 139). | `codigo/apps/app-ios/Packages/Features/Family` (`FamilyModels.swift`: `FamilyFlash.Change`, `settleDelays`;… |
| DEC-373 | O membro escolhido em Saúde é um só para as três seções (RN-APP-NAV-008, RF-APP-NAV-007 C02). | `codigo/apps/web-app/shell/src/layout/AppLayout.tsx`; `codigo/apps/app-android/core/navigation`, `feature/goals`,… |
| DEC-374 | Web: voltar a um destino retoma a rolagem (RF-APP-NAV-003 C01). | `codigo/apps/web-app/shell/src/layout/AppLayout.tsx` (`useDestinationScroll`),… |
| DEC-375 | Android: o seletor de seção de Saúde fica na tela ao carregar e no erro. | `codigo/apps/app-android/feature/goals` (`GoalsScreen.kt`, `ProgressScreen.kt`) |
| DEC-376 | Jornada do módulo 00 (navegação e dados): o que ela não promete. | `codigo/e2e-web/journeys/00-compartilhado`, `codigo/e2e-mobile/flows/00-compartilhado`,… |
| DEC-377 | Web: retomar um destino guarda a rolagem do elemento que rolou, seja qual for. | `codigo/apps/web-app/shell/src/layout/AppLayout.tsx`; `RF-APP-NAV-003` C01 |
| DEC-378 | Web: exercício adicionado ao treino entra com alvo em cada série. | `codigo/apps/web-app/modules/workouts` (`domain/plan.ts`, `fake-library-gateway.ts`); `RF-SAU-EXERCICIO-001` C05,… |
| DEC-379 | Web, Treinos: a tela espera a leitura alcançar o comando. | `codigo/apps/web-app/modules/workouts` (`library-common.tsx`, `LibraryPages.tsx`); `RF-SAU-EXERCICIO-003` C01,… |
| DEC-380 | Web, Treinos: a tela confia no que acabou de salvar até a leitura mostrar o mesmo. | `codigo/apps/web-app/modules/workouts` (`PlanPages.tsx`); `RF-SAU-TREINO-011` C03, `RF-SAU-TREINO-003` C01,… |
| DEC-381 | Web, Treinos: o que o serviço recusava ou a tela escondia. | `codigo/apps/web-app/modules/workouts` (`http-library-gateway.ts`, `LibraryPages.tsx`, `PlanPages.tsx`);… |
| DEC-382 | Jornada 05 (exercícios e treinos) no web: o que ela não promete. | `codigo/e2e-web/journeys/03-saude-e-exercicios/05-exercicios-e-treinos.spec.mjs`;… |
| DEC-383 | Web-app, Treinos: o rascunho do treino novo é de um membro só. | `codigo/apps/web-app/modules/workouts` (`PlanPages.tsx`, `tests/rf-sau-treino-003.test.tsx`) |
| DEC-384 | Recuo com confirmação no web e no Android (DEC-372 levada aos outros apps). | `codigo/apps/web-app/modules/workouts` (`library-common.tsx`, `PlanPages.tsx`, `tests/settle-after-command.test.tsx`),… |
| DEC-385 | Duas alterações seguidas no mesmo treino: o serviço respondia 500 e a tela mostrava a alteração como salva. | `codigo/servicos/servicos-cqrs/servico-saude/command-side` e `servico-identidade-familia/command-side`… |
| DEC-386 | Regressão do recuo do PR 147 no web: a lista aberta logo depois de criar a família ficava em "Você não tem acesso a esta família". | `codigo/apps/web-app/modules/family/src/adapters/inbound/ui/state.ts`,… |
| DEC-387 | Depois de salvar ou descartar a sessão, a lista de treinos ainda dizia "Treino em andamento". | `codigo/apps/web-app/modules/workouts/src/application/session-use-cases.ts` |
| DEC-415 | Texto do aviso quando a atualização falha com dados na tela. | Web, Android, iOS; catálogo de textos (`data.refreshFailedShowing`); RF-APP-DADOS-002/-003 |
| DEC-435 | Os contratos do api-agente passam a exigir no schema o que as regras aprovadas já dizem (code review cr01, AST-007 a AST-010). | `codigo/contratos/agent/` (`SendMessage`, `RateAssistantMessage`, `GetConversation`, `MessageStreamEvent`),… |
| DEC-436 | Uma ferramenta por operação no plano de treino: `get_workout_plan` e `set_workout_plan` (code review cr01, AST-012). | `codigo/contratos/health/`, `01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/uso-via-assistente`,… |
| DEC-388 | Objetivos e Medidas no web: a lista ficava atrás do comando, e "Treino em andamento" seguia na lista depois de salvar. | `codigo/apps/web-app/modules/goals/src/adapters/inbound/ui/state.ts`, `GoalFormPages.tsx`;… |
| DEC-389 | Jornada 00 (navegação) revista depois do Início novo e da ADR-0070, e o destino aberto pelo teclado perdia o foco. | `codigo/pacotes/ui-web/src/navigation.tsx`; `codigo/e2e-web/journeys/00-compartilhado/01-navegacao-e-dados.spec.mjs`;… |
| DEC-465 | iOS: os testes das recargas depois de um comando seguem as esperas, não o relógio. | `codigo/apps/app-ios/Packages/Features/Family/Sources/MFPFeatureFamily/Adapters/Inbound/FamilyModels.swift`,… |
| DEC-466 | Web: o perfil do membro segue a regra do app para leitura que falha. | `codigo/apps/web-app/modules/family/src/adapters/inbound/ui/state.ts`; `tests/rf-idf-familia.test.tsx`,… |
| DEC-437 | Contratos administrativos do 05: dado pessoal fora da URL, promover só promove, motivo condicional e papéis sem repetição (code review cr01, BKO-007, -009, -011, -012). | `codigo/contratos/_ferramentas/admin_contracts.py`, `codigo/contratos/*/admin/`,… |
| DEC-467 | Web, tela do treino: a leitura que confirma uma alteração tem de ser mais nova que a do começo. | `codigo/apps/web-app/modules/workouts/src/adapters/inbound/ui/PlanPages.tsx`; `tests/rf-sau-treino-011.test.tsx` |
| DEC-439 | As specs do Início apontam para o módulo `home` que já existe, e não para um módulo por capacidade (code review cr01, INI-010). |  |
| DEC-438 | O `GenerateWeeklyMenu` passa a aceitar os pedidos do cardápio (code review cr01, AST-006). |  |
| DEC-455 | Apps de dev e de prod, Android e iOS, no Firebase App Distribution. Prod passa a ter um grupo `prod-testers` no projeto Firebase `my-family-pal`: o job `prod` do… | `.github/workflows/android-release.yml`; `codigo/apps/app-ios/scripts/distribute.sh`;… |
| DEC-468 | Aderência ao design compara capturas de estado; as exceções do módulo 00 passam para as capturas nativas (extensão da DEC-042). | `06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py`, `comparar-design.cjs`;… |
| DEC-469 | A CI trava fluxo novo na variante Mock em `codigo/e2e-mobile`; a lista dos que existem é dívida que só diminui. | `codigo/e2e-mobile/scripts/check-black-box.mjs`, `check-black-box.test.mjs`; `.github/workflows/ci-e2e.yml` |
| DEC-470 | Depois de um comando, a tela relê até a leitura trazer o efeito do próprio comando; e conta recém-criada que a leitura ainda não tem não devolve a pessoa aos termos. | `feature/family/.../FamilyViewModels.kt`, `core/common/.../NewAccount.kt`, `feature/account/.../AccountUseCases.kt`… |
| DEC-471 | iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos. | `FamilyModels.swift`, `AccountModels.swift`, `MFPCommon/NewAccount.swift` (iOS); `core/common/.../NewAccount.kt`,… |
| DEC-472 | Para um PR entrar, vale o portão por PR: só os RFs que ele toca. | Todo PR que toca RF; `06-qualidade/auditorias-de-desenvolvimento`; `AGENTS.md`, seção 7 |
| DEC-473 | Convite lido logo depois de criado: o cliente relê antes de dizer que não está disponível. | `web-networking` (`readUntilProjected`), `landing-page`, `web-app` (família), `app-android` e `app-ios`… |
| DEC-475 | Decisões arquivadas que a auditoria ainda usava. | `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/config.json`;… |
| DEC-476 | Dois portões, com as respostas do responsável (ADR-0077). | ADR-0077; `06-qualidade/estrategia-de-testes`; `AGENTS.md`, seção 7 |
| DEC-482 | Caso que o E2E não alcança passa para outra camada na tabela de casos de teste. | `revisoes/2026-12-17-portoes-e-casos-sem-e2e`; `cobertura-e2e.json` dos módulos 00 e 01; DEC-476 |
| DEC-483 | A lista de convites pendentes devolve só o convite mais recente de cada pendente. | `query-side/src/application/queries.ts` do serviço de identidade e família; RN-IDF-CONVITE-009, RN-IDF-CONVITE-012;… |
| DEC-485 | Android: a Saúde lê os registros de cada membro numa consulta só. Abrir Saúde ou Medidas no Android fazia, por membro visível, `ListGoals`, `ListBodyAssessments` e um… | `codigo/apps/app-android/feature/goals/src/main/kotlin/com/myfamilypal/feature/goals/adapters/outbound/HttpHealthGateway… |
| DEC-500 | As ideias do post da Netflix sobre isolar, observar e controlar agentes entram nos requisitos e na arquitetura do assistente como proposta. Pedido do responsável na thread: "vamos… | ADR-0072; `02-requisitos-nao-funcionais/02-por-componente/api-agente`;… |
| DEC-510 | Reduzir agora os alarmes do CloudWatch, enquanto o custo ainda é pequeno. O aviso de free tier (9,14 de 10 alarmes em um dia e meio) levou à leitura das contas: 87 alarmes e 226… | ADR-0073; `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/alertas-e-slos.md` §2; `codigo/infra` |
| DEC-521 | Receitas da planilha do responsável entram só com ingredientes e quantidades. | `08-governanca/backlog/README.md` (`BL-ALI-CARGA-02`); ADR-0074 item 8 |
| DEC-523 | Auditorias como portão. | Todos os módulos; `pronto` e `gate` da `auditoria_dev.py`; DEC-472, DEC-476 |
| DEC-525 | Execução de treino: cinco regras. | `RN-SAU-EXECUCAO-003`, `-004`, `-006`, `-013`, `RF-SAU-EXECUCAO-005`, ADR-0039, contrato de saúde (a mudar na rodada do… |
| DEC-526 | Alimentação: quatro regras. | `RN-APP-NAV-008`, `RF-ALI-DIARIO-002`, `RF-ALI-CARDAPIO-008`, `RN-ALI-CARDAPIO-009`, `RN-ALI-DIARIO-001`, `-007` (a… |
| DEC-531 | Android: o item salvo aparece na volta (RN-APP-DADOS-008, FL-APP-DADOS-03) como no web do PR 228. (1) Objetivos: o `HealthUseCases` vira um só no app (`@Singleton`) e guarda o… | `codigo/apps/app-android` (`:core:designsystem`, `:feature:family`, `:feature:goals`, `:feature:workouts`) |
| DEC-532 | iOS: o item salvo aparece na volta (RN-APP-DADOS-008, FL-APP-DADOS-03) como no Android (DEC-531), guardado por conta. | `codigo/apps/app-ios` (`MFPDesignSystem`, `MFPFeatureFamily`, `MFPFeatureGoals`, `MFPFeatureWorkouts`) |
| DEC-560 | O resumo do treino passa a ser a última página da execução, depois do último exercício, para que salvar não dependa de achar "Concluir treino" e de mais um botão noutra tela.… | ExecucaoTreino, ResumoTreino, `FL-SAU-EXECUCAO-01`, `RF-SAU-EXECUCAO-007`, `-008` (a mudar na rodada do 03) |
| DEC-565 | Escolhas da etapa B no web que o protótipo não mostra. | Web, depois Android e iOS; ExecucaoTreino e ResumoTreino; RF-SAU-EXECUCAO-001, 002, 004, 005, 007, 008 e 012 |
| DEC-566 | Pular um exercício vale só para o dia. | Serviço de saúde, `CMD-FinishWorkoutSession`; `RF-SAU-EXECUCAO-008`; `RN-SAU-EXECUCAO-006` |
| DEC-569 | Três respostas do responsável sobre testes e divergências da execução de treino. | RF-SAU-EXECUCAO-002, 004 e 006; web, Android e iOS |
| DEC-570 | Teclado e folhas: duas regras. (1) Com o teclado aberto, o painel de descanso vira uma linha com o tempo e "Pular", acima de "Registrar série". (2) Fechar uma folha com algo… | `RN-APP-TELA-003`, `RN-APP-TELA-006`; APP-P-11, APP-P-12 |
| DEC-572 | O app segue o tema do sistema por padrão, e o membro pode mudar | `RNF-USAB-003`; ADR-0079; `BL-IDF-TEMA-01`; APP-P-14 |
| DEC-573 | O estado `padrao` do protótipo NavegacaoPrincipal fica sem selo; | NavegacaoPrincipal; roteiro de captura do 00; APP-P-16 |
| DEC-575 | Textos da pergunta de descarte das folhas aprovados: | RF-APP-TELA-002; `sheet.discardTitle`, `sheet.keepEditing` e `sheet.discard` do catálogo de textos |
| DEC-630 | O Snackbar fica acima do botão principal da tela, nunca por cima dele | Snackbar; NavegacaoPrincipal (`salvo`); PQ-366, DIV-158 |
| DEC-631 | Fechar uma folha depois de mudar só uma escolha também pede confirmação, | RN-APP-TELA-006; Sheet; PQ-368 |
| DEC-632 | Barra com "Próximo" no teclado numérico, só no iPhone. | iOS; TecladoEFolhas; PQ-370 (PR 266) |
| DEC-633 | Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme | Android; ADR-0080; PQ-369 (PR 259) |
| DEC-634 | Escolhas de implementação da primeira rodada do 00 confirmadas: | PRs 256, 259, 265 e 266 |
| DEC-635 | Rodada r15 do módulo 00 aprovada, com a pergunta de descarte "Descartar o que você mudou?" | APP-P-17; RF-APP-TELA-002, RN-APP-TELA-006; `sheet.discardTitle`; telas DadosEConexao, NavegacaoPrincipal e… |
| DEC-636 | As capturas com o teclado aberto, no Android e no iPhone, valem só como evidência, sem nota de aderência. | PQ-374; RF-APP-TELA-001 e 002; `so_evidencia` no roteiro de captura do 00; DEC-006 e DEC-039 |
| DEC-637 | O ícone do app Android também muda com o tema, | Android; ADR-0080; PR 259 |
| DEC-639 | No iPhone, a foto da folha sendo arrastada vale só como evidência, sem nota de aderência. | PQ-376; RF-APP-TELA-002 C01; `so_evidencia` de `tela-folha-arrastando` no roteiro de captura do 00; DEC-636 |
| DEC-600 | Revisão de PR com skill, log no próprio PR e thread nova. | `AGENTS.md`, seção 7, regra 25; `.claude/skills/revisar-pr`; `08-governanca/atas-e-decisoes/revisoes-de-pr` |
| DEC-601 | A thread de revisão pode mergear sozinha o PR que ela aprovou. | `AGENTS.md`, seção 7, regras 15 e 25; `.claude/skills/revisar-pr`, seção 7 |
| DEC-602 | As imagens das auditorias de desenvolvimento ficam em `~/projects/my-family-pal-screenshots/`, no Mac do responsável, fora do repositório. | `06-qualidade/auditorias-de-desenvolvimento` (`auditoria_dev.py pasta-imagens`) |
| DEC-611 | Só o convite mais recente de cada pessoa pode ser cancelado. | `command-side/src/domain/rules.ts` do serviço de identidade e família; RN-IDF-CONVITE-011; PQ-372 |
| DEC-612 | Exceção de portão vale só para o PR que o responsável liberar. | ADR-0077; DEC-476, DEC-481 |
| DEC-614 | O PR 267 fica como entrou, sem três rodadas seguidas no iPhone. | `revisoes-de-pr/pr-267.md` |
| DEC-616 | `RenewInvite` e `CreateAccountLinkInvite` listam também `EVT-InviteExpired`, com a nota "quando o convite anterior já venceu". | `codigo/contratos/family/commands/`; `catalogo-identidade-familia.md`; PQ-372 |
| DEC-618 | A jornada `03-convites-com-aceite-pelo-web` do iOS volta à suíte no Xcode 27.3. | `codigo/e2e-mobile`; `cobertura-e2e.json` do módulo 01; backlog, EP-26 |
| DEC-619 | O serviço diz ao app de qual família a pessoa foi removida. | `GetMyContext.v1.json`; `servico-identidade-familia`; módulo `family` do web, do Android e do iPhone;… |
| DEC-641 | A tela em inglês da busca de exercícios está aprovada. | RF-SAU-EXERCICIO-001; protótipo `BibliotecaExercicios`; PR 264; DIV-169 |
| DEC-642 | Três desenhos de treino aprovados. | RF-SAU-TREINO-012; RF-SAU-EXERCICIO-005, -006; protótipos `TreinosPlano`, `BibliotecaExercicios`, `ExecucaoTreino` |
| DEC-643 | Dois desenhos de Objetivos aprovados. | RF-SAU-OBJETIVO-001, -007; RN-SAU-OBJETIVO-009; protótipo `Objetivos`; DIV-170 |
| DEC-644 | Aviso ao sair do treino no web com algo ainda sendo salvo. | RF-SAU-EXECUCAO-009 C01; RN-SAU-EXECUCAO-010; cr01 SAU-007; web-app |
| DEC-645 | Padrão de séries de um exercício novo no treino: 3 × 12 repetições, ou 3 × 60 s quando o registro é por tempo, nas três plataformas. | RN-SAU-TREINO-015; RF-SAU-EXERCICIO-001 C05; RF-SAU-TREINO-015 C01; DIV-217; app-ios |
| DEC-646 | Catálogo de exercícios com o CSV e "por lado" (r27 do 03). | RN-SAU-EXERCICIO-002; ART-EXERCICIOS; BibliotecaExercicios; FB-EXR-03, FB-EXR-04 |
| DEC-647 | Em libras e polegadas, a tela mostra até uma casa decimal. | RN-IDF-MEMBRO-019; RN-SAU-EXECUCAO-016; RN-SAU-PROGRESSO-012; RF-SAU-EXECUCAO-013; RF-SAU-PROGRESSO-009 |
| DEC-648 | As unidades do 03 entram como dois RFs novos, não como cenários em cada RF. | RF-SAU-EXECUCAO-013; RF-SAU-PROGRESSO-009 |
| DEC-649 | Sem estados novos nos protótipos para as unidades. | RF-SAU-EXECUCAO-013; RF-SAU-PROGRESSO-009 |
| DEC-650 | O título padrão de um objetivo novo é gerado na unidade de quem cria e guardado como texto | RN-SAU-OBJETIVO-001; RN-SAU-PROGRESSO-012; RF-SAU-PROGRESSO-009 C05 |
| DEC-657 | A captura do peso corporal no compact do iPhone entra com 94,9% de aderência. | RF-SAU-EXECUCAO-002 (app-ios), DEC-067, PR 384 |
| DEC-660 | As validações de código e de qualidade são por capacidade; a auditoria de requisito continua por módulo. Palavras dele: "as threads continuam trabalhando por modulo, mas as… | ADR-0081; `auditoria_dev.py gate`; `AGENTS.md`, regras 18 e 22 |
| DEC-661 | No portão de código, só os RFs que o PR toca bloqueiam | ADR-0081, itens 3 e 4; `auditoria_dev.py gate` |
| DEC-662 | A dívida antiga do RF tocado bloqueia o PR nos componentes que ele muda, e a thread do PR resolve; o caso planejado para E2E que ainda não tem jornada só bloqueia o portão de… | ADR-0081, item 4; `auditoria_dev.py gate` |
| DEC-663 | A feature só conta como implementada com o E2E dela passando contra dev; o PR entra antes, sem bloquear por isso. | ADR-0081, itens 4 e 5; `auditoria_dev.py gate`, `testes` e `specs`; `06-qualidade/estrategia-de-testes`, §2.7 e §2.9;… |
| DEC-670 | O jeito de trabalhar no projeto fica num documento de governança, "Ways of working", e o `AGENTS.md` aponta para ele. Palavras dele: "Adicione na pasta de governança um 'Ways of… | `08-governanca/ways-of-working.md`; `AGENTS.md`, seção 7, regra 26 |
| DEC-671 | Ao terminar um build ou teste Android, encerrar o Gradle com `./gradlew --stop`. | `AGENTS.md`, seção 7, regra 27; `08-governanca/ways-of-working.md`, seção 6; `codigo/apps/app-android` |
| DEC-672 | Seis regras do ways of working confirmadas. | `08-governanca/ways-of-working.md`; `AGENTS.md`, seção 7, regras 26 e 27; `.claude/skills/revisar-pr`;… |
| DEC-673 | Quem implementa algo novo escreve o próprio E2E, e a feature só conta como implementada com ele; a thread do E2E cuida só do passivo. | `08-governanca/ways-of-working.md`; `AGENTS.md`, seção 7, regra 24; skill `/revisar-pr` |
| DEC-720 | A recusa do serviço por falta de permissão continua com o erro genérico nos três apps. Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela… | módulo `family` do web, do Android e do iPhone; `revisoes-de-pr/pr-281.md` |
| DEC-721 | A mensagem do convite traz o nome da família. | catálogo de textos (`share.message`); módulo `family` do web, do Android e do iPhone; RF-IDF-CONVITE-002 C01 |
| DEC-730 | Fila de entrada na `main` e nada de branch empilhada. (1) Cada PR parte da `main` e traz só o seu trabalho: uma plataforma não parte da branch de outra, e o PR que depende de… | `08-governanca/ways-of-working.md` §3; `AGENTS.md`, seção 7, regras 17 e 28; skills `/implementar-rf`, `/merge-seguro`… |
| DEC-731 | Capturas só no fim e só das telas tocadas. | `auditoria_dev.py` (`captura_velha`, `capturas_a_refazer` no `gate.json`); `08-governanca/ways-of-working.md` §3;… |
| DEC-732 | PRs menores: um por RF ou por capacidade e plataforma, com teto de cerca de 1.500 linhas de código de produto escrito à mão | `08-governanca/ways-of-working.md` §3; `AGENTS.md`, seção 7, regra 28; skills `/implementar-rf` e `/revisar-pr`;… |
| DEC-780 | Limpeza de worktrees. (1) A thread remove a própria worktree quando o trabalho acaba (PR mergeado ou fechado, nada sem commit, nada fora do remoto), sem pedir ok. (2) A limpeza… | `08-governanca/ways-of-working.md` §6, regra 7; `AGENTS.md`, seção 7, regra 27; skill `/iniciar-trabalho` |
| DEC-791 | Merge de PR não pede mais ok do responsável. | `AGENTS.md`, seção 7, regras 15, 18 e 25; `08-governanca/ways-of-working.md` §3 |
| DEC-792 | Onde cada thread roda: nuvem ou Mac. | `AGENTS.md`, seção 1 e seção 7, regras 14, 25 e 27; `08-governanca/ways-of-working.md` §1 a §3, §6 e §7;… |
| DEC-740 | Protótipos do 02 ajustados no lugar da exceção do portão (r16). Palavras dele: "Vamos ajustar os protótipo e os screenshots" e "r16 aprovado". Quatro escolhas: (1) o detalhe do… | `05-design/telas/3-aprovado/alimentacao` (AdicionarAlimento, Alimentos, Diario); dados de exemplo do 02; web, Android e… |
| DEC-741 | Leitor de código de barras no web: digitar o código. | Tabelas de casos dos três RFs; specs web-app; roteiro de captura do 02; web-app (foods) |
| DEC-742 | Busca do Adicionar alimento: favoritos do membro primeiro. | `RF-ALI-ALIMENTO-001` (texto do cenário na rodada do 02, DIV-321); web-app (foods); Android e iPhone quando a tela for… |
| DEC-744 | Meta sugerida: os eventos da Saúde levam os valores que a conta usa. | `RN-ALI-MACRO-014`, `RN-ALI-MACRO-015`, `RF-ALI-MACRO-010`, `-012`; servico-saude (eventos), servico-alimentacao… |
| DEC-751 | Aviso (snackbar) do Android na posição dos protótipos nas janelas largas. | Android, `core/designsystem` (`MfpSnackbarHost`), todos os módulos; `wideBottom` e `snackbarBottom` nas telas citadas |
| DEC-1050 | A ficha do Snackbar segue os protótipos. | `05-design/design-system/componentes/3-aprovado/Snackbar`, `mfp-components.css`, web-app em todos os módulos |
| DEC-761 | As telas do 01 aprovadas na r27 e na r28 valem nos protótipos de outros módulos que as repetem. | protótipos do 00 e do 01; RF-APP-NAV-010 C04 |
| DEC-801 | A leitura da própria escrita pela versão do agregado começa agora (ADR-0078), sem esperar outra medida. | ADR-0078; PQ-343; RF-APP-DADOS-006 |
| DEC-810 | Tela de treinos: a rodada r31 do 03 vale para o pacote de implementação. | pacote do 03; TreinosPlano, BibliotecaExercicios, Objetivos |
| DEC-900 | ADR-0078 na saúde e na alimentação: o agregado é o documento. | ADR-0078 (emenda de 2026-12-20); servico-saude, servico-alimentacao, contratos `health` e `nutrition`; RF-APP-DADOS-006 |
| DEC-901 | ADR-0078 nos apps: a saúde começa pelo fim do treino, a alimentação pelo diário. | ADR-0078; web-app, app-android, app-ios (workouts, nutrição) |
| DEC-930 | Casos de teste da r31 com o título exato do cenário (rodada r32 do 03). | `01-requisitos-funcionais/03-saude-e-exercicios` (casos de teste); rodada… |
| DEC-933 | Validação a revalidar bloqueia só o RF que o PR muda. | ADR-0077, ADR-0081; DEC-662; `validacao.py`, `auditoria_dev.py gate`, `.github/workflows/ci-docs.yml` |
| DEC-940 | Haverá um serviço de MCP também para membros, com acesso liberado membro a membro pelo operador, no backoffice. | ADR-0084 (substitui a linha do servidor MCP no ADR-0052); `04-assistente-ia/capacidades/acesso-por-mcp`;… |
| DEC-941 | O membro liberado usa pelo MCP as mesmas ferramentas do assistente, para consultar e alterar | ADR-0084 §6; `RF-IA-MCP-004` |
| DEC-942 | No MCP para membros, a confirmação simples é prévia seguida de confirmação, e as ações de confirmação reforçada ficam só no app. | ADR-0084 §7; `RF-IA-MCP-005` |
| DEC-943 | Dependente com conta não pode ser liberado para o MCP; só adultos. | ADR-0084 §2; `RF-IA-MCP-001`, `RF-BKO-MCPMEM-001` |
| DEC-944 | Onde o MCP para membros aparece. | Rodadas r09 do 04 e r07 do 05; telas `ConexaoMcp`, `HistoricoConversas`, `FichaUsuario` e `UsoDoAssistente` |
| DEC-945 | Aviso de assistente pausado. | RF-IA-CONVERSA-018; rodada r10 do 04; tela `Assistente` |
| DEC-947 | Páginas de login gerenciadas no pool das famílias. | ADR-0084 (item 4); `03-arquitetura/02-por-componente/mcp-membros`; PQ-424; `auth.loginPages` em `codigo/infra/envs` |
| DEC-948 | Lacunas do MCP para membros. | Rodada r11 do 04; IA-P-33, IA-P-34; PQ-425; RF-IA-MCP-002, RF-IA-MCP-007; `RNF-MCPMEM-*` |
| DEC-949 | MCP para membros só com o Google, e E2E próprio para o MCP e para o assistente. | ADR-0085 (proposto); `06-qualidade`; módulo 04 |
| DEC-950 | Ingrediente flexível no cardápio. O ajuste de cada ingrediente flexível fica entre metade e o dobro da quantidade da receita. Um adulto pode mudar a quantidade à mão em "Ajustar… | Rodada r20 do 02; ALI-P-38 a ALI-P-41; PQ-436 a PQ-439; RF-ALI-RECEITA-012, RF-ALI-CARDAPIO-014 |
| DEC-960 | E2E do MCP e do assistente sem o app: como executar. | Rodada r12 do 04; ADR-0085; IA-P-35; RF-IA-MCP-009; `RNF-MCPMEM-QUAL-001`, `RNF-AGENTE-QUAL-007`, `RNF-AGENTE-QUAL-008` |
| DEC-1000 | O administrador vê no máximo 4 sugestões iniciais no assistente, como os outros papéis. Vale a `RN-IA-CONVERSA-007`. O protótipo, que mostrava 5, perde "Registrar meu peso" para o… | `RN-IA-CONVERSA-007`; tela `Assistente` e dados de exemplo do 04; `api-agente`; DIV-500 |
| DEC-1001 | O modelo do assistente só roda dentro dos Estados Unidos: Virgínia, Ohio e Oregon. | PQ-053; ADR-0002, ADR-0024; `RNF-PRIV-009`; `api-agente` (`MODEL_ID`) |
| DEC-1003 | Em Conversas, no celular, a barra de navegação some; do tablet em diante ela continua. | `RN-APP-NAV-006`; `Assistente`, `ConexaoMcp`, `HistoricoConversas` e dados de exemplo do 04; `consistencia.aceitos` na… |
| DEC-1004 | As chamadas ao modelo do assistente podem ser atendidas em Ohio e Oregon em todas as contas da AWS, produção incluída. | DEC-1001; ADR-0001, ADR-0002; `region-allowlist` em `codigo/infra/lib/org/policies.ts` |
| DEC-1010 | Na auditoria de desenvolvimento, o `web-admin-app` é a plataforma `web`. Os casos `admin` da coluna E2E contam como `web`, como os `land`. RF que só tem interface no backoffice… | `auditoria_dev.py`, `cobertura_e2e.py` |
| DEC-1011 | Cenário do backoffice cita o rótulo da tela aprovada. | histórias de `acoes-de-familia`, `visao-do-usuario-e-da-familia` e `uso-do-assistente`; DIV-515 |
| DEC-1013 | As funções próprias do backoffice ficam no `servico-backoffice`, um pacote com duas Lambdas. | `codigo/servicos/servicos-cqrs/servico-backoffice`; ADR-0069 item 2; DIV-516 |
| DEC-1015 | A passkey sozinha satisfaz o MFA dos operadores; o plano B do ADR-0060 §8 não é necessário. | `07-devops/operacao` §3.2; ADR-0060 §8 |
| DEC-1016 | Dar acesso ao backoffice pede a passkey de novo. | `RN-BKO-ACESSO-005`; `AdminChangeOperatorRoles`, `AdminInviteOperator` |
| DEC-1017 | O bloqueio por senha errada é o do próprio Cognito. | `RN-BKO-ACESSO-009`; `AdminGetMyOperator`, `AdminListOperators` |
| DEC-1018 | Convidar de novo o e-mail de um operador desativado o reativa. | `RF-BKO-ACESSO-006`; `AdminInviteOperator`; `servico-backoffice` |
| DEC-1201 | O painel leva o operador ao login gerenciado e não repete as mensagens dele. | `RF-BKO-ACESSO-001`; tela `backoffice/Entrar`; `web-admin-app` |
| DEC-1040 | O aviso de cookies da landing não cobre a chamada principal. No computador (janela a partir de 840 px), vai para o canto inferior direito, sobre a ilustração. No celular e em… | DIV-176; RF-LND-COOKIES-001 C02; `ConsentBanner`; telas da landing com o estado `consentimento`; fluxo… |
| DEC-1041 | O aviso de cookies fica no canto direito também nas páginas com a ação principal à direita. | DEC-1040; RF-LND-COOKIES-001; `Landing404`, `LandingExcluirConta`, `LandingListaDeEspera`, `ConviteWeb`;… |
| DEC-1150 | Os padrões de série ficam no serviço de saúde, por membro. Não vão para as preferências da conta (ADR-0070, ADR-0082), que só a própria pessoa lê e que o dependente sem conta não… | Rodada r34 do 03; SAU-P-30, PQ-1150; RF-SAU-TREINO-019, RN-SAU-TREINO-019; `CMD-SetTrainingDefaults`,… |
| DEC-1151 | O responsável muda os padrões do dependente no perfil dele | Rodadas r34 do 03 e r32 do 01; SAU-P-31, PQ-1151; telas Dependente, FamiliaAdaptativa e Preferencias |
| DEC-1185 | A marcação "No cardápio" é um registro da família à parte do alimento | `CMD-SetFoodMenuMeals`, `QRY-GetFood`, `QRY-GetWeeklyMenu`, `QRY-GetFoodDiary`; RF-ALI-ALIMENTO-019; RN-ALI-ALIMENTO-021 |
| DEC-1186 | O "Fechar" de um aviso do cardápio vale para uma versão do cardápio | `CMD-DismissMenuWarnings`, `QRY-GetWeeklyMenu`; RF-ALI-CARDAPIO-009; RN-ALI-CARDAPIO-015 |
| DEC-1240 | O produto ganha um módulo de tarefas e calendário da família, com requisitos, RNFs e ADRs próprios. Um aplicativo de calendário familiar serve de inspiração de comportamento;… | `01-requisitos-funcionais/08-tarefas-e-calendario` |
| DEC-1241 | Rotina não acumula e não tem cobrança. | `RN-TAR-ROTINA-004`, `-005`; `RF-TAR-ROTINA-002`; ADR-0087 |
| DEC-1242 | Tarefa doméstica (chore) fica pendente até ser terminada ou até um novo ciclo começar | `RN-TAR-CHORE-005`, `-008`, `-009`; `RF-TAR-CHORE-002`, `-003`; ADR-0087 |
| DEC-1243 | Tarefas e calendário são um módulo só, com dois destinos na navegação | `01-requisitos-funcionais/08-tarefas-e-calendario`; `RF-APP-NAV-001` |
| DEC-1244 | Horários em UTC e "hoje" definido pelo cliente. | `RN-TAR-QUADRO-002`, `-004`; `RN-TAR-CHORE-009`; `RN-TAR-CALENDARIO-003`; `RN-INI-RESUMO-003`; ADR-0087; RNF-I18N-011 |
| DEC-1245 | Concluir todas as tarefas do dia gera um evento e uma animação de comemoração | `RF-TAR-QUADRO-010`, `RN-TAR-QUADRO-018` |
| DEC-1246 | O que depende da conta Apple espera por ela. | ADR-0071, ADR-0088, ADR-0089; `BL-IDF-AUTH-04`; EP-27 |
| DEC-1247 | O módulo 08 inclui estrelas, recompensas, acompanhamento de hábito e cronômetro | `01-requisitos-funcionais/08-tarefas-e-calendario`; INI-P-14; ADR-0090 |
| DEC-1248 | Rodada r03 do módulo 08 aprovada inteira: | `01-requisitos-funcionais/08-tarefas-e-calendario`; ADR-0071; ADR-0078; ADR-0086 a ADR-0090 |
| DEC-1320 | A contagem regressiva dá 5 s de preparo, que "Começar agora" pula | Rodada r35 do 03; SAU-P-32, PQ-1320; RF-SAU-EXECUCAO-016, RN-SAU-EXECUCAO-017 |
| DEC-1321 | A contagem regressiva registra a série sozinha em zero | Rodada r35 do 03; SAU-P-33, PQ-1321; RF-SAU-EXECUCAO-016, RN-SAU-EXECUCAO-017 |
| DEC-1322 | Exercício com cronômetro entra com 1 série de 20 min | Rodada r35 do 03; SAU-P-34, PQ-1322; RF-SAU-EXECUCAO-016, RN-SAU-EXECUCAO-017, RN-SAU-TREINO-015, -019 |
| DEC-1324 | Exercício por lado com contagem regressiva conta os dois lados | Rodada r35 do 03; SAU-P-36, PQ-1324; RF-SAU-EXECUCAO-016, RN-SAU-EXECUCAO-017 |
| DEC-1325 | O modo de tempo é do exercício (`timerMode`), não do treino. | Rodada r35 do 03; RN-SAU-EXERCICIO-010, RN-SAU-TREINO-003; ART-EXERCICIOS |

## Decisões de implementação temporárias abertas (70)

Saem para o arquivo quando o gatilho é atingido (`decisoes.py arquivar`).

| ID | Gatilho | Decisão |
|---|---|---|
| DEC-020 | módulo 07 fechado | A tela InicioDependente fica para o módulo 07-inicio e será construída e capturada na implementação do Início. No módulo 01, o… |
| DEC-021 | módulo 01 fechado | Aceitas as dez recomendações da revisão crítica do EP-22. O que vira regra: (a) captura só vale se veio do código da worktree que a… |
| DEC-022 | contas AWS no IaC | Contas AWS da ADR-0001 criadas pelo console (sem IaC por enquanto): OUs `Security`, `Infrastructure`, `Workloads/NonProd`, `Workloads/Prod`… |
| DEC-023 | billing no IaC | Billing da organização configurado pelo console na `mfp-management` (sem IaC por enquanto): Budgets `mfp-dev-mensal` (US$ 20) e… |
| DEC-027 | módulo 03 fechado | Módulo 03 não adia nada por dependência do módulo 01: RF-SAU-EXECUCAO-010, -OBJETIVO-007, -PROGRESSO-006 e -TREINO-008 usam as regras de… |
| DEC-030 | módulo 03 fechado | Módulo 03 é implementado por capacidade, nesta ordem: exercícios → treinos (plano) → execução → objetivos → progresso; um PR por capacidade… |
| DEC-041 | módulo 03 fechado | Rodada r09 do módulo 03 aprovada inteira (sete telas, catálogo de textos e catálogo de exercícios) e a propagação autorizada |
| DEC-042 | módulo 00 passar no portão de qualidade | (Numerada como DEC-042 porque DEC-037 a DEC-041 são do módulo 03.) Fechamento visual do `00-compartilhado`. (1) Exceção de aderência para… |
| DEC-051 | módulo 03 fechado | Rodada r11 do módulo 03 aprovada (7 telas, catálogo de textos, NavigationRail, Sheet) e a propagação autorizada |
| DEC-070 | módulo 02 fechado | (DEC-062 a DEC-066 estão em uso pela frente do módulo 04, ainda não mesclada; DEC-067 a DEC-069 ficam livres para ela.) Pré-voo do módulo… |
| DEC-067 | módulo 03 fechado | (DEC-062 a DEC-066 estão em outras branches.) Fechamento visual do módulo 03. (1) Exceção de aderência para 6 capturas iOS de Goals abaixo… |
| DEC-160 | prod da landing fora do Amplify Hosting de preview | A landing vai a prod em `https://my-family-pal.com` com a mesma ponte do dev: Amplify Hosting (`mfp-prod-preview`) enquanto o CloudFront… |
| DEC-167 | serviços de alimentação, receitas, cardápio e assistente em prod | No web-app de prod, alimentação (`foods`), receitas, cardápio e assistente ficam escondidos até o serviço de cada um subir em prod… |
| DEC-123 | cenários do 03 corrigidos | Cenários do 03 que ainda falavam de adulto da família sem relação com o dependente (`RF-SAU-TREINO-008` C02, `RF-SAU-PROGRESSO-006` C04)… |
| DEC-170 | módulo 01 fechado | Fechamento visual do módulo 01 depois da rodada r14 (protótipos Familia e FamiliaAdaptativa). (1) Causa corrigida no código, não exceção: a… |
| DEC-200 | conta paga da Apple | (DEC-192 a DEC-199 são de outras threads.) Enquanto não houver conta paga da Apple, o app iOS de dev roda no Mac do responsável como app de… |
| DEC-212 | módulo 07 fechado | O item "Sobre o app" na tela InicioDependente (`familia`) fica com a captura adiada como a própria tela (DEC-020, gatilho: início do módulo… |
| DEC-264 | auditorias pedidas entregues | Os "dois relatórios de auditoria" do pedido são a auditoria de requisitos (`/auditar-requisito`, `revisao_requisitos.py auditar`) e a… |
| DEC-292 | próxima rodada de requisitos do 01 | Camada screenshot do RF-IDF-SOBRE-003 C06 ("Nova versão ainda não aceita") fica pendente. |
| DEC-293 | próxima rodada de requisitos do 01 | Camada screenshot do RF-IDF-SOBRE-003 C02 ("Abrir os Termos de Uso") pendente para a próxima rodada de requisitos. |
| DEC-294 | ferramenta de captura web do carregando | Captura web do RF-IDF-SOBRE-001 C04 (Família carregando) pendente de ferramenta. |
| DEC-295 | protótipo familia-carregando reaprovado | Família carregando: o protótipo muda, não o app. |
| DEC-310 | módulo 07 fechado | Módulo 07: não há tela aprovada do Início do adulto. Desenhar o protótipo `Inicio` em `05-design/telas/1-rascunho/inicio/` a partir do… |
| DEC-312 | dev com o destino Mais | `RF-INI-ATALHO-003` C01 ("Destinos em 'Mais' viram atalhos") sai do E2E: o dev tem cinco destinos, sem "Mais" não há atalho padrão. A… |
| DEC-313 | módulo 07 fechado | A InicioDependente (`RF-IDF-MEMBRO-005`, adiada pela `DEC-020`) é construída e capturada no fim da implementação do 07, depois do Início do… |
| DEC-319 | o painel do Início entrar no Android e no iPhone | O painel substitui a tela `Inicio` no web (como a INI-P-25 se registra). |
| DEC-330 | módulo 02 fechado | (A faixa DEC-100 a DEC-119 do PR 67 está cheia; DEC-330 a DEC-349 ficam para o módulo 02.) O módulo 02 entra na `main` sem passar no G0,… |
| DEC-336 | módulo 02 fechado | Alimentação visível em dev, mesmo parcial. |
| DEC-338 | code review cr01 encerrado | Correções do code review cr01 no servico-alimentacao (ALI-001, -003, -004, -006, -007, -011). |
| DEC-370 | conta paga da Apple | Jornada 03 do iOS com o aceite pelo web. O app do iOS de dev não recebe o link do convite: ele só chega ao app como link universal, que… |
| DEC-474 | link universal no iOS de dev | Exceção do portão de desenvolvimento, só para o PR da correção do convite. |
| DEC-479 | o merge do PR do convite | Exceção do portão de desenvolvimento, só para o PR da correção do convite: a dívida dos módulos que ele não toca. |
| DEC-520 | primeiro round de melhorias concluído | Primeiro round de melhorias em lotes pequenos, com os releases seguindo. Pedido do responsável no project chat: os itens `BL-APP-DADOS-01`,… |
| DEC-522 | primeira rodada de feedbacks fechada | Primeira rodada de feedbacks: 69 itens em cinco threads, uma por módulo. |
| DEC-524 | etapa A do módulo 03 fechada | Exceção à DEC-523 para a etapa A do módulo 03. |
| DEC-528 | primeira rodada de feedbacks fechada | Decisões do documento consolidado de feedbacks valem como entrada das rodadas |
| DEC-561 | etapa A do módulo 03 fechada | Exceção à DEC-523 para o PR da etapa A do módulo 03. |
| DEC-562 | etapa A do módulo 03 fechada | Exceção à DEC-523 para seis defeitos do treino achados na revisão do PR 251. |
| DEC-563 | etapa A do módulo 03 fechada | Exceção à DEC-523 para o PR 255, dos seis defeitos do treino (DEC-562). |
| DEC-564 | etapa B do módulo 03 fechada | Como a etapa B do módulo 03 entra enquanto o responsável está fora (itens 13 a 18 da lista). |
| DEC-567 | etapa B do módulo 03 fechada | Exceção à DEC-481 para o PR 263 (serviço da pausa e da carga com duas casas). |
| DEC-568 | etapa B do módulo 03 fechada | Exceção à DEC-481 para o PR 264 (execução de treino no web). |
| DEC-577 | PR 256 mergeado | PR 256: as 23 diferenças visuais do web não são aceitas. |
| DEC-578 | conversa do Assistente e sexto destino no web | Dois casos do web ficam adiados até a tela existir: |
| DEC-638 | o PR do iPhone da etapa B do 03 | Os casos C03 e C06 do RF-APP-TELA-001 ficam adiados, só no iPhone, |
| DEC-610 | o Assistente ser lançado em dev | "Pergunte ao assistente" no web sai do E2E até o Assistente existir em dev. O caso C05 do RF-IDF-SOBRE-006 passa a ser provado no web pelo… |
| DEC-615 | a jornada 03 do iOS religar | No iPhone, 23 casos da jornada 03 desativada ficam provados pelos testes do próprio app enquanto ela não volta. |
| DEC-617 | `PR 281 mergeado` | O PR 281 entra com o caso RF-IDF-FAMILIA-006 C01 marcado como falho. |
| DEC-640 | etapa B do módulo 03 fechada | Exceção à DEC-481 para o PR 262 (documentos das rodadas r22 a r25 do módulo 03). O PR entra na `main` com o portão bloqueado nos módulos… |
| DEC-651 | etapa B da execução no iPhone na main | O adiamento da DEC-652 vale também para o RF-SAU-EXECUCAO-002 no iPhone. |
| DEC-652 | unidades no treino do iPhone na main | A carga na unidade de quem usa o app (RF-SAU-EXECUCAO-013) chega ao iPhone junto com a etapa B da execução. |
| DEC-653 | PR do som do descanso na main | O som do descanso no iPhone (RF-SAU-EXECUCAO-004 C07, C11 e C12) fica para o PR do som do fim do descanso. |
| DEC-654 | etapa B da execução e histórico no iPhone na main | As capturas do iPhone do histórico de outro membro na biblioteca e da primeira vez de um exercício na execução ficam para a etapa B da… |
| DEC-655 | PR do resumo no iPhone na main | O resumo do treino no iPhone que falta (RF-SAU-EXECUCAO-007) fica para um PR próprio, depois do PR 384. |
| DEC-656 | PR do som do fim do descanso na main | A comparação visual do menu do exercício no iPhone (RF-SAU-EXECUCAO-005) espera o PR do som do fim do descanso. |
| DEC-743 | meta sugerida no web, Android e iPhone | Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido). |
| DEC-745 | o PR do web da meta sugerida entrar na main | Meta sugerida: o caso "Meta manual" do web fica para o PR do web. |
| DEC-746 | o PR do Diário primeiro no web entrar na main | Guia do cardápio no web: exceção do portão para o Cardápio vazio no web largo. |
| DEC-747 | o código da r19 no web entrar na main | Detalhe de alimento do catálogo base no web largo: exceção renovada para o protótipo da r19. |
| DEC-748 | a meta sugerida no Android e no iPhone | Meta sugerida adiada só nos apps. |
| DEC-812 | o PR da biblioteca da r31 | Adiamento do C07 do RF-SAU-EXERCICIO-001 (filtros recolhidos) no iPhone e no web até o PR da biblioteca da r31. |
| DEC-931 | as jornadas 12 do 03 e 01 do 00 passarem contra dev depois do deploy do PR 392 | O PR 392 entra com o portão bloqueado só pela suíte E2E do 03 no web. |
| DEC-932 | a jornada 12 do 03 passar contra dev depois do deploy do PR 396 | O PR 396 entra com o portão bloqueado só pela jornada 12 do 03 no web. |
| DEC-946 | o código dos RFs citados entrar com as provas | Exceção do portão de código só para o PR 405 (telas, contratos e specs do MCP para membros). |
| DEC-1012 | o domínio próprio `auth.admin` | O pool dos operadores começa só em dev e com o domínio de prefixo do Cognito |
| DEC-1014 | `RF-BKO-AUDIT-003` | A trilha do backoffice começa numa tabela da conta do ambiente |
| DEC-1019 | o código dos RFs citados entrar com as provas | Exceção do portão de código só para o PR 437 (pacote do módulo 05). |
| DEC-1152 | o código do RF-SAU-TREINO-019 entrar com as provas | Exceção do portão de código só para o PR 443 (padrões de série do treino). |
| DEC-1323 | o requisito de distância e carga ser escrito | Distância e carga na série por tempo ficam fora desta entrega |
| DEC-1326 | o código do RF-SAU-EXECUCAO-016 entrar com as provas | Exceção do portão de código e da validação estrita só para o PR 493 (exercícios por tempo). |

## ADRs aprovados e propostos (85)

ADRs são perenes: deixam de valer só pelo status (substituído ou rejeitado), no próprio arquivo.

| ADR | Status |
|---|---|
| [ADR-0001 — Estratégia multi-conta AWS e isolamento de ambientes](../03-arquitetura/01-sistema/02-decisoes-adr/0001-estrategia-multi-conta-aws.md) | aprovado |
| [ADR-0002 — Região AWS primária](../03-arquitetura/01-sistema/02-decisoes-adr/0002-regiao-aws-primaria.md) | aprovado |
| [ADR-0003 — Domínio `my-family-pal.com` e roteamento por path no CloudFront](../03-arquitetura/01-sistema/02-decisoes-adr/0003-dominio-e-roteamento-por-path.md) | aprovado |
| [ADR-0004 — Frontends web estáticos em S3 privado + CloudFront](../03-arquitetura/01-sistema/02-decisoes-adr/0004-frontends-estaticos-s3-cloudfront.md) | aprovado |
| [ADR-0005 — Serverless-first, custo ocioso ~zero e sem VPC por padrão](../03-arquitetura/01-sistema/02-decisoes-adr/0005-serverless-first-e-rede-sem-vpc.md) | aprovado |
| [ADR-0006 — Compute dos serviços CQRS: AWS Lambda + API Gateway HTTP API](../03-arquitetura/01-sistema/02-decisoes-adr/0006-compute-servicos-cqrs-lambda.md) | aprovado |
| [ADR-0007 — Compute do `api-agente`: Bedrock AgentCore Runtime, com Lambda streaming como plano B](../03-arquitetura/01-sistema/02-decisoes-adr/0007-compute-api-agente.md) | aprovado |
| [ADR-0008 — Infraestrutura como código com AWS CDK v2 (TypeScript)](../03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md) | aprovado |
| [ADR-0009 — CI/CD com GitHub Actions, OIDC por conta e promoção dev → prod](../03-arquitetura/01-sistema/02-decisoes-adr/0009-ci-cd-github-actions-oidc.md) | aprovado |
| [ADR-0010 — Logging estruturado e tracing distribuído](../03-arquitetura/01-sistema/02-decisoes-adr/0010-logging-e-tracing.md) | aprovado |
| [ADR-0011 — Métricas, alertas e dashboards](../03-arquitetura/01-sistema/02-decisoes-adr/0011-metricas-alertas-e-dashboards.md) | aprovado |
| [ADR-0012 — Monitoramento de mobile e frontends web](../03-arquitetura/01-sistema/02-decisoes-adr/0012-monitoramento-mobile-e-web.md) | aprovado |
| [ADR-0013 — Feature toggles](../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md) | aprovado |
| [ADR-0014 — Privacidade, retenção e amostragem da telemetria](../03-arquitetura/01-sistema/02-decisoes-adr/0014-privacidade-retencao-e-amostragem-da-telemetria.md) | aprovado |
| [ADR-0015 — Identidade com Amazon Cognito, Google federado e claims de família](../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) | aprovado |
| [ADR-0016 — Linguagem e runtime do back-end: TypeScript em Node.js (arm64)](../03-arquitetura/01-sistema/02-decisoes-adr/0016-linguagem-e-runtime-do-back-end.md) | aprovado |
| [ADR-0017 — O assistente age com as capacidades do usuário (repasse do token no MVP)](../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) | aprovado |
| [ADR-0018 — Contratos CQRS: commands e queries RPC sobre HTTP, eventos em CloudEvents, JSON Schema](../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) | aprovado |
| [ADR-0019 — Eventos com EventBridge + SQS e outbox via DynamoDB Streams e EventBridge Pipes](../03-arquitetura/01-sistema/02-decisoes-adr/0019-eventos-com-eventbridge-sqs-e-outbox.md) | aprovado |
| [ADR-0020 — Persistência: DynamoDB on-demand, tabelas por serviço, estado atual + outbox, chave por família](../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) | aprovado |
| [ADR-0021 — Frontends web em React + Vite: SPAs e landing pré-renderizada](../03-arquitetura/01-sistema/02-decisoes-adr/0021-frontends-web-em-react-com-vite.md) | aprovado |
| [ADR-0022 — Apps mobile nativos: Kotlin/Compose (minSdk 30) e Swift/SwiftUI (iOS 26), adaptativos](../03-arquitetura/01-sistema/02-decisoes-adr/0022-mobile-nativo-versoes-minimas-e-layout-adaptativo.md) | aprovado |
| [ADR-0023 — Convites por link universal, share nativo e deferred deep link sem terceiros](../03-arquitetura/01-sistema/02-decisoes-adr/0023-convites-por-link-universal-e-deferred-deep-link.md) | aprovado |
| [ADR-0024 — Provedor de LLM: Amazon Bedrock (proposto)](../03-arquitetura/01-sistema/02-decisoes-adr/0024-provedor-llm-amazon-bedrock.md) | aprovado |
| [ADR-0025 — Tokens como fonte única e geração para as plataformas com Style Dictionary](../03-arquitetura/01-sistema/02-decisoes-adr/0025-tokens-como-fonte-unica-e-geracao-com-style-dictionary.md) | aprovado |
| [ADR-0026 — Componentes nativos de cada plataforma, tematizados pelos tokens](../03-arquitetura/01-sistema/02-decisoes-adr/0026-componentes-nativos-tematizados-por-plataforma.md) | aprovado |
| [ADR-0027 — Paleta da marca (sem cor dinâmica) e Liquid Glass só na moldura do iOS 26](../03-arquitetura/01-sistema/02-decisoes-adr/0027-paleta-da-marca-sem-cor-dinamica-e-liquid-glass-no-chrome.md) | aprovado |
| [ADR-0028 — Layout adaptativo por classes de largura de janela](../03-arquitetura/01-sistema/02-decisoes-adr/0028-layout-adaptativo-por-classes-de-janela.md) | aprovado |
| [ADR-0029 — Iconografia única (Lucide) e fontes empacotadas (DM Sans e Fraunces)](../03-arquitetura/01-sistema/02-decisoes-adr/0029-iconografia-e-fontes-empacotadas.md) | aprovado |
| [ADR-0030 — Código e testes em `codigo/`, documentação em `04-componentes`](../03-arquitetura/01-sistema/02-decisoes-adr/0030-codigo-em-pasta-raiz-codigo.md) | aprovado |
| [ADR-0031 — Apps mobile multi-modulares: módulos técnicos (`core`) + módulos de domínio (`feature`), camadas hexagonais; Kotlin 2.5 / Swift 6.4.3](../03-arquitetura/01-sistema/02-decisoes-adr/0031-apps-mobile-multi-modulares.md) | proposto |
| [ADR-0032 — Frontends web: React 19.3.1 em Node 26.14.0, arquitetura hexagonal; `web-app` em microfrontends com webpack 5 + Module Federation 2](../03-arquitetura/01-sistema/02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md) | aprovado |
| [ADR-0033 — Microsserviços: Fastify 5.12.8 em Node 26.14.0, hexagonal, em Lambda via `@fastify/aws-lambda`; template de serviço](../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md) | proposto |
| [ADR-0034 — Monorepo JS/TS: pnpm workspaces em `codigo/`, Node 26.14.0 fixado, TypeScript 7, Vitest, versões exatas](../03-arquitetura/01-sistema/02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md) | proposto |
| [ADR-0035 — Ambiente local completo: serviços como processos Node, emuladores em Docker, emissor OIDC local e borda local por path](../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md) | proposto |
| [ADR-0036 — Estrutura de `.github/workflows`, templates de PR como Definition of Done e testes de dispositivo locais com evidência no PR](../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) | proposto |
| [ADR-0037 — Lista de espera da landing: serviço próprio (`servico-lista-de-espera`), duplo opt-in com Amazon SES e inscrição sem data de vencimento](../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md) | aprovado |
| [ADR-0038 — Armazenamento local nos apps: o que fica no aparelho, onde e por quanto tempo](../03-arquitetura/01-sistema/02-decisoes-adr/0038-armazenamento-local-nos-apps.md) | aprovado |
| [ADR-0039 — Execução em segundo plano nos apps mobile: Live Activity no iOS, worker em primeiro plano com notificação fixa no Android](../03-arquitetura/01-sistema/02-decisoes-adr/0039-execucao-em-segundo-plano-nos-apps.md) | aprovado |
| [ADR-0040 — Privacidade do treino em segundo plano: permissão mínima no Android e conteúdo mínimo na tela de bloqueio](../03-arquitetura/01-sistema/02-decisoes-adr/0040-privacidade-do-treino-em-segundo-plano.md) | aprovado |
| [ADR-0041 — Token de convite guardado também cifrado com uma chave KMS do serviço, para compartilhar de novo o mesmo link](../03-arquitetura/01-sistema/02-decisoes-adr/0041-token-de-convite-cifrado-com-kms.md) | aprovado |
| [ADR-0042 — Offline first para exibir, online first para agir](../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) | aprovado |
| [ADR-0043 — Auditoria de desenvolvimento por RF: um relatório holístico por módulo, com mídias fora do git](../03-arquitetura/01-sistema/02-decisoes-adr/0043-auditoria-de-desenvolvimento-por-rf.md) | aprovado |
| [ADR-0044 — Auditoria de desenvolvimento como portão antes do PR, evidências móveis automatizadas (testes de captura nativos e Maestro) e aderência ao design](../03-arquitetura/01-sistema/02-decisoes-adr/0044-gate-de-auditoria-e-evidencias-moveis-automatizadas.md) | aprovado |
| [ADR-0046 — Catálogo base de alimentos: cópia própria e versionada, USDA FoodData Central e Open Food Facts (banco separado sob ODbL)](../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) | aprovado |
| [ADR-0047 — Valores nutricionais por 100 g ou 100 mL, medidas convertidas no serviço e valores congelados no registro](../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) | aprovado |
| [ADR-0048 — Leitor de código de barras: no aparelho, sem enviar imagem, e digitação na web](../03-arquitetura/01-sistema/02-decisoes-adr/0048-leitor-de-codigo-de-barras.md) | aprovado |
| [ADR-0050 — Geração do cardápio por otimização determinística no serviço; o assistente só pede e explica](../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) | aprovado |
| [ADR-0051 — Variantes `mock`, `dev` e `prod` nos apps nativos: adaptadores simulados fora do binário de dev e prod](../03-arquitetura/01-sistema/02-decisoes-adr/0051-variantes-mock-dev-prod-dos-apps-nativos.md) | aprovado |
| [ADR-0052 — Laço do agente próprio, em TypeScript, sobre a API Converse](../03-arquitetura/01-sistema/02-decisoes-adr/0052-laco-proprio-do-agente-sobre-a-api-converse.md) | aprovado |
| [ADR-0053 — Qualidade do assistente: testes determinísticos para o sistema, telemetria e observabilidade para o modelo](../03-arquitetura/01-sistema/02-decisoes-adr/0053-qualidade-do-assistente-por-telemetria-e-observabilidade.md) | aprovado |
| [ADR-0054 — Propostas do assistente: validadas pelo sistema e salvas de uma vez](../03-arquitetura/01-sistema/02-decisoes-adr/0054-propostas-do-assistente-com-salvamento-atomico.md) | aprovado |
| [ADR-0055 — Fotos enviadas ao assistente: envio direto, leitura única e descarte](../03-arquitetura/01-sistema/02-decisoes-adr/0055-fotos-enviadas-ao-assistente-com-processamento-efemero.md) | aprovado |
| [ADR-0056 — Conversa por fluxo de eventos tipados; cartões são do sistema, não do modelo](../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) | aprovado |
| [ADR-0057 — Distribuição da variante dev pelo Firebase App Distribution e assinatura de release na CI](../03-arquitetura/01-sistema/02-decisoes-adr/0057-distribuicao-e-assinatura-dos-apps.md) | aprovado |
| [ADR-0060 — Identidade dos operadores: pool do backoffice com SSO entre canais, passkey preferida e MFA obrigatório](../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) | aprovado |
| [ADR-0061 — API de gestão: contrato administrativo único, espelho dos comandos do app e lotes assíncronos](../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) | aprovado |
| [ADR-0062 — Servidor MCP do backoffice: componente próprio, recurso OAuth do pool do backoffice e ferramentas geradas do contrato administrativo](../03-arquitetura/01-sistema/02-decisoes-adr/0062-servidor-mcp-do-backoffice.md) | aprovado |
| [ADR-0063 — Limite de tentativas e de passos do agente por pedido](../03-arquitetura/01-sistema/02-decisoes-adr/0063-limite-de-tentativas-e-de-passos-do-agente.md) | aprovado |
| [ADR-0064 — Ditado por voz: a fala vira texto no aparelho](../03-arquitetura/01-sistema/02-decisoes-adr/0064-ditado-por-voz-com-transcricao-no-aparelho.md) | aprovado |
| [ADR-0065 — Modo treino do assistente: o painel é do app e a sessão é a do aparelho](../03-arquitetura/01-sistema/02-decisoes-adr/0065-modo-treino-do-assistente-sobre-a-sessao-do-aparelho.md) | aprovado |
| [ADR-0066 — E2E caixa preta contra o ambiente real e login de teste por e-mail e senha](../03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md) | aprovado |
| [ADR-0067 — Nenhum código simulado em artefatos de dev e prod](../03-arquitetura/01-sistema/02-decisoes-adr/0067-nenhum-codigo-simulado-em-artefatos-de-dev-e-prod.md) | aprovado |
| [ADR-0068 — Lista de licenças de código aberto gerada no build de cada app](../03-arquitetura/01-sistema/02-decisoes-adr/0068-lista-de-licencas-gerada-no-build.md) | aprovado |
| [ADR-0069 — Catálogo administrativo único, funções próprias do backoffice e espelho gerado](../03-arquitetura/01-sistema/02-decisoes-adr/0069-catalogo-administrativo-unico-funcoes-do-backoffice-e-espelho-gerado.md) | aprovado |
| [ADR-0070 — Preferências do membro no servidor](../03-arquitetura/01-sistema/02-decisoes-adr/0070-preferencias-do-membro-no-servidor.md) | aprovado |
| [ADR-0071 — Login por e-mail e senha do produto, atrás de toggle, a partir do login de teste](../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) | aprovado |
| [ADR-0072 — Controles de plataforma do assistente: origem nos serviços, suspensão, detecções e confirmação que só endurece](../03-arquitetura/01-sistema/02-decisoes-adr/0072-controles-de-plataforma-do-assistente.md) | aprovado |
| [ADR-0073 — Alarmes agregados por conta no lugar de alarmes por recurso](../03-arquitetura/01-sistema/02-decisoes-adr/0073-alarmes-agregados-por-conta.md) | aprovado |
| [ADR-0074 — Cargas de dados como artefato versionado aplicado no deploy](../03-arquitetura/01-sistema/02-decisoes-adr/0074-cargas-de-dados-como-artefato-aplicado-no-deploy.md) | aprovado |
| [ADR-0075 — Relevância na busca do catálogo base de alimentos](../03-arquitetura/01-sistema/02-decisoes-adr/0075-relevancia-na-busca-do-catalogo-base-de-alimentos.md) | aprovado |
| [ADR-0076 — Busca de exercícios com relevância, no app (catálogo baixado)](../03-arquitetura/01-sistema/02-decisoes-adr/0076-busca-de-exercicios-com-relevancia-no-app.md) | aprovado |
| [ADR-0077 — Portão de desenvolvimento para o PR entrar e portão de qualidade para concluir o requisito](../03-arquitetura/01-sistema/02-decisoes-adr/0077-portao-de-desenvolvimento-e-portao-de-qualidade.md) | aprovado |
| [ADR-0078 — Ler a própria escrita pela versão do agregado, começando pela família](../03-arquitetura/01-sistema/02-decisoes-adr/0078-ler-a-propria-escrita-pela-versao-do-agregado.md) | aprovado |
| [ADR-0079 — Tema escuro mais claro](../03-arquitetura/01-sistema/02-decisoes-adr/0079-paleta-do-tema-escuro-mais-clara.md) | aprovado |
| [ADR-0080 — Logo sem a letra, com versão clara e escura](../03-arquitetura/01-sistema/02-decisoes-adr/0080-logo-sem-a-letra-e-por-tema.md) | aprovado |
| [ADR-0081 — Portões de código e de qualidade por capacidade](../03-arquitetura/01-sistema/02-decisoes-adr/0081-portoes-por-capacidade.md) | aprovado |
| [ADR-0082 — Idioma e unidades nas preferências do membro](../03-arquitetura/01-sistema/02-decisoes-adr/0082-idioma-e-unidades-nas-preferencias-do-membro.md) | aprovado |
| [ADR-0084 — Servidor MCP para membros: componente próprio, acesso liberado membro a membro e token derivado](../03-arquitetura/01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md) | aprovado |
| [ADR-0085 — E2E do MCP para membros e do assistente, isolados do app](../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) | aprovado |
| [ADR-0086 — Serviço único para tarefas e calendário](../03-arquitetura/01-sistema/02-decisoes-adr/0086-servico-de-tarefas-e-calendario.md) | aprovado |
| [ADR-0087 — Repetição e ocorrências calculadas na leitura](../03-arquitetura/01-sistema/02-decisoes-adr/0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) | aprovado |
| [ADR-0088 — Agendas externas somente leitura, por conta Google e por link](../03-arquitetura/01-sistema/02-decisoes-adr/0088-agendas-externas-somente-leitura.md) | aprovado |
| [ADR-0089 — Lembretes e notificações como recurso comum](../03-arquitetura/01-sistema/02-decisoes-adr/0089-lembretes-e-notificacoes-como-recurso-comum.md) | aprovado |
| [ADR-0090 — Estrelas como extrato e hábitos calculados na leitura](../03-arquitetura/01-sistema/02-decisoes-adr/0090-estrelas-como-extrato-e-habitos-na-leitura.md) | aprovado |
