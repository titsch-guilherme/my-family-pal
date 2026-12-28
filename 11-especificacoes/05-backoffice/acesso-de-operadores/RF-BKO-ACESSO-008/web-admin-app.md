---
id: ESP-RF-BKO-ACESSO-008-web-admin-app
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-BKO-ACESSO-008
componente: web-admin-app
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [web-admin-app]
base: b217981acd025bc9
atualizado: 2026-12-28
---

# RF-BKO-ACESSO-008 · web-admin-app — Recuperar o acesso quando perde a passkey

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-ACESSO-008](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-008--recuperar-o-acesso-quando-perde-a-passkey) · capacidade `acesso-de-operadores` · visão do RF: [README](README.md) · fila: [_por-componente/web-admin-app.md](../../_por-componente/web-admin-app.md)

> Como operador, quero recuperar o acesso se perder o aparelho, para voltar a trabalhar sem abrir brecha na segurança.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-25-r23 (2026-12-25) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Entrar, MinhaConta, Operadores |
| Componentes do design system em `3-aprovado` | ✅ | 12 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** módulo `acesso-de-operadores` em `codigo/apps/web-admin-app/src/modules/acesso-de-operadores/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-admin-app](../../../../03-arquitetura/02-por-componente/web-admin-app/README.md) · ficha [04-componentes/web-admin-app](../../../../04-componentes/web-admin-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-AdminResetOperatorFactors` | envia (`POST`, com `Idempotency-Key` por tentativa) | [AdminResetOperatorFactors.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminResetOperatorFactors.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminListMyPasskeys` | consulta (`GET`); respeita a consistência eventual | [AdminListMyPasskeys.v1.json](../../../../codigo/contratos/backoffice/admin/queries/AdminListMyPasskeys.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminRemoveMyPasskey` | envia (`POST`, com `Idempotency-Key` por tentativa) | [AdminRemoveMyPasskey.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminRemoveMyPasskey.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Entrar](../../../../05-design/telas/3-aprovado/backoffice/Entrar/README.md) | `entrar`, `primeiroAcesso`, `codigoReserva`, `recuperar`, `aprovarAcao`, `acaoAprovada`, `acaoRecusada`, `pedidoInvalido`, `reautenticar`, `sessaoExpirada`, `semAcesso` | compact, medium, expanded, large | [Entrar.dc.html](../../../../05-design/telas/3-aprovado/backoffice/Entrar/Entrar.dc.html) | 3-aprovado |
| [MinhaConta](../../../../05-design/telas/3-aprovado/backoffice/MinhaConta/README.md) | `lista`, `soEste`, `desconectar`, `desconectado`, `sairDeTodos`, `passkeyCadastrada`, `duasPasskeys`, `removerPasskey`, `passkeyRemovida` | compact, medium, expanded, large | [MinhaConta.dc.html](../../../../05-design/telas/3-aprovado/backoffice/MinhaConta/MinhaConta.dc.html) | 3-aprovado |
| [Operadores](../../../../05-design/telas/3-aprovado/backoffice/Operadores/README.md) | `lista`, `convidar`, `convidado`, `mudarPapel`, `papelMudado`, `desativar`, `desativado`, `redefinir`, `redefinido`, `clientes`, `semPermissao` | compact, medium, expanded, large | [Operadores.dc.html](../../../../05-design/telas/3-aprovado/backoffice/Operadores/Operadores.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Entrar | compact | sem navegação | 1 | 2 colunas | — | o próprio |
| Entrar | medium | sem navegação | 1 | 2 colunas | — | o próprio |
| Entrar | expanded | sem navegação | 1 | 2 colunas | — | o próprio |
| Entrar | large | sem navegação | 1 | 2 colunas | — | o próprio |
| MinhaConta | compact | NavigationRail | 1 | — | — | o próprio |
| MinhaConta | medium | NavigationRail | 1 | — | — | o próprio |
| MinhaConta | expanded | NavigationRail | 1 | — | — | o próprio |
| MinhaConta | large | rail expandido (gaveta) | 1 | — | — | o próprio |
| Operadores | compact | NavigationRail | 1 | — | — | o próprio |
| Operadores | medium | NavigationRail | 1 | — | — | o próprio |
| Operadores | expanded | NavigationRail | 1 | — | — | o próprio |
| Operadores | large | rail expandido (gaveta) | 1 | — | — | o próprio |

- Entrar: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).
- MinhaConta: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Avatar | [Avatar/web-app.md](../../../00-design-system/Avatar/web-app.md) | 3-aprovado |
| Badge | [Badge/web-app.md](../../../00-design-system/Badge/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Card | [Card/web-app.md](../../../00-design-system/Card/web-app.md) | 3-aprovado |
| Checkbox | [Checkbox/web-app.md](../../../00-design-system/Checkbox/web-app.md) | 3-aprovado |
| DataTable | [DataTable/web-app.md](../../../00-design-system/DataTable/web-app.md) | 3-aprovado |
| Field | [Field/web-app.md](../../../00-design-system/Field/web-app.md) | 3-aprovado |
| NavigationRail | [NavigationRail/web-app.md](../../../00-design-system/NavigationRail/web-app.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/web-app.md](../../../00-design-system/SegmentedControl/web-app.md) | 3-aprovado |
| Sheet | [Sheet/web-app.md](../../../00-design-system/Sheet/web-app.md) | 3-aprovado |
| Snackbar | [Snackbar/web-app.md](../../../00-design-system/Snackbar/web-app.md) | 3-aprovado |

**Mapa da tela para React (@mfp/ui, backoffice)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px; as classes mfp-* de @mfp/ui já trazem as medidas):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Entrar | `mfp-badge` | `warning` | `Badge` | ✓ |
| Entrar | `mfp-banner` | — | `Banner` | ✓ |
| Entrar | `mfp-button` | `block`, `lg`, `outline`, `primary`, `sm`, `text` | `Button` | ✓ |
| Entrar | `mfp-card` | `elevated` | `Card` | ✓ |
| Entrar | `mfp-dialog` | — | `Dialog` | ✓ |
| Entrar | `mfp-field` | — | `Field` | ✓ |
| Entrar | `mfp-segmented` | — | `Segmented` | falta |
| MinhaConta | `mfp-badge` | `success`, `warning` | `Badge` | ✓ |
| MinhaConta | `mfp-banner` | `warning` | `Banner` | ✓ |
| MinhaConta | `mfp-button` | `danger`, `outline`, `sm`, `text` | `Button` | ✓ |
| MinhaConta | `mfp-data-table` | — | `DataTable` | falta |
| MinhaConta | `mfp-dialog` | — | `Dialog` | ✓ |
| MinhaConta | `mfp-inline-confirm` | — | `InlineConfirm` | falta |
| MinhaConta | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| MinhaConta | `mfp-segmented` | — | `Segmented` | falta |
| MinhaConta | `mfp-snackbar` | — | `Snackbar` | ✓ |
| MinhaConta | `mfp-top-bar` | — | `TopBar` | ✓ |
| Operadores | `mfp-badge` | `success`, `warning` | `Badge` | ✓ |
| Operadores | `mfp-banner` | `warning` | `Banner` | ✓ |
| Operadores | `mfp-button` | `danger`, `outline`, `primary`, `sm`, `text` | `Button` | ✓ |
| Operadores | `mfp-card` | — | `Card` | ✓ |
| Operadores | `mfp-checkbox` | — | `Checkbox` | ✓ |
| Operadores | `mfp-data-table` | `compact` | `DataTable` | falta |
| Operadores | `mfp-dialog` | — | `Dialog` | ✓ |
| Operadores | `mfp-empty-state` | — | `EmptyState` | ✓ |
| Operadores | `mfp-field` | — | `Field` | ✓ |
| Operadores | `mfp-inline-confirm` | — | `InlineConfirm` | falta |
| Operadores | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| Operadores | `mfp-segmented` | — | `Segmented` | falta |
| Operadores | `mfp-snackbar` | — | `Snackbar` | ✓ |
| Operadores | `mfp-tabs` | — | `Tabs` | falta |
| Operadores | `mfp-top-bar` | — | `TopBar` | ✓ |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-182** (2026-12-14): Os pontos 1 a 3 do catálogo administrativo do backoffice (um arquivo com uma seção por serviço; funções próprias para operadores, clientes conectados e trilha em `/api/backoffice/v1`; espelho gerado do contrato público) ficam aprovados como decisão de arquitetura. Como o ADR-0061 está aprovado e não se edita, eles v…
- **DEC-243** (2026-12-13): No web, o que é só local mora num arquivo `*.local.ts(x)` com um gêmeo `*.release.ts(x)` (que exporta `undefined` ou o vazio). O build de produção troca um pelo outro (`NormalModuleReplacementPlugin` no webpack do web-app; plugin `releaseTwins` em `codigo/apps/scripts/vite-release.ts` na landing e no backoffice), e… _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-245** (2026-12-13): Módulos web sem serviço recebem em dev e prod um adaptador vazio ou indisponível, nunca o simulado: no web-app, `home`, `foods`, `recipes`, `menu` e `assistant` listam vazio; no backoffice, catálogo e monitoramento do assistente mostram o estado de erro, e o diretório de usuários e famílias fica sem dados até o serv… _(vigente (aprovada pelo responsável em 2026-12-13, cartão de decisão no chat do projeto: "Vazios em dev"))_
- **DEC-437** (2026-12-14): **Contratos administrativos do 05: dado pessoal fora da URL, promover só promove, motivo condicional e papéis sem repetição (code review cr01, BKO-007, -009, -011, -012).** (1) BKO-007: o `term` das buscas e o `reason` das queries vão no cabeçalho `X-Mfp-Admin-Params` (JSON em base64url, mesmas regras de `params`),… _(vigente; rodada 05 r04 aprovada pelo Guilherme em 2026-12-14 13:39 UTC ("Pode aprovar de 1 a 4"))_
- **DEC-500** (2026-12-14): (Faixa DEC-500 a DEC-509 para os controles de plataforma do assistente.) **As ideias do post da Netflix sobre isolar, observar e controlar agentes entram nos requisitos e na arquitetura do assistente como proposta.** Pedido do responsável na thread: "vamos ajustar as ADRs RF e RNF com essas sugestões". Entram: (1) o… _(vigente (ADR-0072, RF-IA-CONVERSA-018 e RF-BKO-USOIA-007 e -008 aprovados em 2026-12-14 nas rodadas 04 r07 e 05 r05; os RNF novos seguem `proposto`))_
- **DEC-940** (2026-12-22): **Haverá um serviço de MCP também para membros, com acesso liberado membro a membro pelo operador, no backoffice.** (Faixa DEC-940 a DEC-949 do MCP para membros.) O acesso nasce desligado para todos, e o administrador da família não consegue ligar. Muda a decisão de ter MCP só para o backoffice
- **DEC-1012** (2026-12-23): **O pool dos operadores começa só em dev e com o domínio de prefixo do Cognito** (`mfp-dev-backoffice.auth.us-east-1.amazoncognito.com`), porque o domínio próprio `auth.admin.<ambiente>` depende do CloudFront, ainda bloqueado na conta. A passkey fica presa ao domínio: na troca para o domínio próprio, cada operador c…
- **DEC-1013** (2026-12-23): **As funções próprias do backoffice ficam no `servico-backoffice`, um pacote com duas Lambdas.** Uma atende os commands e pode mudar o pool; a outra atende as queries e só lê. Não há projeção nem outbox: o dado é o próprio pool do Cognito, lido em toda chamada, para o papel novo e a desativação valerem na hora. A ta…
- **DEC-1014** (2026-12-23): **A trilha do backoffice começa numa tabela da conta do ambiente** (`mfp-<env>-backoffice-audit`), em que as funções só podem acrescentar registros, com 2 anos de retenção. Quem administra a conta ainda consegue apagá-la, então ela não cumpre a imutabilidade do `RN-BKO-AUDIT-004`. O backoffice não vai a prod antes d…
- **DEC-1018** (2026-12-24): **Convidar de novo o e-mail de um operador desativado o reativa.** A tabela de estados aprovada prevê a volta por "novo convite", e não havia operação para isso. O `AdminInviteOperator` serve aos dois casos, sem contrato novo: a conta volta com o mesmo `operatorId` e histórico, com o nome e o papel do convite, e cad…
- **DEC-1200** (2026-12-24): (Faixa DEC-1200 a DEC-1219 da implementação do backoffice.) **O painel do backoffice em dev fica em `admin.dev.my-family-pal.com`, num app próprio do Amplify Hosting, até o CloudFront ser liberado.** É a mesma ponte da landing e do `web-app`, com a API de gestão na mesma origem (`/api`), CSP que só fala com o pool d…
- **DEC-1201** (2026-12-24): **O painel leva o operador ao login gerenciado e não repete as mensagens dele.** A tela `Entrar` envia o e-mail (`login_hint`); a passkey sem verificação do usuário é recusada pelo Cognito, sem mensagem do painel, e por isso `RF-BKO-ACESSO-001` C02 é provado no E2E, não em teste com a API simulada. O outro método se…
- **DEC-1202** (2026-12-24): **A tela Operadores pede tudo o que o serviço exige e confirma num diálogo.** O convite pede nome, e-mail, um ou mais papéis, tipo de motivo e motivo. Mudar papel, desativar e redefinir os métodos (`RF-BKO-ACESSO-008` C02, que não tinha tela) abrem no mesmo diálogo, em toda linha, porque o painel preso ao botão fica…
- **DEC-1203** (2026-12-24): **O painel mostra só o que o papel e a situação do operador permitem.** Quem abre o endereço de `Operadores` sem ser Administrador da plataforma vê "Seu papel não permite esta ação.". A linha de quem está desativado não tem ações; para voltar, a pessoa é convidada de novo (DEC-1018). O Suporte vê "Catálogo", só para…
- **DEC-1210** (2026-12-24): **Nenhum operador passa do primeiro acesso sem a passkey, e só a passkey conta como passkey recente.** O login gerenciado deixa pular o cadastro ("Not now"); o painel então mostra só "Crie sua passkey", que abre o cadastro no Cognito, e "Sair". O texto diz que a reserva já está cadastrada, porque o Cognito pede o au…
- **DEC-1211** (2026-12-24): **Quem tenta usar um convite vencido é recusado pelo login gerenciado, sem mensagem do painel.** A senha provisória é digitada na página do Cognito, que o painel não desenha nem consulta (DEC-1201). "Perdi minha passkey", na tela Entrar, diz que só um administrador da plataforma gera um convite novo, e a lista Opera…
- **DEC-1212** (2026-12-24): **A cópia imutável da trilha do backoffice é um objeto por registro, num bucket da `mfp-security` com Object Lock.** Uma função do ambiente lê o Stream da tabela da trilha e só pode acrescentar objetos; a política do bucket recusa gravar por cima. Em prod o modo é `COMPLIANCE` por 731 dias: nem a raiz da conta nem a…
- **DEC-1406** (2026-12-24): **As ações da equipe vêm da trilha, por um índice por família ou conta.** A função da identidade só consulta esse índice; a trilha inteira continua lida só pelo `servico-backoffice`. A linha do tempo mostra as ações concluídas, com o motivo e sem o nome do operador, e deixa as consultas na trilha. O filtro "Conta e…
- **DEC-1410** (2026-12-24): **Cada módulo decide sozinho se o dado sensível está revelado.** Alimentação e saúde guardam uma cópia da revelação, por membro e operador, que expira junto com os 30 minutos; sem ela, a consulta nem lê o dado. A tela só consulta a saúde depois da revelação e tenta de novo por até 15 segundos enquanto a cópia chega.…
- **DEC-1426** (2026-12-24): **Um nome novo no catálogo base tira a tradução automática do nome antigo.** O operador corrige o nome principal do item; os apps em pt-BR mostram a tradução feita pela carga, que descreve o nome que deixou de valer. Sem tirá-la, a correção não chegaria a essas famílias. O item renomeado passa a ter um nome só, o qu…
- **DEC-1461** (2026-12-24): **O `mcp-backoffice` não guarda estado: a prévia e a confirmação são as da API de gestão.** A API já cria, guarda e gasta o `confirmationId` em todos os canais (DEC-181), então a tabela `mcp-confirmations` do ADR-0062 §1 não é criada. O servidor decide só a etapa: sem `confirmationId`, a chamada vai sempre como prév…
- **DEC-1463** (2026-12-24): **O escopo do token do MCP do backoffice é `<endereço do MCP>/use`, e não `admin-api/mcp`.** Precisa os itens 2 e 3 do ADR-0062 (a API de gestão passa a aceitar esse mesmo token), pelo mesmo motivo da DEC-947: os clientes do Claude mandam o endereço do MCP como destino, e o Cognito só grava o destino no token quando…
- **DEC-1464** (2026-12-24): **A aprovação de uma ação do MCP fica na própria confirmação da API de gestão, e exige passkey usada depois do pedido.** A prévia de uma ação que pede passkey guarda, por 5 minutos, o cliente, o alvo, o efeito e o motivo; `AdminApproveActionRequest` marca essa confirmação, e só ela, como aprovada. Um login anterior…
- **DEC-1465** (2026-12-24): **Desconectar um cliente é recusar, na API de gestão, todo token daquele login.** O Cognito só revoga uma renovação para quem tem o token dela, e o servidor não o tem. A API anota cada conexão pelo identificador do login que o Cognito põe em todo token (`origin_jti`), com o cliente, o início e o último uso, e recusa…
- **DEC-1467** (2026-12-24): **O PR da página de aprovação entra com três casos do `RF-BKO-ACESSO-004` adiados, só no painel.** A página entrega o C04 (pelo MCP), e por isso o portão cobra o RF inteiro. C01 (excluir conta pede a passkey), C02 (passkey recente não pede de novo) e C03 (bloquear um usuário não pede), com as capturas `bko-entrar-re…
- **DEC-1469** (2026-12-24): **A lista de ferramentas do MCP do backoffice usa os papéis que a API de gestão devolve em `AdminGetMyOperator`, e não os do token.** Em `dev`, o primeiro cliente real conectou e recebeu zero ferramentas: a lista era filtrada pelo `cognito:groups` do token, que não trouxe nenhum papel. A API já lê os papéis do pool…
- **DEC-1470** (2026-12-28): **O fim automático do acesso ao MCP de um membro entra na trilha pela função da linha do tempo, a partir do evento.** A `RN-BKO-MCPMEM-005` pede o registro também quando ninguém da equipe agiu, e quem sai, é removido ou exclui a conta passa pela API das famílias, que não escreve na trilha e não deve ganhar esse aces…
- **DEC-1471** (2026-12-28): **O cartão do acesso ao MCP pede só o texto do motivo, e a lista de acessos também busca pela conta.** (1) O painel de liberar e de retirar tem um só campo "Motivo", como no protótipo, mas de texto livre: o protótipo mostra uma lista de motivos prontos. O campo começa com o texto dado para abrir a ficha. O tipo do m…
- **DEC-1472** (2026-12-28): **O cliente MCP do backoffice conecta direto quando o operador já tem a sessão aberta, sem tela de confirmação.** O `RF-BKO-ACESSO-003` C01 e o protótipo `Entrar` pediam para confirmar o cliente, e o login do Cognito não tem essa etapa (`DIV-1471`). Basta a liberação do acesso à pessoa: só clientes cadastrados conec…
- **DEC-2401** (2026-12-28): **O texto dos campos vai para o centro em todas as plataformas que têm o desvio.** O web corrige junto com os protótipos, no componente que os dois dividem. O iPhone foi medido e já está no centro, então não muda; o Android também não

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-ACESSO-002` | **Fatores aceitos:** passkey com verificação do usuário (biometria ou PIN), que sozinha satisfaz o MFA, é a forma preferida; código de aplicativo autenticador (TOTP) é o método de reserva e é usado como segundo fator. Não há SMS, código por e-mail nem passkey sem verificação do usuário. Todo operador tem os dois métodos cadastrados. |
| `RN-BKO-ACESSO-008` | **Recuperação:** com um dos dois métodos o operador troca o outro sozinho; sem nenhum, só um administrador da plataforma redefine (com motivo), o que gera um novo convite. Não existe recuperação por e-mail nem por senha. A passkey é trocada em Minha conta: a nova é cadastrada primeiro, e remover uma pede outra passkey usada nos últimos 5 minutos. A última nunca sai. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-SEG-004](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-ADMIN-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-SEG-005](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Entrar com o método de reserva e trocar a passkey | provável N/A | Mockado, E2E | `codigo/apps/web-admin-app/tests/rf-bko-acesso-008.test.tsx` |
| C02 Perdeu os dois métodos | provável N/A | Mockado, E2E | `codigo/apps/web-admin-app/tests/rf-bko-acesso-008.test.tsx` |
| C03 Sem autoatendimento | provável N/A | Mockado, E2E | `codigo/apps/web-admin-app/tests/rf-bko-acesso-008.test.tsx` |
| C04 A última passkey não sai | cobre | Mockado | `codigo/apps/web-admin-app/tests/rf-bko-acesso-008.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-ACESSO-008] <título do cenário>`, para `grep -r RF-BKO-ACESSO-008 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-admin-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/web-admin-app run "/^(typecheck|test|lint|build)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-ACESSO-008.md](../../../../06-qualidade/validacoes/05-backoffice/acesso-de-operadores/RF-BKO-ACESSO-008.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-ACESSO-008 --componentes bko,admin`. Cada componente preenche as próprias linhas (`Componente` = `admin`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-admin-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-ACESSO-008` | `bf1fe926a6d6c9ac` |
| Cenário | `A última passkey não sai` | `db47145dcb0140b9` |
| Cenário | `Entrar com o método de reserva e trocar a passkey` | `7682f44e94f785ca` |
| Cenário | `Perdeu os dois métodos` | `5a5b3dc9f35e4922` |
| Cenário | `Sem autoatendimento` | `b30e6f4bdda858ea` |
| RN | `RN-BKO-ACESSO-002` | `e3b80cfda8c9176a` |
| RN | `RN-BKO-ACESSO-008` | `cc9491fda62a3126` |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminRemoveMyPasskey.v1.json` | `d53fa7e39152a224` |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminResetOperatorFactors.v1.json` | `c00b9e47613141e3` |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminListMyPasskeys.v1.json` | `b94a64a45f6ebfc9` |
| Tela | `backoffice/Entrar` | `14855a16e64bf2be` |
| Tela | `backoffice/MinhaConta` | `595927a004b0187a` |
| Tela | `backoffice/Operadores` | `6bb4d88ee2f47abd` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `DataTable` | `37cd167958beaa19` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Tela `backoffice/Entrar` (4084071c→de6084d4) |
| 2026-12-24 | base alterada | Componente `Avatar` (novo); Componente `Checkbox` (novo); Componente `DataTable` (novo); Componente `NavigationRail` (novo); Componente `SegmentedControl` (novo); Componente `Snackbar` (novo); Tela `backoffice/Entrar` (de6084d4→b5ab2be2); Tela `backoffice/Operadores` (novo) |
| 2026-12-24 | base alterada | Tela `backoffice/Entrar` (b5ab2be2→38b3e4fb) |
| 2026-12-24 | base alterada | Tela `backoffice/Entrar` (38b3e4fb→537eeb11) |
| 2026-12-25 | status a fazer → implementada |  |
| 2026-12-25 | status implementada → em implementação |  |
| 2026-12-25 | base alterada; status em implementação → a atualizar | Cenário `A última passkey não sai` (novo); Contrato `codigo/contratos/backoffice/admin/commands/AdminRemoveMyPasskey.v1.json` (novo); Contrato `codigo/contratos/backoffice/admin/queries/AdminListMyPasskeys.v1.json` (novo); RN `RN-BKO-ACESSO-008` (c6823c01→cc9491fd); Tela `backoffice/MinhaConta` (novo) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-25 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/backoffice/admin/commands/AdminRemoveMyPasskey.v1.json` (324fa473→d53fa7e3); Contrato `codigo/contratos/backoffice/admin/queries/AdminListMyPasskeys.v1.json` (6b0314d9→b94a64a4) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-28 | base alterada; status implementada → a atualizar | Tela `backoffice/Entrar` (537eeb11→14855a16) |
| 2026-12-28 | status a atualizar → implementada |  |
