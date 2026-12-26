---
id: ESP-RF-IDF-SENHA-007-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-SENHA-007
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: d65bc7808891e365
atualizado: 2026-12-26
---

# RF-IDF-SENHA-007 · app-android — Trocar a senha no perfil

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-SENHA-007](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-007--trocar-a-senha-no-perfil) · capacidade `autenticacao-email-senha` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como pessoa com conta de e-mail e senha, quero trocar a minha senha pelo perfil, para substituí-la quando eu quiser.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r26 (2026-12-14) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | PerfilAdulto, TrocarSenha |
| Componentes do design system em `3-aprovado` | ✅ | 11 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:autenticacao-email-senha` em `codigo/apps/app-android/feature/autenticacao-email-senha/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/autenticacao-email-senha/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-ChangePassword` | envia (`POST`, com `Idempotency-Key` por tentativa) | [ChangePassword.v1.json](../../../../codigo/contratos/family/commands/ChangePassword.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [PerfilAdulto](../../../../05-design/telas/3-aprovado/identidade-e-familia/PerfilAdulto/README.md) | `adminVeMembro`, `adminVeAdmin`, `membroVeOutro`, `proprioAdmin`, `proprioUltimoAdmin`, `proprioUnicoAdulto`, `proprioMembro`, `semFamilia`, `proprioComSenha`, `confirmarPromover`, `confirmarRebaixar`, `confirmarRemover`, `confirmarSair`, `sairBloqueado`, `confirmarSairUnico`, `confirmarSairConta`, `confirmarSairContaUltimoAdmin`, `confirmarExcluirConta`, `confirmarExcluirContaUnico`, `confirmarExcluirContaUltimoAdmin`, `proprioUltimoAdmin`, `editarNome` | compact, medium, expanded, large | [PerfilAdulto.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/PerfilAdulto/PerfilAdulto.dc.html) | 3-aprovado |
| [TrocarSenha](../../../../05-design/telas/3-aprovado/identidade-e-familia/TrocarSenha/README.md) | `preenchido`, `salvando`, `atualErrada`, `senhaCurta`, `senhaComum`, `limite` | compact, medium, expanded, large | [TrocarSenha.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/TrocarSenha/TrocarSenha.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| PerfilAdulto | compact | sem navegação | 1 | — | — | o próprio |
| PerfilAdulto | medium | NavigationRail | 1 | — | — | o próprio |
| PerfilAdulto | expanded | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |
| PerfilAdulto | large | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |
| TrocarSenha | compact | sem navegação | 1 | — | — | o próprio |
| TrocarSenha | medium | sem navegação | 1 | — | — | o próprio |
| TrocarSenha | expanded | sem navegação | 2 (lado a lado) | — | — | o próprio |
| TrocarSenha | large | sem navegação | 2 (lado a lado) | — | — | o próprio |

- PerfilAdulto: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).
- TrocarSenha: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Card | [Card/app-android.md](../../../00-design-system/Card/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| PerfilAdulto | `mfp-avatar` | `lg`, `tone-` | `MfpAvatar` | ✓ |
| PerfilAdulto | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| PerfilAdulto | `mfp-banner` | `info`, `success` | `MfpBanner` | ✓ |
| PerfilAdulto | `mfp-button` | `block`, `danger`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| PerfilAdulto | `mfp-card` | `danger` | `MfpCard` | ✓ |
| PerfilAdulto | `mfp-dialog` | — | `MfpDialog` | ✓ |
| PerfilAdulto | `mfp-field` | — | `MfpField` | ✓ |
| PerfilAdulto | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| PerfilAdulto | `mfp-list-item` | — | `MfpListItem` | ✓ |
| PerfilAdulto | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| PerfilAdulto | `mfp-top-bar` | — | `MfpTopBar` | ✓ |
| TrocarSenha | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| TrocarSenha | `mfp-button` | `block`, `lg`, `primary` | `MfpButton` | ✓ |
| TrocarSenha | `mfp-field` | `error` | `MfpField` | ✓ |
| TrocarSenha | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| TrocarSenha | `mfp-spinner` | — | `MfpSpinner` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- TrocarSenha: `.pw-head`: gap 16px
- TrocarSenha: `.pw-center`: margin 0

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `perfil-com-senha` | PerfilAdulto `proprioComSenha` | compact | — |
| `trocar-senha` | TrocarSenha `preenchido` | compact | — |
| `trocar-senha-errada` | TrocarSenha `atualErrada` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-002** (2026-12-11): Família e perfis de membro em `expanded` e `large` (tablet e web) seguem o **FamiliaAdaptativa** (lista à esquerda, perfil à direita, gaveta da navegação no `large`), e a auditoria compara esses tamanhos com ele. As telas avulsas (PerfilAdulto, MembroPendente, Dependente) valem para `compact` e `medium`
- **DEC-006** (2026-12-11): (a) A captura da folha nativa de compartilhar é só evidência (`so_evidencia`), sem nota; (b) na lista-detalhe, o app segue o FamiliaAdaptativa e usa "Sem conta", que é o texto do catálogo; (c) as margens de 36/32 pt das telas de entrada contam a partir da borda da tela, sem somar a área segura; (d) o PerfilAdulto ga… _(vigente; (c) substituída por DEC-014)_
- **DEC-012** (2026-12-11): Entre adultos da família, as informações (inclusive medidas) são sempre visíveis e editáveis: o texto de privacidade do FamiliaAdaptativa segue o PerfilAdulto e o catálogo
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-015** (2026-12-11): Nos protótipos: a seta de "Personalizar navegação" fica na mesma linha (PerfilAdulto e FamiliaAdaptativa), o PerfilAdulto ganha o estado `confirmarSairContaUltimoAdmin` e os e-mails de exemplo usam `example.test`, como no seed dos apps
- **DEC-016** (2026-12-11): No diálogo de excluir conta que apaga a família, quem perde o acesso e o que é excluído aparecem só pelo nome, sem o papel ("Perdem o acesso: Marina."; "São excluídos: Lia, os convites…"), como já fazem o app e o catálogo
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-351** (2026-12-14): **Telas do login por e-mail e senha aprovadas (r26 do 01).** Telas 15 LoginComSenha (tela 1 com o toggle ligado), 16 CriarConta (com aceite dos termos), 17 CodigoEmail, 18 EsqueciSenha e 19 TrocarSenha, e os estados `proprioComSenha` (PerfilAdulto) e `validoComSenha` (AceitarConvite). Depois do código, o app entra c…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-751** (2026-12-23): **Aviso (snackbar) do Android na posição dos protótipos nas janelas largas.** O aviso fica no centro da janela inteira, contando o trilho e a gaveta, como o `proto-snackbar` dos protótipos aprovados (`left: 16px; right: 16px`, centralizado), e não no centro do painel do conteúdo. A altura é a que cada protótipo pede…
- **DEC-761** (2026-12-18): **As telas do 01 aprovadas na r27 e na r28 valem nos protótipos de outros módulos que as repetem.** São três pontos. "Personalizar navegação" fica dentro de Preferências (protótipo `Preferencias`, IDF-P-25), e não no fim do próprio perfil. O perfil de outro adulto leva as ações destrutivas para a zona de perigo (`Pe…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-SENHA-004` | Senha: de **10 a 64 caracteres**, qualquer caractere (espaço e emoji inclusive), **sem regra de composição** (não exige maiúscula, número nem símbolo) e sem troca periódica obrigatória. É recusada se for igual ao e-mail ou à parte antes do "@", ou se estiver na lista de senhas mais comuns mantida no serviço. As mesmas regras valem no app (para avisar cedo) e no servidor (para valer de verdade), no cadastro, em "Esqueci a senha" e em "Trocar senha": o tamanho também é imposto pela política do pool do Cognito; as demais regras, pelo `servico-identidade-familia`, que é o único caminho de cadastro, nova senha e troca de senha (ADR-0071). |
| `RN-IDF-SENHA-011` | O login por e-mail e senha aparece só quando as **duas** condições valem: (a) o toggle de servidor `auth.password-sign-in.enabled` (AWS AppConfig) está ligado no ambiente; (b) o toggle de interface está ligado: nos apps, `auth_password_sign_in_ui_enabled` do Firebase Remote Config do projeto do ambiente; no web, o próprio `auth.password-sign-in.enabled`, recebido por `QRY-GetFeatureFlags`. Falha na leitura vale como desligado. Com (a) desligado, o servidor recusa cadastro, login por senha, pedido de código e renovação de sessão de conta que só tem senha; o login com Google não muda. **Dev e prod usam a mesma regra e a mesma build**; o que muda é o valor dos toggles em cada ambiente. |
| `RN-IDF-SENHA-013` | Trocar a senha ou concluir "Esqueci a senha" **encerra todas as outras sessões** da conta (outros aparelhos e web-app); a sessão de quem trocou continua ou começa com a nova senha. |
| `RN-IDF-SENHA-014` | A reautenticação de "Excluir conta" (`RN-IDF-AUTH-010`) é feita com a senha atual para conta de senha e com o Google para conta Google; conta com os dois meios escolhe qualquer um. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-SEG-020](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0013](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md) (aprovado), [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Item no perfil | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha007Test.kt` |
| C02 Conta só com Google | provável N/A | Mockado | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha007Test.kt` |
| C03 Trocar | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha007Test.kt` |
| C04 Senha atual errada | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/autenticacao-email-senha/src/test/kotlin/com/myfamilypal/feature/autenticacao-email-senha/RfIdfSenha007Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-SENHA-007] <título do cenário>`, para `grep -r RF-IDF-SENHA-007 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-SENHA-007.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/autenticacao-email-senha/RF-IDF-SENHA-007.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SENHA-007 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-SENHA-007` | `d0d3677e58814aca` |
| Cenário | `Conta só com Google` | `a2c3c991bbbea9aa` |
| Cenário | `Item no perfil` | `9b04fecd7dee5c99` |
| Cenário | `Senha atual errada` | `8f386e2cc07fdb9f` |
| Cenário | `Trocar` | `44bc0adfe097c8bc` |
| RN | `RN-IDF-SENHA-004` | `36cf02e1ed7aa856` |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` |
| RN | `RN-IDF-SENHA-013` | `288683aa9569cb49` |
| RN | `RN-IDF-SENHA-014` | `b968ff2343e43886` |
| Contrato | `codigo/contratos/family/commands/ChangePassword.v1.json` | `f72f7049722544c7` |
| Tela | `identidade-e-familia/PerfilAdulto` | `79b2cce4b917c0b5` |
| Tela | `identidade-e-familia/TrocarSenha` | `1812b654d9fbb234` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-14 | base alterada | Componente `Avatar` (novo); Componente `Badge` (novo); Componente `Banner` (novo); Componente `Button` (novo); Componente `Card` (novo); Componente `Field` (novo); Componente `IconButton` (novo); Componente `NavigationRail` (novo); Componente `Sheet` (novo); Componente `TopBar` (novo); Contrato `codigo/contratos/family/commands/ChangePassword.v1.json` (novo); RF `RF-IDF-SENHA-007` (a515b237→d0d3677e); Tela `identidade-e-familia/PerfilAdulto` (novo); Tela `identidade-e-familia/TrocarSenha` (novo) |
| 2026-12-16 | base alterada | Componente `Sheet` (d93df143→3bc0c698) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-17 | base alterada | Componente `Card` (b0220584→45548f54); Componente `ListItem` (novo); Tela `identidade-e-familia/PerfilAdulto` (cef4b6dc→b56b3a43) |
| 2026-12-26 | base alterada | Tela `identidade-e-familia/PerfilAdulto` (b56b3a43→79b2cce4); Tela `identidade-e-familia/TrocarSenha` (1f41efc2→1812b654) |
