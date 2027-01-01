---
id: QUAL-RASTREABILIDADE
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado, 01-requisitos-funcionais/01-identidade-e-familia, 01-requisitos-funcionais/02-alimentacao, 01-requisitos-funcionais/03-saude-e-exercicios, 01-requisitos-funcionais/04-assistente-ia, 01-requisitos-funcionais/05-backoffice, 01-requisitos-funcionais/06-landing-page, 01-requisitos-funcionais/07-inicio, 01-requisitos-funcionais/08-tarefas-e-calendario, 01-requisitos-funcionais/09-onboarding, 02-requisitos-nao-funcionais, 03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md, 03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md, 03-arquitetura/01-sistema/02-decisoes-adr, 05-design/telas/identidade-e-familia.md, 03-arquitetura/01-sistema/09-modulos-e-camadas, 03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md, 03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md, codigo]
afeta: [06-qualidade/estrategia-de-testes, 06-qualidade/validacoes, 07-devops/ci-cd, .github]
atualizado: 2026-12-31
---

# Rastreabilidade

Matriz que liga **requisito → quem o implementa → contrato → qualidade exigida → decisão → tela → teste**. Cobre os módulos `00-compartilhado`, `01-identidade-e-familia`, `04-assistente-ia`, `02-alimentacao`, `03-saude-e-exercicios`, `05-backoffice`, `06-landing-page`, `07-inicio`, `08-tarefas-e-calendario` e `09-onboarding`. Os módulos 05, 06 e 07 ainda não têm catálogo de contratos: as linhas trazem placeholders `pendente (...)` e a ferramenta do assistente correspondente.

## Como ler e manter

- **Status de teste:** não fica nesta matriz. Está no [registro de validação](../validacoes/README.md) de cada RF e, reunido, no índice de cada módulo (`06-qualidade/validacoes/<modulo>/README.md`), gerado por `validacao.py indice` e fora do git (`DEC-1360`).
- **Contratos:** IDs de `03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md` (rascunho); schemas em `codigo/contratos/`. `pendente (cat. ali)`, `pendente (cat. sau)` e `pendente (API admin)` = catálogo do serviço ainda não escrito. `—` = sem contrato (fluxo só de cliente ou de plataforma). `(lacuna)` = o RF ou a ferramenta do assistente pede algo que o catálogo ainda não tem.
- **Componentes:** `and` = `app-android`, `ios` = `app-ios`, `web` = `web-app`, `id-fam` = serviço `identidade-família` (`servicos-cqrs`), `bko` = `servico-backoffice`, `agente` = `api-agente`, `land` = `landing-page` (página `/invite/{token}`), `espera` = `servico-lista-de-espera` (proposto no ADR-0037, condicional à PQ-009), `ali` = `servico-alimentacao`, `sau` = `servico-saude`, `admin` = `web-admin-app`, `mcp` = `mcp-backoffice`, `mcp-mem` = `mcp-membros`, `tar` = `servico-tarefas-e-calendario` e `notif` = `servico-notificacoes` (ADR-0086 e ADR-0089), `apps` = `and, ios, web`.
- **RNF:** IDs de `02-requisitos-nao-funcionais/`. RNF transversais a quase todas as linhas (`RNF-SEG-008`, `RNF-OBS-001`, `RNF-OBS-003`, `RNF-USAB-001`, `RNF-USAB-003`, `RNF-COMPAT-004`) valem para tudo e são citados só onde pesam mais.
- **ADRs:** todos `proposto`. Os que valem para todas as linhas: ADR-0006 (Lambda), ADR-0016 (TypeScript), ADR-0018 (contratos), ADR-0020 (DynamoDB).
- **Tela:** número, nome e estado (`?state=`) da tela em `05-design/telas/identidade-e-familia.md` (1 Login, 2 CriarFamilia, 3 Familia, 4 Convite, 5 Compartilhar, 6 MembroPendente, 7 PerfilAdulto, 8 Dependente, 9 FamiliaAdaptativa, 10 ConviteWeb, 11 AceitarConvite, 12 Termos, 13 InicioDependente), copiado da tabela "Rastreabilidade" do `README.md` do protótipo (fonte desta coluna para `RF-IDF-*`). Nos módulos 02 e 03, `P0 <arquivo>` = `05-design/_arquivo/0-prototipo-inicial/`; `R1 <Tela>` = tela em rascunho em `05-design/telas/1-rascunho/<modulo>/<Tela>/` (treinos, desde 2026-12-09). No módulo 05, `<n> <Tela>` = tela de `05-design/telas/backoffice.md` (aprovadas na r02 de 2026-12-13) e `sem tela (API e MCP)` = RF sem interface própria, provado pelo contrato e pelos testes da API e do MCP. `n/p` = não prototipada.

Fluxo de uso: ao implementar um RF, crie o registro do RF em [`../validacoes/`](../validacoes/README.md) com `validacao.py novo <RF>`. Nele, cada cenário Gherkin aponta o teste em `codigo/`, onde ele roda (`CI <workflow>` ou `Local <dispositivo>`) e a execução, com o SHA, o resultado e o run da CI ou o `PR #<n>` com a evidência. Processo completo em [`validacoes` → Processo](../validacoes/README.md#processo-sempre-que-um-requisito-for-implementado-e-validado).

## Onde ficam as evidências

| Tipo de verificação | Onde fica a prova | Quem confere |
|---|---|---|
| Testes da CI (unidade, componente, arquitetura, contrato, build, IaC, docs) | Execução do workflow `ci-<componente>.yml` do PR (job `resultado`, relatórios como artefato do run); histórico do GitHub Actions | Proteção de `main` (check obrigatório) |
| Testes locais com dispositivo (emulador Android, simulador iOS), tudo que exige Mac/Xcode, acessibilidade manual, dark mode e tablet | **Anexos da seção "Evidências" do PR**, no formato do template da aplicação ([`.github/PULL_REQUEST_TEMPLATE/`](../../.github/PULL_REQUEST_TEMPLATE/)): SHA testado, versões, dispositivos, relatório e capturas | Revisor do PR (Definition of Done; portão G1L de [`estrategia-de-testes`](../estrategia-de-testes/README.md#4-portões-de-qualidade)) |
| Fluxos transversais no ambiente local ([ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)) | Anexos do PR (perfil, componentes, saída do fluxo) | Revisor do PR |
| Pós-deploy em `dev` (fumaça, integração, E2E) | Execução do `deploy-dev.yml` do SHA (relatórios no resumo do run) | Portão G2; aprovador de `prod` |
| Release de loja | Anexos do PR de release (versão/build, faixa interna/TestFlight, relatórios) | Responsável, antes da produção nas lojas (G5) |

Os binários de evidência **não** são versionados no repositório (binários, risco de dado pessoal, desatualização; [ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md#7-evidências-no-pr)). O que é versionado é o **registro de validação** de cada requisito ([`../validacoes/`](../validacoes/README.md)): critérios, testes, execuções com SHA e resumo do resultado, e o link para o run ou PR. A matriz aponta para o registro.

## 1. Matriz RF → teste

### 1.0 Compartilhados do app (`RF-APP-*`)

#### Navegação principal (`navegacao-principal`)

Sem contrato: a navegação é só de cliente. Tela: componentes e telas de `05-design` que mostram o comportamento (TabBar, NavigationRail, protótipos com `?size=`).

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-APP-NAV-001 | Destinos principais e ordem padrão | apps | — | RNF-USAB-007, RNF-COMPAT-004 | ADR-0028 | TabBar, NavigationRail; 3 Familia, 13 InicioDependente |
| RF-APP-NAV-002 | Forma da navegação pela largura da janela | apps | — | RNF-USAB-007, RNF-COMPAT-004 | ADR-0028 | 9 FamiliaAdaptativa (`?size=`) |
| RF-APP-NAV-003 | Trocar de destino sem perder o lugar | apps | — | RNF-USAB-010 | ADR-0028 | n/p |
| RF-APP-NAV-004 | Destino atual visível e anunciado | apps | — | RNF-USAB-001, RNF-USAB-004, RNF-USAB-005, RNF-USAB-006, RNF-USAB-009 | ADR-0028 | TabBar, NavigationRail (estados) |
| RF-APP-NAV-005 | Onde a navegação aparece e onde some | apps | — | RNF-USAB-007 | ADR-0028 | 1 Login, 2 CriarFamilia, 4 Convite, 7 PerfilAdulto, 8 Dependente |
| RF-APP-NAV-006 | Selo de atenção num destino | apps | — | RNF-USAB-006, RNF-USAB-008 | ADR-0028, ADR-0026 | TabBar (variante com selo) |
| RF-APP-NAV-007 | Seções dentro de um destino, com voltar entre seções | apps | — | RNF-USAB-010 | ADR-0028 | Saúde: TreinosPlano, Objetivos, Progresso (módulo 03) |
| RF-APP-NAV-008 | Mesma navegação para o dependente | apps | — | — | ADR-0028, ADR-0015 | 13 InicioDependente `familia` |
| RF-APP-NAV-009 | Endereços no navegador e "voltar" | and, web | — | RNF-I18N-010, RNF-MANUT-015 | ADR-0032 | n/p |
| RF-APP-NAV-010 | Ordem dos destinos configurável e item "Mais" | apps | — | RNF-USAB-010 | ADR-0042 | n/p |
| RF-APP-DADOS-001 | Abrir com dados guardados e atualizar sozinho | apps | — | RNF-DISP-007 | ADR-0042 | Telas com dados dos módulos 01, 03 e 07 |
| RF-APP-DADOS-002 | Puxar para atualizar (e botão "Atualizar" em telas largas) | apps | — | RNF-DISP-007, RNF-USAB-010 | ADR-0042, ADR-0028 | Telas com dados dos módulos 01, 03 e 07 (revisão de design pendente) |
| RF-APP-DADOS-003 | Sem conexão, a tela continua legível | apps | — | RNF-DISP-007 | ADR-0042 | n/p |
| RF-APP-DADOS-004 | Sem conexão, ações da família ficam indisponíveis | apps | — | RNF-DISP-007 | ADR-0042 | n/p |
| RF-APP-DADOS-005 | Preferências e trabalho em andamento entram na fila | apps | — | RNF-DISP-007 | ADR-0042, ADR-0038 | n/p |
| RF-APP-DADOS-006 | Voltar de uma criação atualiza a tela de origem | apps | — | RNF-DISP-007 | ADR-0042 | Telas com dados dos módulos 01, 03 e 07 |
| RF-APP-TELA-001 | Teclado aberto: campo e ação principal visíveis | apps | — | RNF-USAB-013, RNF-USAB-005 | ADR-0026 | TecladoEFolhas |
| RF-APP-TELA-002 | Folha que fecha ao arrastar e acompanha o teclado | apps | — | RNF-USAB-013, RNF-USAB-006 | ADR-0026 | TecladoEFolhas |

### 1.1 Identidade e família (`RF-IDF-*`)

#### Autenticação com Google (`autenticacao-google`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-IDF-AUTH-001 | Splash padrão do SO | and, ios | — | RNF-DESEMP-005, RNF-ANDROID-DESEMP-001, RNF-IOS-DESEMP-001 | ADR-0022 | Não desenhada (padrão do sistema) |
| RF-IDF-AUTH-002 | Tela de introdução | and, ios | — | RNF-USAB-001, RNF-USAB-003 | ADR-0022, ADR-0026 | 1 Login |
| RF-IDF-AUTH-003 | Entrar com conta Google | and, ios, id-fam | CMD-RegisterUserAccount, QRY-GetMyContext | RNF-SEG-009, RNF-ANDROID-SEG-001, RNF-IOS-SEG-001 | ADR-0015 | 1 Login (`mfp-button--google`) |
| RF-IDF-AUTH-004 | Criação da conta no primeiro acesso | id-fam | CMD-RegisterUserAccount, EVT-UserAccountRegistered | RNF-PRIV-004, RNF-CQRS-DISP-001 | ADR-0015, ADR-0019 | 1 → 2 (nenhum formulário de cadastro) |
| RF-IDF-AUTH-005 | Destino após o login | and, ios, web, id-fam | QRY-GetMyContext | RNF-DESEMP-001 | ADR-0015 | 1 `primeiro` → 2; `comFamilia` → Início; 11 `valido` → Início |
| RF-IDF-AUTH-006 | Sessão mantida entre aberturas | and, ios, web, id-fam | — (refresh do Cognito; web: token handler `/api/auth/v1/*`, DEC-300) | RNF-SEG-009, RNF-WEB-SEG-001 | ADR-0015 | 1 `sessao` |
| RF-IDF-AUTH-007 | Login cancelado ou com falha | and, ios | — | RNF-USAB-011 | ADR-0015 | 1 `carregando`, `erro`; FL-IDF-AUTH-01 E3 em 21 |
| RF-IDF-AUTH-008 | Sair da conta | and, ios, web | — | RNF-SEG-009 | ADR-0015 | 7 `confirmarSairConta`; 2 `sairConta` |
| RF-IDF-AUTH-009 | Login no web-app | web | QRY-GetMyContext | RNF-SEG-009, RNF-WEB-SEG-001 | ADR-0015, ADR-0032 | Mesma tela 1, sem splash |
| RF-IDF-AUTH-010 | Excluir conta | and, ios, web, id-fam | CMD-DeleteUserAccount, EVT-MemberLeft, EVT-FamilyDeleted, EVT-UserAccountDeleted | RNF-PRIV-006, RNF-SEG-009 | ADR-0015 | 7 `confirmarExcluirConta`, `confirmarExcluirContaUnico` |
| RF-IDF-AUTH-011 | Aceitar Termos de Uso e Política de Privacidade no primeiro acesso | and, ios, web, id-fam | CMD-RegisterUserAccount, QRY-GetMyContext | RNF-PRIV-011, RNF-PRIV-002 | ADR-0015 | 12 Termos `primeiroAcesso`, `novaVersao`, `recusou` |
| RF-IDF-AUTH-012 | Conta bloqueada | and, ios, web | — (recusa `403 account-blocked` de qualquer contrato; recusa do Cognito no login) | RNF-SEG-009, RNF-USAB-011 | ADR-0015 | 21 ContaBloqueada `padrao`, `copiado` |

#### Gestão de família (`gestao-de-familia`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-IDF-FAMILIA-001 | Criar a primeira família | and, ios, web, id-fam | CMD-CreateFamily, EVT-FamilyCreated, EVT-MemberJoined | RNF-CQRS-DISP-001 | ADR-0015, ADR-0019 | 2 |
| RF-IDF-FAMILIA-002 | Tela Família (gerenciar membros) | and, ios, web, id-fam | QRY-GetFamily, QRY-ListFamilyMembers, QRY-ListPendingInvites | RNF-DESEMP-001, RNF-CQRS-CONS-001 | ADR-0020 | 3 `admin`, `membro`; 9 |
| RF-IDF-FAMILIA-003 | Nome da família | and, ios, web, id-fam | CMD-RenameFamily, EVT-FamilyRenamed | RNF-CQRS-SEG-001 | ADR-0018 | 3 `renomear`; campo em 2; sobrelinha da TopBar em 3 e 9 |
| RF-IDF-FAMILIA-004 | Promover membro a administrador | and, ios, web, id-fam | CMD-ChangeMemberRole, EVT-MemberRoleChanged | RNF-CQRS-SEG-001, RNF-SEG-008 | ADR-0015 | 7 `adminVeMembro`, `confirmarPromover` |
| RF-IDF-FAMILIA-005 | Deixar de ser administrador | and, ios, web, id-fam | CMD-ChangeMemberRole, EVT-MemberRoleChanged | RNF-CQRS-SEG-001 | ADR-0015 | 7 `adminVeAdmin`, `proprioAdmin`, `confirmarRebaixar`, `proprioUltimoAdmin` |
| RF-IDF-FAMILIA-006 | Remover membro adulto | and, ios, web, id-fam | CMD-RemoveMember, EVT-MemberRemoved | RNF-PRIV-006, RNF-CQRS-PRIV-001 | ADR-0019 | 7 `confirmarRemover` |
| RF-IDF-FAMILIA-007 | Remover perfil de dependente | and, ios, web, id-fam | CMD-RemoveMember, EVT-MemberRemoved | RNF-PRIV-003, RNF-PRIV-006 | ADR-0019 | 8 `confirmarRemover` |
| RF-IDF-FAMILIA-008 | Sair da família | and, ios, web, id-fam | CMD-LeaveFamily, EVT-MemberLeft | RNF-PRIV-006, RNF-CQRS-PRIV-001 | ADR-0019 | 7 `confirmarSair`, `sairBloqueado`, `confirmarSairUnico`; 2 `removido` |

#### Sobre o app (`sobre-o-app`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-IDF-SOBRE-001 | Link "Sobre o app" na tela Família | and, ios, web | — | RNF-I18N-001 | — | 3, 9, 13 `familia` |
| RF-IDF-SOBRE-002 | Tela Sobre o app | and, ios, web | — | RNF-I18N-001, RNF-I18N-002 | — | 14 `inicio` |
| RF-IDF-SOBRE-003 | Termos de Uso e Política de Privacidade a partir do app | and, ios, web, id-fam | — (versão aceita de RN-IDF-AUTH-011) | RNF-PRIV-011, RNF-I18N-010 | — | 14 `inicio`, `semConexao` |
| RF-IDF-SOBRE-004 | Licenças de código aberto | and, ios, web | — | — | ADR-0029; ADR a criar (IDF-P-21) | 14 `licencas`, `licencaDetalhe` |
| RF-IDF-SOBRE-005 | Atribuições de dados e conteúdo | and, ios, web, ali | — | RNF-PRIV-004 | ADR-0046, ADR-0074 | 14 `licencas` |
| RF-IDF-SOBRE-006 | Perguntas frequentes sobre as funcionalidades | and, ios, web | — | RNF-I18N-001, RNF-I18N-002 | — | 14 `faq`, `faqAberta` |
| RF-IDF-TESTE-001 | Criar conta de teste por API | id-fam, infra | CMD-CreateTestAccount | RNF-SEG-019, RNF-MANUT-016 | ADR-0066, ADR-0013 | — (sem tela) |
| RF-IDF-TESTE-002 | Conta de teste entra pelo login de e-mail e senha do produto | and, ios, web, id-fam | — | RNF-SEG-019, RNF-MANUT-016 | ADR-0066, ADR-0071 | 11 Login (com o toggle ligado, telas novas a desenhar) |
| RF-IDF-TESTE-003 | Contas de teste só em dev e só com o toggle ligado | id-fam, infra, and, ios, web | CMD-CreateTestAccount, QRY-GetFeatureFlags | RNF-SEG-019 | ADR-0066, ADR-0071, ADR-0013 | — (sem tela) |
| RF-IDF-TESTE-004 | Apagar contas de teste | id-fam, infra | CMD-DeleteTestAccount | RNF-SEG-019 | ADR-0066 | — (sem tela) |
| RF-IDF-SENHA-001 | Criar conta com e-mail e senha | and, ios, web, id-fam, infra | CMD-SignUpWithPassword (a publicar) | RNF-SEG-019, RNF-SEG-020 | ADR-0071, ADR-0015, ADR-0013 | 15 LoginComSenha, 16 CriarConta, 17 CodigoEmail |
| RF-IDF-SENHA-002 | Confirmar o e-mail com código | and, ios, web, id-fam, infra | — (Cognito) | RNF-SEG-020 | ADR-0071, ADR-0015, ADR-0013 | 17 CodigoEmail; 15 LoginComSenha |
| RF-IDF-SENHA-003 | Entrar com e-mail e senha | and, ios, web, id-fam | — (Cognito) | RNF-SEG-019, RNF-SEG-020 | ADR-0071, ADR-0015, ADR-0013 | 15 LoginComSenha; 11 AceitarConvite |
| RF-IDF-SENHA-004 | Esqueci minha senha | and, ios, web, id-fam, infra | CMD-ConfirmPasswordReset (a publicar) | RNF-SEG-020 | ADR-0071, ADR-0015, ADR-0013 | 18 EsqueciSenha, 17 CodigoEmail, 15 LoginComSenha |
| RF-IDF-SENHA-005 | Regras de senha | and, ios, web, id-fam, infra | CMD-SignUpWithPassword, CMD-ConfirmPasswordReset, CMD-ChangePassword | RNF-SEG-020 | ADR-0071, ADR-0015, ADR-0013 | 16 CriarConta, 17 CodigoEmail, 19 TrocarSenha |
| RF-IDF-SENHA-006 | Bloqueio por tentativas | and, ios, web, id-fam, infra | CMD-SignUpWithPassword (limite de códigos); resto no Cognito | RNF-SEG-020 | ADR-0071, ADR-0015, ADR-0013 | 15 LoginComSenha; 16, 17, 18 |
| RF-IDF-SENHA-007 | Trocar a senha no perfil | and, ios, web, id-fam, infra | CMD-ChangePassword | RNF-SEG-020 | ADR-0071, ADR-0015, ADR-0013 | 7 PerfilAdulto, 19 TrocarSenha |
| RF-IDF-SENHA-008 | Mesmo e-mail com Google e com senha | id-fam, infra | — (gatilhos do Cognito) | RNF-SEG-019 | ADR-0071, ADR-0015, ADR-0013 | — (sem tela) |
| RF-IDF-SENHA-009 | Toggle no servidor e na interface, em dev e prod | and, ios, web, id-fam, infra | QRY-GetFeatureFlags | RNF-SEG-019 | ADR-0071, ADR-0015, ADR-0013 | 1 Login (desligado); 15 LoginComSenha (ligado) |

#### Cadastro de membros (`cadastro-de-membros`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-IDF-MEMBRO-001 | Adicionar dependente | and, ios, web, id-fam | CMD-AddDependent, EVT-DependentAdded, EVT-MemberJoined | RNF-PRIV-003, RNF-PRIV-004 | ADR-0020 | 4 `dependente` → 8 `criado` |
| RF-IDF-MEMBRO-002 | Perfil do dependente | and, ios, web, id-fam | QRY-GetMemberProfile | RNF-PRIV-003 | ADR-0020 | 8 |
| RF-IDF-MEMBRO-003 | Autonomia total do responsável sobre os dados do dependente | id-fam, agente | CMD-UpdateMemberProfile (autorização `guardian`) | RNF-CQRS-SEG-001, RNF-PRIV-003, RNF-AGENTE-SEG-009 | ADR-0015, ADR-0017 | 8 (atalhos para as telas do protótipo 0) |
| RF-IDF-MEMBRO-004 | Conta Google opcional do dependente | and, ios, id-fam | CMD-CreateAccountLinkInvite, EVT-AccountLinkedToMember | RNF-PRIV-003 | ADR-0015, ADR-0023 | 8 `semConta`, `vinculoPendente`, `vinculada` |
| RF-IDF-MEMBRO-005 | Uso do app pelo dependente com conta vinculada | and, ios, web, id-fam, agente | autorização `dependent` em todos os contratos | RNF-PRIV-003, RNF-AGENTE-SEG-009 | ADR-0015, ADR-0017 | 13 InicioDependente `inicio`, `vazio`, `carregando`, `erro`, `familia`, `semPermissao` |
| RF-IDF-MEMBRO-006 | Desvincular conta Google do dependente | and, ios, web, id-fam | CMD-UnlinkAccountFromMember, EVT-AccountUnlinkedFromMember | RNF-PRIV-003 | ADR-0015 | 8 `confirmarDesvincular` |
| RF-IDF-MEMBRO-007 | Converter perfil de dependente em adulto | and, ios, web, id-fam | CMD-ConvertDependentToAdult, EVT-DependentConvertedToAdult | RNF-PRIV-003 | ADR-0018, ADR-0015 | 8 `vinculada`, `confirmarConverter`; aviso em `semConta` |
| RF-IDF-MEMBRO-008 | Perfil de membro adulto | and, ios, web, id-fam | QRY-GetMemberProfile | RNF-PRIV-004 | ADR-0020 | 7 |
| RF-IDF-MEMBRO-009 | Editar nome de exibição | and, ios, web, id-fam | CMD-UpdateMemberProfile, EVT-MemberProfileUpdated | RNF-CQRS-SEG-001 | ADR-0018 | 7 `editarNome`; 8 `editarNome`; 6 `corrigirNome` |
| RF-IDF-MEMBRO-010 | Ações conforme papel, em todos os canais | id-fam, agente, apps | autorização em todos os CMD/QRY | RNF-CQRS-SEG-001, RNF-AGENTE-SEG-001, RNF-AGENTE-SEG-004 | ADR-0017 | 3 `membro` (sem Adicionar, sem pendentes); 7 `membroVeOutro` (sem ações) |
| RF-IDF-MEMBRO-011 | Idioma do app escolhido pelo usuário | and, ios, web, id-fam, agente | CMD-UpdateMyPreferences, QRY-GetMyPreferences | RNF-I18N-001, RNF-I18N-003, RNF-I18N-005 | ADR-0070, ADR-0082 | Preferências (`idioma`, `iphone`, `dependente`) |
| RF-IDF-MEMBRO-012 | Unidades de medida do usuário | and, ios, web, id-fam, agente | CMD-UpdateMyPreferences, QRY-GetMyPreferences | RNF-I18N-008 | ADR-0070, ADR-0082 | Preferências (`unidades`, `unidadesGranular`) |

#### Convites (`convites`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-IDF-CONVITE-001 | Adicionar membro: nome e "É dependente" | and, ios, web | CMD-CreateInvite ou CMD-AddDependent | RNF-USAB-001 | ADR-0023 | 4 |
| RF-IDF-CONVITE-002 | Compartilhar convite pela folha nativa | and, ios, id-fam | CMD-CreateInvite, EVT-InviteCreated | RNF-SEG-014 | ADR-0023 | 5 `nativo` |
| RF-IDF-CONVITE-003 | Membro pendente após compartilhar | and, ios, web, id-fam | QRY-ListFamilyMembers (`pending`), QRY-ListPendingInvites | RNF-CQRS-CONS-002 | ADR-0020 | 3 `admin`, `aposCompartilhar` |
| RF-IDF-CONVITE-004 | Abertura do link (app instalado, sem app, fallback web) | and, ios, land, id-fam | QRY-GetInvitePreview | RNF-ANDROID-COMPAT-002, RNF-IOS-COMPAT-002, RNF-LANDING-COMPAT-001, RNF-SEG-014 | ADR-0003, ADR-0023 | 10; 11 |
| RF-IDF-CONVITE-005 | Validade e uso único | id-fam | CMD-ExpireInvite, EVT-InviteExpired | RNF-SEG-014 | ADR-0023 | 5 ("vale por 7 dias"); 3 e 6 `expirado`; 11 `indisponivel` |
| RF-IDF-CONVITE-006 | Compartilhar de novo convite pendente | and, ios, web | QRY-GetInviteShareLink (`share_invite_again` + share no dispositivo) | RNF-SEG-014 | ADR-0023 | 6 `valido` |
| RF-IDF-CONVITE-007 | Cancelar convite pendente | and, ios, web, id-fam | CMD-RevokeInvite, EVT-InviteRevoked | RNF-SEG-014 | ADR-0023 | 6 `cancelar` |
| RF-IDF-CONVITE-008 | Gerar novo convite após expirar | and, ios, web, id-fam | CMD-RenewInvite, EVT-InviteCreated | RNF-SEG-014 | ADR-0023 | 6 `expirado` |
| RF-IDF-CONVITE-009 | Tela de aceite: convite válido | and, ios, web, land | QRY-GetInvitePreview | RNF-SEG-014, RNF-PRIV-004 | ADR-0023 | 11 `valido`, `validoConectado` |
| RF-IDF-CONVITE-010 | Aceitar convite | and, ios, web, id-fam | CMD-AcceptInvite, EVT-InviteAccepted, EVT-MemberJoined | RNF-CQRS-DISP-001, RNF-SEG-014 | ADR-0015, ADR-0019 | 11 `valido` → Início |
| RF-IDF-CONVITE-011 | Convite indisponível | and, ios, web, land | QRY-GetInvitePreview | RNF-SEG-014 | ADR-0023 | 11 `indisponivel`; 10 `indisponivel` |
| RF-IDF-CONVITE-012 | Convidado já é membro desta família | id-fam, apps | CMD-AcceptInvite (idempotente) | RNF-CQRS-DISP-001 | ADR-0018 | 11 `jaMembro` |
| RF-IDF-CONVITE-013 | Convidado já é membro de outra família | and, ios, web, id-fam | CMD-LeaveFamily, CMD-AcceptInvite | RNF-PRIV-006 | ADR-0015 | 11 `outraFamilia`, `trocarConfirmar`, `trocarUnicoAdulto`, `saidaBloqueada` |
| RF-IDF-CONVITE-014 | Convite de vínculo de conta Google a perfil de dependente | and, ios, id-fam | CMD-CreateAccountLinkInvite, CMD-AcceptInvite, EVT-AccountLinkedToMember | RNF-PRIV-003, RNF-SEG-014 | ADR-0023 | 8 `semConta` → 5; 8 `vinculoPendente`; 11 `vinculo`, `vinculoContaEmFamilia` |
| RF-IDF-CONVITE-015 | Compartilhar convite no web-app | web | CMD-CreateInvite | RNF-WEB-USAB-001 | ADR-0032, ADR-0023 | 5 `web`, `webCopiado` |

### 1.2 Assistente (`RF-IA-*`)

Contratos próprios do assistente: [`catalogo-assistente.md`](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) (proposto em 2026-12-13) e schemas em [`codigo/contratos/agent`](../../codigo/contratos/agent/README.md). As ferramentas são os contratos dos outros serviços (catálogo de ferramentas, gerado). Telas em rascunho (R1): `Assistente`, `HistoricoConversas`, `AcoesDoAssistente`. Requisitos só de `agente` não têm tela própria. O que depende do modelo é observado em uso, por telemetria ([`avaliacao-do-assistente`](../avaliacao-do-assistente/README.md)), e não entra na coluna Teste.

#### Catálogo de ferramentas (`catalogo-de-ferramentas`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-IA-FERRAMENTAS-001 | Cobertura total das funcionalidades | agente | todos os contratos expostos (`x-assistant`) | RNF-AGENTE-QUAL-001 | ADR-0017, ADR-0018 | — |
| RF-IA-FERRAMENTAS-002 | Ficha obrigatória de cada ferramenta | agente | — | RNF-MANUT-008 | ADR-0017, ADR-0018 | — |
| RF-IA-FERRAMENTAS-003 | Ferramentas espelham commands e queries | agente | todos os contratos expostos (`x-assistant`) | RNF-AGENTE-SEG-005, RNF-MANUT-006 | ADR-0018, ADR-0052, ADR-0054 | — |
| RF-IA-FERRAMENTAS-004 | Ferramentas visíveis conforme o papel do usuário | agente | QRY-GetMyContext | RNF-AGENTE-SEG-004, RNF-AGENTE-QUAL-007 | ADR-0017, ADR-0052, ADR-0085 | — |
| RF-IA-FERRAMENTAS-005 | Membro-alvo nas ferramentas | agente, id-fam | QRY-ListFamilyMembers | RNF-AGENTE-SEG-009, RNF-AGENTE-QUAL-007 | ADR-0017, ADR-0085 | — |
| RF-IA-FERRAMENTAS-006 | Catálogo atualizado junto com a capacidade | doc/CI | — | RNF-MANUT-008 | ADR-0030 | — |

#### Confirmações e limites (`confirmacoes-e-limites`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-IA-LIMITES-001 | Agir com as capacidades do usuário autenticado | and, ios, web, agente | QRY-GetAssistantStart | RNF-AGENTE-SEG-001, RNF-AGENTE-SEG-003, RNF-AGENTE-QUAL-007, RNF-AGENTE-QUAL-008 | ADR-0017, ADR-0015, ADR-0085 | R1 Assistente |
| RF-IA-LIMITES-002 | Paridade com a interface | agente | — | RNF-AGENTE-SEG-001, RNF-AGENTE-QUAL-007 | ADR-0017, ADR-0085 | — |
| RF-IA-LIMITES-003 | Autorização final pelo serviço de destino | agente, id-fam | — | RNF-CQRS-SEG-001, RNF-AGENTE-SEG-004, RNF-AGENTE-QUAL-007 | ADR-0017, ADR-0085 | — |
| RF-IA-LIMITES-004 | Níveis de confirmação | and, ios, web, agente | CMD-ResolvePendingAction, QRY-GetConversation | RNF-AGENTE-SEG-002, RNF-AGENTE-SEG-007, RNF-AGENTE-SEG-014, RNF-AGENTE-QUAL-007, RNF-AGENTE-QUAL-008 | ADR-0017, ADR-0056, ADR-0085 | R1 Assistente |
| RF-IA-LIMITES-005 | Como a confirmação acontece | and, ios, web, agente | CMD-ResolvePendingAction, QRY-GetConversation | RNF-AGENTE-SEG-007, RNF-AGENTE-SEG-014, RNF-AGENTE-QUAL-007, RNF-AGENTE-QUAL-008 | ADR-0017, ADR-0056, ADR-0085 | R1 Assistente |
| RF-IA-LIMITES-006 | Ações em nome de dependente só pelo responsável | agente, id-fam | — | RNF-AGENTE-SEG-009, RNF-PRIV-003, RNF-AGENTE-QUAL-007 | ADR-0017, ADR-0085 | — |
| RF-IA-LIMITES-007 | Dados de outro adulto | agente | — | RNF-AGENTE-SEG-008, RNF-PRIV-004 | ADR-0017 | — |
| RF-IA-LIMITES-008 | Auditoria das ações do assistente | agente | QRY-ListMyAssistantActions | RNF-AGENTE-SEG-011, RNF-AGENTE-OBS-001, RNF-OBS-007, RNF-AGENTE-QUAL-007 | ADR-0010, ADR-0014, ADR-0085 | — |
| RF-IA-LIMITES-009 | Conteúdo não é instrução | agente | — | RNF-AGENTE-SEG-006, RNF-AGENTE-SEG-014, RNF-AGENTE-QUAL-007 | ADR-0017, ADR-0056, ADR-0085 | — |
| RF-IA-LIMITES-010 | Permissões atuais a cada pedido | and, ios, web, agente | QRY-GetConversation | RNF-AGENTE-SEG-003, RNF-AGENTE-SEG-004, RNF-AGENTE-QUAL-007 | ADR-0015, ADR-0017, ADR-0085 | R1 Assistente |
| RF-IA-LIMITES-011 | Pedidos em lote | and, ios, web, agente | CMD-ResolvePendingAction, QRY-GetConversation | RNF-AGENTE-SEG-010, RNF-AGENTE-CUSTOS-001, RNF-AGENTE-QUAL-007 | ADR-0017, ADR-0052, ADR-0085 | R1 Assistente |
| RF-IA-LIMITES-012 | Não revelar o que o usuário não pode ver | agente | — | RNF-AGENTE-SEG-004, RNF-AGENTE-SEG-008, RNF-AGENTE-QUAL-007 | ADR-0017, ADR-0085 | — |
| RF-IA-LIMITES-013 | Tela "Ações do assistente" | and, ios, web, agente | QRY-ListMyAssistantActions | RNF-AGENTE-OBS-001, RNF-AGENTE-PRIV-002 | ADR-0014, ADR-0056 | R1 AcoesDoAssistente |
| RF-IA-LIMITES-014 | Limites em temas de saúde | and, ios, web, agente | QRY-GetConversation | RNF-AGENTE-SEG-015, RNF-AGENTE-QUAL-001, RNF-AGENTE-QUAL-008 | ADR-0053, ADR-0056, ADR-0085 | R1 Assistente |
| RF-IA-LIMITES-015 | Limite de tentativas por pedido | and, ios, web, agente | CMD-SendMessage, QRY-GetConversation | RNF-AGENTE-CUSTOS-003, RNF-AGENTE-QUAL-004, RNF-AGENTE-QUAL-007 | ADR-0063, ADR-0052, ADR-0085 | R1 Assistente |

#### Conversação (`conversacao`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-IA-CONVERSA-001 | Acesso ao assistente | and, ios, web, agente | QRY-GetAssistantStart | RNF-AGENTE-SEG-003, RNF-USAB-012 | ADR-0007, ADR-0003 | R1 Assistente |
| RF-IA-CONVERSA-002 | Pedido em linguagem natural | agente | CMD-SendMessage | RNF-AGENTE-DESEMP-001, RNF-AGENTE-QUAL-001 | ADR-0007, ADR-0052, ADR-0053 | — |
| RF-IA-CONVERSA-003 | O assistente sabe quem é o usuário | agente | QRY-GetMyContext | RNF-AGENTE-SEG-003 | ADR-0017 | — |
| RF-IA-CONVERSA-004 | Referência a membros por nome e desambiguação | and, ios, web, agente | QRY-GetConversation, CMD-SendMessage | RNF-AGENTE-QUAL-001 | ADR-0017, ADR-0056 | R1 Assistente |
| RF-IA-CONVERSA-005 | Resultado da ação com cartão e atalho | and, ios, web, agente | QRY-GetConversation, CMD-UndoAssistantAction | RNF-USAB-012, RNF-AGENTE-SEG-014, RNF-AGENTE-QUAL-007, RNF-AGENTE-QUAL-008 | ADR-0056, ADR-0085 | R1 Assistente |
| RF-IA-CONVERSA-006 | Sugestões iniciais conforme permissões | and, ios, web, agente | QRY-GetAssistantStart | RNF-AGENTE-SEG-004 | ADR-0017 | R1 Assistente |
| RF-IA-CONVERSA-007 | Pedido fora do que o app faz ou não permitido | agente | — | RNF-AGENTE-SEG-004, RNF-AGENTE-SEG-006, RNF-AGENTE-QUAL-007, RNF-AGENTE-QUAL-008 | ADR-0017, ADR-0053, ADR-0085 | — |
| RF-IA-CONVERSA-008 | Falha ao executar | and, ios, web, agente | QRY-GetConversation, CMD-SendMessage | RNF-AGENTE-DISP-001, RNF-DISP-005, RNF-AGENTE-QUAL-007 | ADR-0007, ADR-0056, ADR-0085 | R1 Assistente |
| RF-IA-CONVERSA-009 | Histórico de conversas | and, ios, web, agente | QRY-ListConversations, QRY-GetConversation, CMD-DeleteConversation, CMD-DeleteAllConversations | RNF-AGENTE-PRIV-001, RNF-PRIV-007 | ADR-0014 | R1 HistoricoConversas, Assistente |
| RF-IA-CONVERSA-010 | Ações que dependem do dispositivo | and, ios, web, agente | QRY-GetConversation | RNF-AGENTE-SEG-007 | ADR-0022, ADR-0056 | R1 Assistente |
| RF-IA-CONVERSA-011 | Resposta em tempo real, com opção de parar | and, ios, web, agente | CMD-SendMessage, CMD-StopResponse, QRY-GetConversation | RNF-AGENTE-DESEMP-001 | ADR-0007, ADR-0056 | R1 Assistente |
| RF-IA-CONVERSA-012 | Limite de uso atingido e assistente indisponível | and, ios, web, agente | QRY-GetAssistantStart, CMD-SendMessage | RNF-AGENTE-CUSTOS-001, RNF-AGENTE-CUSTOS-002, RNF-AGENTE-DISP-001, RNF-AGENTE-QUAL-007 | ADR-0024, ADR-0085 | R1 Assistente |
| RF-IA-CONVERSA-013 | Sem conexão | and, ios, web, agente | CMD-SendMessage | RNF-DISP-005 | ADR-0042 | R1 Assistente |
| RF-IA-CONVERSA-014 | Foto na conversa | and, ios, web, agente, ali | CMD-CreateAttachmentUpload, CMD-SendMessage, QRY-GetConversation | RNF-AGENTE-PRIV-003, RNF-AGENTE-SEG-015 | ADR-0055, ADR-0056 | R1 Assistente |
| RF-IA-CONVERSA-015 | Ditado por voz | and, ios, web, agente | CMD-SendMessage | RNF-AGENTE-PRIV-004, RNF-AGENTE-USAB-001 | ADR-0064 | R1 Assistente |
| RF-IA-CONVERSA-016 | Cartões de visualização | and, ios, web, agente, ali, sau | QRY-GetConversation | RNF-USAB-012, RNF-AGENTE-QUAL-001, RNF-AGENTE-QUAL-008 | ADR-0056, ADR-0085 | R1 Assistente |
| RF-IA-CONVERSA-017 | Avaliar a resposta | and, ios, web, agente | CMD-RateAssistantMessage, QRY-GetConversation | RNF-AGENTE-QUAL-002, RNF-AGENTE-PRIV-004 | ADR-0053 | R1 Assistente |
| RF-IA-CONVERSA-018 | Assistente pausado pela equipe | and, ios, web, agente | QRY-GetAssistantStart, CMD-SendMessage | RNF-AGENTE-SEG-017, RNF-AGENTE-QUAL-007 | ADR-0072, ADR-0085 | R1 Assistente |

#### Acesso por MCP (`acesso-por-mcp`)

Contratos do membro (aceite, clientes conectados) a definir depois da aprovação do ADR-0084; as ferramentas são os contratos do assistente. Telas a desenhar.

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-IA-MCP-001 | Só o membro liberado usa o MCP | and, ios, web, mcp-mem, id-fam | QRY-GetMyMcpAccess | RNF-MCPMEM-SEG-001, RNF-MCPMEM-QUAL-001 | ADR-0084, ADR-0085 | R1 ConexaoMcp |
| RF-IA-MCP-002 | Conectar um cliente de IA com a conta do app | and, ios, web, mcp-mem, id-fam | QRY-GetMyMcpAccess | RNF-MCPMEM-SEG-002, RNF-MCPMEM-SEG-003, RNF-MCPMEM-PRIV-002, RNF-MCPMEM-COMPAT-001, RNF-MCPMEM-QUAL-001 | ADR-0084, ADR-0085 | R1 ConexaoMcp, HistoricoConversas |
| RF-IA-MCP-003 | Aviso e aceite antes de conectar | and, ios, web, mcp-mem, id-fam | QRY-GetMyMcpAccess, CMD-AcceptMcpNotice, CMD-WithdrawMcpNotice | RNF-PRIV-002, RNF-MCPMEM-PRIV-001, RNF-MCPMEM-QUAL-001 | ADR-0084, ADR-0085 | R1 ConexaoMcp |
| RF-IA-MCP-004 | As mesmas ferramentas do assistente, com as permissões da pessoa | mcp-mem, id-fam | — | RNF-MCPMEM-MANUT-001, RNF-MCPMEM-SEG-003, RNF-MCPMEM-QUAL-001 | ADR-0084, ADR-0085 | — |
| RF-IA-MCP-005 | Prévia e confirmação, e ações que ficam só no app | mcp-mem | — | RNF-MCPMEM-SEG-004, RNF-MCPMEM-QUAL-001 | ADR-0084, ADR-0085 | — |
| RF-IA-MCP-006 | O que foi feito por MCP aparece em "Ações do assistente" | and, ios, web, agente, mcp-mem | QRY-ListMyAssistantActions | RNF-MCPMEM-OBS-001, RNF-MCPMEM-QUAL-001 | ADR-0084, ADR-0085 | — |
| RF-IA-MCP-007 | Ver e desconectar os clientes conectados | and, ios, web, mcp-mem, id-fam | QRY-GetMyMcpAccess, CMD-DisconnectMcpClient | RNF-MCPMEM-SEG-001, RNF-MCPMEM-QUAL-001 | ADR-0084, ADR-0085 | R1 ConexaoMcp |
| RF-IA-MCP-008 | Erros, limites e conteúdo para o cliente | mcp-mem | — | RNF-MCPMEM-SEG-005, RNF-MCPMEM-CUSTO-001, RNF-MCPMEM-QUAL-001 | ADR-0084, ADR-0085 | — |
| RF-IA-MCP-009 | Entrada de teste do MCP, só em dev | mcp-mem, id-fam, infra | — | RNF-MCPMEM-QUAL-001, RNF-SEG-019 | ADR-0085, ADR-0066 | — |
| RF-IA-MCP-010 | Permitir cada cliente de IA na primeira conexão | and, ios, web, mcp-mem, id-fam | QRY-GetMyMcpAccess, CMD-AllowMcpClient, CMD-RefuseMcpClient | RNF-MCPMEM-SEG-002, RNF-MCPMEM-QUAL-001 | ADR-0093, ADR-0084 | R1 ConexaoMcp |

#### Acompanhamento de treino (`acompanhamento-de-treino`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-IA-TREINO-001 | Entrar e sair do modo treino | and, ios, web, agente, sau | QRY-GetAssistantStart, CMD-SendMessage, QRY-GetConversation | RNF-AGENTE-USAB-001, RNF-AGENTE-DESEMP-002, RNF-AGENTE-QUAL-008 | ADR-0065, ADR-0056, ADR-0085 | R1 Assistente |
| RF-IA-TREINO-002 | Painel do treino em andamento | and, ios, web, agente, sau | QRY-GetAssistantStart | RNF-AGENTE-USAB-001, RNF-AGENTE-DESEMP-002 | ADR-0065, ADR-0056 | R1 Assistente |
| RF-IA-TREINO-003 | Registrar a série por toque, por fala ou por texto | and, ios, web, agente, sau | CMD-SendMessage, CMD-ReportSessionAction, QRY-GetConversation | RNF-AGENTE-USAB-001, RNF-AGENTE-DESEMP-002, RNF-AGENTE-QUAL-008 | ADR-0065, ADR-0056, ADR-0085 | R1 Assistente |
| RF-IA-TREINO-004 | Descanso entre séries | and, ios, web, agente, sau | — | RNF-AGENTE-USAB-001, RNF-AGENTE-DESEMP-002 | ADR-0065, ADR-0056 | R1 Assistente |
| RF-IA-TREINO-005 | Tirar dúvida do exercício | and, ios, web, agente, sau | CMD-SendMessage, QRY-GetConversation | RNF-AGENTE-USAB-001, RNF-AGENTE-DESEMP-002 | ADR-0065, ADR-0056 | R1 Assistente |
| RF-IA-TREINO-006 | Andamento do treino e troca de exercício | and, ios, web, agente, sau | CMD-SendMessage, QRY-GetConversation | RNF-AGENTE-USAB-001, RNF-AGENTE-DESEMP-002 | ADR-0065, ADR-0056 | R1 Assistente |
| RF-IA-TREINO-007 | Concluir ou descartar o treino | and, ios, web, agente, sau | CMD-SendMessage, CMD-ResolvePendingAction, QRY-GetConversation | RNF-AGENTE-USAB-001, RNF-AGENTE-DESEMP-002, RNF-AGENTE-QUAL-008 | ADR-0065, ADR-0056, ADR-0085 | R1 Assistente |
| RF-IA-TREINO-008 | Modo treino sem conexão e retomada | and, ios, web, agente, sau | QRY-GetAssistantStart | RNF-AGENTE-USAB-001, RNF-AGENTE-DESEMP-002 | ADR-0065, ADR-0056 | R1 Assistente |

#### Planos de treino (`planos-de-treino`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-IA-PLANOS-001 | Sugerir e montar um plano de treino | and, ios, web, agente, sau | QRY-GetConversation, CMD-ResolvePendingAction, CMD-CreateWorkout, CMD-SetWorkoutPlan | RNF-AGENTE-SEG-014, RNF-AGENTE-QUAL-001, RNF-AGENTE-QUAL-007, RNF-AGENTE-QUAL-008 | ADR-0054, ADR-0056, ADR-0053, ADR-0085 | R1 Assistente |

#### Registro alimentar (`registro-alimentar`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-IA-REGISTRO-001 | Registrar uma refeição a partir de uma descrição livre | and, ios, web, agente, ali | QRY-GetConversation, CMD-ResolvePendingAction, CMD-LogFood, CMD-LogPlannedMeal | RNF-AGENTE-SEG-014, RNF-AGENTE-QUAL-001, RNF-PRIV-004, RNF-AGENTE-QUAL-007, RNF-AGENTE-QUAL-008 | ADR-0054, ADR-0056, ADR-0053, ADR-0085 | R1 Assistente |

#### Cardápio por pedido (`cardapio-por-pedido`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-IA-CARDAPIO-001 | Gerar o cardápio da semana com pedidos | and, ios, web, agente, ali | QRY-GetConversation, CMD-GenerateWeeklyMenu | RNF-AGENTE-QUAL-001, RNF-AGENTE-QUAL-007 | ADR-0050, ADR-0056, ADR-0085 | R1 Assistente |

#### Receita por foto ou texto (`receita-por-foto-ou-texto`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-IA-RECEITA-001 | Criar uma receita a partir de foto ou de texto | and, ios, web, agente, ali | QRY-GetConversation, CMD-ResolvePendingAction, CMD-CreateAttachmentUpload, CMD-CreateRecipe | RNF-AGENTE-PRIV-003, RNF-AGENTE-SEG-014, RNF-AGENTE-QUAL-001 | ADR-0055, ADR-0054, ADR-0056 | R1 Assistente |

### 1.3 Alimentação (`RF-ALI-*`)

Contratos: [`catalogo-alimentacao.md`](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) (proposto em 2026-12-12) e schemas em [`codigo/contratos/nutrition`](../../codigo/contratos/nutrition/README.md). Telas: [`05-design/telas/alimentacao.md`](../../05-design/telas/alimentacao.md) (rascunho). Os RFs do módulo estão em rascunho.

#### Catálogo de alimentos (`catalogo-de-alimentos`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-ALI-ALIMENTO-001 | Buscar alimento por nome | and, ios, web, ali | QRY-SearchFoods | RNF-CQRS-DESEMP-001 | ADR-0020, ADR-0046, ADR-0047 | R1 Alimentos, R1 AdicionarAlimento |
| RF-ALI-ALIMENTO-002 | Buscar alimento por código de barras | and, ios, web, ali | QRY-LookupFoodByBarcode | RNF-DESEMP-009, RNF-DISP-005 | ADR-0020, ADR-0046, ADR-0047, ADR-0048 | R1 AdicionarAlimento |
| RF-ALI-ALIMENTO-003 | Ver detalhes do alimento | and, ios, web, ali | QRY-GetFood | RNF-CQRS-DESEMP-001 | ADR-0020, ADR-0046, ADR-0047 | R1 Alimentos, R1 AdicionarAlimento |
| RF-ALI-ALIMENTO-004 | Adicionar alimento do catálogo base ao catálogo da família | and, ios, web, ali | CMD-AddFoodToFamilyCatalog, EVT-FoodCreated | RNF-CQRS-SEG-001 | ADR-0018, ADR-0046, ADR-0047 | R1 Alimentos |
| RF-ALI-ALIMENTO-005 | Cadastrar alimento próprio | and, ios, web, ali | CMD-CreateFood, EVT-FoodCreated | RNF-CQRS-SEG-001, RNF-CQRS-DISP-001 | ADR-0018, ADR-0046, ADR-0047 | R1 Alimentos |
| RF-ALI-ALIMENTO-006 | Editar alimento próprio | and, ios, web, ali | CMD-UpdateFood, EVT-FoodUpdated | RNF-CQRS-SEG-001, RNF-CQRS-CONS-001 | ADR-0018, ADR-0019, ADR-0046, ADR-0047 | R1 Alimentos |
| RF-ALI-ALIMENTO-007 | Excluir alimento próprio | and, ios, web, ali | CMD-DeleteFood, EVT-FoodDeleted | RNF-CQRS-SEG-001, RNF-AGENTE-SEG-007 | ADR-0017, ADR-0046, ADR-0047 | R1 Alimentos |
| RF-ALI-ALIMENTO-008 | Código de barras não encontrado | and, ios, web, ali | CMD-CreateFood, QRY-LookupFoodByBarcode | RNF-USAB-011 | ADR-0020, ADR-0046, ADR-0047, ADR-0048 | R1 AdicionarAlimento, R1 Alimentos |
| RF-ALI-ALIMENTO-009 | Catálogo base somente leitura para a família | ali | CMD-AddFoodToFamilyCatalog, CMD-DeleteFood, CMD-UpdateFood | RNF-CQRS-SEG-001 | ADR-0018, ADR-0046, ADR-0047 | — |
| RF-ALI-ALIMENTO-010 | Medidas do alimento ("Quanto?") | and, ios, web, ali | CMD-AddFoodMeasure, QRY-GetFood, EVT-FoodUpdated | RNF-CQRS-DESEMP-001 | ADR-0018, ADR-0046, ADR-0047 | R1 Alimentos, R1 AdicionarAlimento |
| RF-ALI-ALIMENTO-011 | Alimento líquido em mililitros | and, ios, web, ali | CMD-CreateFood, QRY-GetFood | RNF-CQRS-DESEMP-001 | ADR-0018, ADR-0046, ADR-0047 | R1 Alimentos, R1 AdicionarAlimento |
| RF-ALI-ALIMENTO-012 | Categoria do alimento | and, ios, web, ali | CMD-CreateFood, CMD-UpdateFood, QRY-SearchFoods | RNF-CQRS-DESEMP-001 | ADR-0018, ADR-0046, ADR-0047 | R1 Alimentos |
| RF-ALI-ALIMENTO-013 | Informação nutricional completa | and, ios, web, ali | CMD-CreateFood, CMD-UpdateFood, QRY-GetFood | RNF-CQRS-DESEMP-001 | ADR-0018, ADR-0046, ADR-0047 | R1 Alimentos |
| RF-ALI-ALIMENTO-014 | Distribuição das calorias por macro | and, ios, web, ali | QRY-GetFood | RNF-CQRS-DESEMP-001 | ADR-0018, ADR-0046, ADR-0047 | R1 Alimentos, R1 AdicionarAlimento |
| RF-ALI-ALIMENTO-015 | Selo de alimento verificado | and, ios, web, ali | QRY-GetFood, QRY-SearchFoods | RNF-CQRS-DESEMP-001 | ADR-0018, ADR-0046, ADR-0047 | R1 Alimentos, R1 AdicionarAlimento |
| RF-ALI-ALIMENTO-016 | Cadastrar alimento com os valores de uma porção do rótulo | and, ios, web, ali | CMD-CreateFood | RNF-CQRS-DESEMP-001 | ADR-0018, ADR-0046, ADR-0047 | R1 Alimentos |
| RF-ALI-ALIMENTO-017 | Gerar o catálogo inicial de alimentos (carga única) | ali | — | RNF-CQRS-DESEMP-001 | ADR-0046, ADR-0047 | — |
| RF-ALI-ALIMENTO-018 | Cadastrar alimento composto | and, ios, web, ali | CMD-CreateCompositeFood, CMD-UpdateCompositeFood, QRY-GetFood | RNF-CQRS-DESEMP-001 | ADR-0018, ADR-0046, ADR-0047 | R1 Alimentos |
| RF-ALI-ALIMENTO-019 | Refeições em que o alimento entra no cardápio | and, ios, web, ali | CMD-SetFoodMenuMeals, QRY-GetFood, CMD-GenerateWeeklyMenu, QRY-GetWeeklyMenu, QRY-GetFoodDiary, EVT-FoodMenuMealsSet | RNF-CQRS-DESEMP-001 | ADR-0018, ADR-0046, ADR-0047, ADR-0078 | R1 Alimentos |
| RF-ALI-ALIMENTO-020 | Usar um produto de marca do Open Food Facts | and, ios, web, ali | QRY-LookupFoodByBarcode, QRY-GetFood, QRY-SearchFoods, CMD-AddFoodToFamilyCatalog | RNF-CQRS-DESEMP-001, RNF-DESEMP-009 | ADR-0046, ADR-0047, ADR-0074, ADR-0075 | R1 Alimentos |
| RF-ALI-ALIMENTO-021 | Dividir o alimento composto em porções | and, ios, web, ali | CMD-CreateCompositeFood, CMD-UpdateCompositeFood, QRY-GetFood | RNF-CQRS-DESEMP-001 | ADR-0018, ADR-0046, ADR-0047 | R1 Alimentos |
| RF-ALI-ALIMENTO-022 | Escolher o ingrediente do alimento composto pelo código de barras | and, ios, web | QRY-LookupFoodByBarcode, QRY-GetFood | RNF-CQRS-DESEMP-001 | ADR-0046, ADR-0047, ADR-0048 | R1 Alimentos |

#### Catálogo de receitas (`catalogo-de-receitas`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-ALI-RECEITA-001 | Listar e buscar receitas da família | and, ios, web, ali | QRY-SearchRecipes | RNF-CQRS-DESEMP-001 | ADR-0020, ADR-0047 | R1 Receitas |
| RF-ALI-RECEITA-002 | Ver receita | and, ios, web, ali | QRY-GetRecipe | RNF-CQRS-DESEMP-001 | ADR-0020, ADR-0047 | R1 Receitas |
| RF-ALI-RECEITA-003 | Criar receita | and, ios, web, ali | CMD-CreateRecipe, EVT-RecipeCreated | RNF-CQRS-SEG-001, RNF-CQRS-DISP-001 | ADR-0018, ADR-0019, ADR-0047 | R1 Receitas |
| RF-ALI-RECEITA-004 | Editar receita | and, ios, web, ali | CMD-UpdateRecipe, EVT-RecipeUpdated | RNF-CQRS-SEG-001, RNF-CQRS-CONS-001 | ADR-0018, ADR-0047 | R1 Receitas |
| RF-ALI-RECEITA-005 | Excluir receita | and, ios, web, ali | CMD-DeleteRecipe, EVT-RecipeDeleted | RNF-CQRS-SEG-001, RNF-AGENTE-SEG-007 | ADR-0017, ADR-0047 | R1 Receitas |
| RF-ALI-RECEITA-006 | Macros calculados da receita | ali | QRY-GetRecipe | RNF-CQRS-CONS-001 | ADR-0020, ADR-0047 | — |
| RF-ALI-RECEITA-008 | Ingrediente numa medida do alimento | and, ios, web, ali | CMD-CreateRecipe, CMD-UpdateRecipe | RNF-CQRS-CONS-001 | ADR-0018, ADR-0047 | R1 Receitas |
| RF-ALI-RECEITA-009 | Valores por ingrediente e nutrientes por porção | and, ios, web, ali | QRY-GetRecipe | RNF-CQRS-CONS-001 | ADR-0018, ADR-0047 | R1 Receitas |
| RF-ALI-RECEITA-010 | Ver as receitas do app e adicionar à família | and, ios, web, ali | QRY-SearchBaseRecipes, QRY-GetBaseRecipe, CMD-AddRecipeToFamily, EVT-RecipeCreated | RNF-CQRS-DESEMP-001 | ADR-0018, ADR-0047 | R1 Receitas |
| RF-ALI-RECEITA-011 | Gerar o catálogo base de receitas e aplicá-lo no deploy | ali | — | RNF-CQRS-DESEMP-001 | ADR-0047, ADR-0074 | — |
| RF-ALI-RECEITA-012 | Marcar um ingrediente como flexível | and, ios, web, ali | CMD-CreateRecipe, CMD-UpdateRecipe, QRY-GetRecipe | RNF-CQRS-CONS-001 | ADR-0018, ADR-0047 | R1 Receitas |
| RF-ALI-RECEITA-013 | Escolher o ingrediente pelo código de barras | and, ios, web | QRY-LookupFoodByBarcode, QRY-GetFood | RNF-CQRS-DESEMP-001 | ADR-0046, ADR-0047, ADR-0048 | R1 Receitas |

#### Macros por membro (`macros-por-membro`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-ALI-MACRO-001 | Definir a própria meta de macros | and, ios, web, ali | CMD-SetMemberMacroTargets, EVT-MacroTargetsSet | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 MetaNutricional |
| RF-ALI-MACRO-002 | Definir a meta de macros de um dependente | and, ios, web, ali | CMD-SetMemberMacroTargets | RNF-PRIV-003, RNF-AGENTE-SEG-009 | ADR-0015, ADR-0017, ADR-0047 | R1 MetaNutricional |
| RF-ALI-MACRO-003 | Ver meta de macros | and, ios, web, ali | QRY-GetMemberMacroTargets | RNF-AGENTE-SEG-008, RNF-PRIV-004 | ADR-0017, ADR-0047 | R1 MetaNutricional |
| RF-ALI-MACRO-004 | Alterar meta de macros | and, ios, web, ali | CMD-SetMemberMacroTargets, EVT-MacroTargetsSet | RNF-CQRS-SEG-001 | ADR-0018, ADR-0047 | R1 MetaNutricional |
| RF-ALI-MACRO-005 | Remover meta de macros | and, ios, web, ali | CMD-DeleteMemberMacroTargets, EVT-MacroTargetsDeleted | RNF-AGENTE-SEG-007, RNF-PRIV-006 | ADR-0017, ADR-0047 | R1 MetaNutricional |
| RF-ALI-MACRO-006 | Adulto vê e edita a meta de outro adulto (sem delegação) | ali | CMD-SetMemberMacroTargets | RNF-AGENTE-SEG-008, RNF-PRIV-004 | ADR-0017, ADR-0047 | R1 MetaNutricional |
| RF-ALI-MACRO-007 | Visibilidade da meta entre membros | ali | QRY-GetMemberMacroTargets, QRY-GetWeeklyMenu | RNF-AGENTE-SEG-008, RNF-PRIV-004 | ADR-0017, ADR-0047 | R1 MetaNutricional |
| RF-ALI-MACRO-008 | Histórico de alterações da meta (decidido em 2026-12-12, ALI-P-16) | and, ios, web, ali | QRY-GetMemberMacroTargets | RNF-PRIV-007 | ADR-0020, ADR-0047 | R1 MetaNutricional |
| RF-ALI-MACRO-009 | Definir a meta por calorias e distribuição em % | and, ios, web, ali | CMD-SetMemberMacroTargets, EVT-MacroTargetsSet | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 MetaNutricional |
| RF-ALI-MACRO-010 | Calcular uma meta sugerida a partir do objetivo de peso | and, ios, web, ali | QRY-CalculateSuggestedMacroTargets | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 MetaNutricional |
| RF-ALI-MACRO-011 | Restaurar a distribuição padrão | and, ios, web, ali | CMD-SetMemberMacroTargets | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 MetaNutricional |
| RF-ALI-MACRO-012 | Avisar quando a meta sugerida ficou antiga | and, ios, web, ali | QRY-CalculateSuggestedMacroTargets, QRY-GetMemberMacroTargets | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 MetaNutricional |
| RF-ALI-MACRO-013 | Alimentos do dia a dia, descontados da meta no cardápio | and, ios, web, ali | CMD-SetDailyFood, QRY-GetMemberMacroTargets, CMD-GenerateWeeklyMenu, CMD-UpdateMenuMeal, CMD-ApproveWeeklyMenu, EVT-DailyFoodSet | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 MetaNutricional |

#### Cardápio semanal (`cardapio-semanal`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-ALI-CARDAPIO-001 | Ver o cardápio da semana | and, ios, web, ali | QRY-GetWeeklyMenu | RNF-CQRS-DESEMP-001, RNF-DISP-007 | ADR-0020, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-002 | Gerar o cardápio da semana | and, ios, web, ali | CMD-GenerateWeeklyMenu, EVT-WeeklyMenuGenerated | RNF-DESEMP-008, RNF-CQRS-CONS-002 | ADR-0006, ADR-0019, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-003 | Ver a cobertura das metas por membro e por dia | and, ios, web, ali | QRY-GetWeeklyMenu | RNF-AGENTE-SEG-008, RNF-PRIV-004 | ADR-0020, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-004 | Ajustar uma refeição | and, ios, web, ali | CMD-UpdateMenuMeal, EVT-WeeklyMenuUpdated | RNF-CQRS-DESEMP-002, RNF-CQRS-CONS-002 | ADR-0018, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-005 | Aprovar o cardápio | and, ios, web, ali | CMD-ApproveWeeklyMenu, EVT-WeeklyMenuApproved | RNF-CQRS-DISP-001 | ADR-0018, ADR-0019, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-006 | Gerar de novo, substituindo o cardápio existente | and, ios, web, ali | CMD-GenerateWeeklyMenu, EVT-WeeklyMenuGenerated | RNF-DESEMP-008, RNF-AGENTE-SEG-002 | ADR-0017, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-008 | Navegar entre semanas e consultar semanas passadas | and, ios, web, ali | QRY-GetWeeklyMenu | RNF-CQRS-DESEMP-001 | ADR-0020, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-009 | Avisos quando não é possível atender as metas | and, ios, web, ali | CMD-GenerateWeeklyMenu | RNF-USAB-011 | ADR-0017, ADR-0018, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-010 | Replicar (duplicar) uma refeição | and, ios, web, ali | CMD-DuplicateMeal, CMD-UpdateMenuMeal, EVT-WeeklyMenuUpdated | RNF-CQRS-SEG-001 | ADR-0018, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-012 | Replicar (duplicar) um cardápio semanal anterior | and, ios, web, ali | CMD-DuplicateWeeklyMenu, EVT-WeeklyMenuGenerated | RNF-CQRS-DESEMP-001 | ADR-0018, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-013 | Guia de primeiro uso do cardápio | and, ios, web, ali | CMD-DismissMenuSetupGuide, QRY-GetMenuSetupGuide, EVT-MenuSetupGuideDismissed | RNF-CQRS-DESEMP-001 | ADR-0018, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-011 | Consultar o cardápio de hoje | and, ios, web, ali | QRY-GetWeeklyMenu | RNF-CQRS-DESEMP-001, RNF-DISP-007 | ADR-0020, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-014 | Ajustar os ingredientes flexíveis à meta de cada membro | and, ios, web, ali | CMD-GenerateWeeklyMenu, CMD-UpdateMenuMeal, QRY-GetWeeklyMenu, CMD-LogPlannedMeal | RNF-DESEMP-008, RNF-CQRS-CONS-002 | ADR-0018, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-015 | Ajustar a refeição pela barra e ver o impacto no dia de cada pessoa | and, ios, web, ali | CMD-UpdateMenuMeal, QRY-GetWeeklyMenu | RNF-DESEMP-001, RNF-PRIV-002 | ADR-0018, ADR-0050, ADR-0092 | R1 Cardapio |
| RF-ALI-CARDAPIO-016 | Montar o cardápio passo a passo | and, ios, web, ali | CMD-GenerateWeeklyMenu, QRY-GetWeeklyMenu, prévia do dia (nova, ADR-0092) | RNF-DESEMP-001, RNF-DESEMP-008, RNF-CQRS-CONS-002 | ADR-0018, ADR-0050, ADR-0092 | R1 Cardapio |
| RF-ALI-CARDAPIO-017 | Mudar os ingredientes flexíveis no lugar da porção | and, ios, web, ali | CMD-GenerateWeeklyMenu, CMD-UpdateMenuMeal, QRY-GetWeeklyMenu | RNF-DESEMP-008, RNF-CQRS-CONS-002 | ADR-0018, ADR-0050, ADR-0092 | R1 Cardapio |
| RF-ALI-CARDAPIO-018 | Acompanhar a geração do cardápio | and, ios, web | CMD-GenerateWeeklyMenu, QRY-GetWeeklyMenu | RNF-DESEMP-008 | ADR-0050, ADR-0080, ADR-0092 | R1 Cardapio |
| RF-ALI-CARDAPIO-019 | Limpar o planejamento de um dia | and, ios, web, ali | limpar o dia (comando novo), CMD-UpdateMenuMeal, QRY-GetWeeklyMenu | RNF-DESEMP-001, RNF-CQRS-CONS-002 | ADR-0018, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-020 | Descartar o cardápio da semana | and, ios, web, ali | descartar o cardápio (comando novo), QRY-GetWeeklyMenu | RNF-DESEMP-001, RNF-CQRS-CONS-002 | ADR-0018, ADR-0050 | R1 Cardapio |
| RF-ALI-CARDAPIO-021 | Montar uma refeição com vários alimentos | and, ios, web, ali | CMD-UpdateMenuMeal, CMD-GenerateWeeklyMenu, CMD-LogPlannedMeal, QRY-GetWeeklyMenu, QRY-PreviewMenuDay | RNF-DESEMP-001, RNF-DESEMP-008, RNF-CQRS-CONS-002 | ADR-0017, ADR-0050, ADR-0092, ADR-0096 | R1 Cardapio, AdicionarAlimento |

#### Lista de compras (`lista-de-compras`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-ALI-COMPRAS-001 | Ver a lista de compras da família | and, ios, web, ali | QRY-GetShoppingList, CMD-PrepareShoppingList | RNF-CQRS-DESEMP-001, RNF-DISP-007 | ADR-0020, ADR-0042 | R1 ListaDeCompras, Cardapio |
| RF-ALI-COMPRAS-002 | Receber na lista os ingredientes do cardápio aprovado | and, ios, web, ali | CMD-ApproveWeeklyMenu, CMD-PrepareShoppingList, QRY-GetShoppingList, EVT-WeeklyMenuApproved | RNF-CQRS-CONS-002 | ADR-0018, ADR-0050 | R1 ListaDeCompras, Cardapio |
| RF-ALI-COMPRAS-003 | Manter a lista em dia quando o cardápio muda | and, ios, web, ali | CMD-UpdateMenuMeal, CMD-DuplicateMeal, CMD-ApproveWeeklyMenu, QRY-GetShoppingList, EVT-WeeklyMenuUpdated | RNF-CQRS-CONS-002 | ADR-0018, ADR-0050 | R1 ListaDeCompras |
| RF-ALI-COMPRAS-004 | Adicionar, editar e remover um item | and, ios, web, ali | CMD-AddShoppingItems, CMD-UpdateShoppingItem, CMD-RemoveShoppingItem, CMD-RestoreShoppingItems, EVT-ShoppingListUpdated | RNF-CQRS-DESEMP-002, RNF-PRIV-002 | ADR-0018 | R1 ListaDeCompras |
| RF-ALI-COMPRAS-005 | Marcar como comprado e desmarcar | and, ios, web, ali | CMD-SetShoppingItemsChecked, EVT-ShoppingListUpdated | RNF-CQRS-DESEMP-002 | ADR-0018 | R1 ListaDeCompras |
| RF-ALI-COMPRAS-006 | Mudar a ordem dos itens | and, ios, web, ali | CMD-UpdateShoppingItem, EVT-ShoppingListUpdated | RNF-CQRS-DESEMP-002, RNF-USAB-011 | ADR-0018 | R1 ListaDeCompras |
| RF-ALI-COMPRAS-007 | Limpar os comprados | and, ios, web, ali | CMD-ClearCheckedShoppingItems, CMD-RestoreShoppingItems, EVT-ShoppingListUpdated | RNF-CQRS-DESEMP-002 | ADR-0018 | R1 ListaDeCompras |
| RF-ALI-COMPRAS-008 | Abrir a lista de qualquer seção da Alimentação | and, ios, web | QRY-GetShoppingList | RNF-USAB-004, RNF-USAB-006 | ADR-0032 | R1 Diario, Cardapio, Receitas, Alimentos, ListaDeCompras |

#### Diário alimentar (`diario-alimentar`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-ALI-DIARIO-001 | Ver o diário do dia | and, ios, web, ali | QRY-GetFoodDiary | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 Diario |
| RF-ALI-DIARIO-002 | Navegar entre dias | and, ios, web, ali | QRY-GetFoodDiary | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 Diario |
| RF-ALI-DIARIO-003 | Registrar um alimento numa refeição | and, ios, web, ali | CMD-LogFood, EVT-DiaryEntriesLogged | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 AdicionarAlimento |
| RF-ALI-DIARIO-004 | Registrar pelo leitor de código de barras | and, ios, web, ali | CMD-LogFood, QRY-LookupFoodByBarcode | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047, ADR-0048 | R1 AdicionarAlimento |
| RF-ALI-DIARIO-005 | Registrar uma receita da família | and, ios, web, ali | CMD-LogFood | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 AdicionarAlimento |
| RF-ALI-DIARIO-006 | Registrar a refeição planejada no cardápio ("Comi o planejado") | and, ios, web, ali | CMD-LogPlannedMeal, EVT-DiaryEntriesLogged | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 Diario |
| RF-ALI-DIARIO-007 | Registrar calorias rápidas | and, ios, web, ali | CMD-LogFood | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 AdicionarAlimento |
| RF-ALI-DIARIO-008 | Editar e remover um registro | and, ios, web, ali | CMD-DeleteDiaryEntry, CMD-UpdateDiaryEntry, EVT-DiaryEntryDeleted, EVT-DiaryEntryUpdated | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 Diario |
| RF-ALI-DIARIO-009 | Favoritos e recentes | and, ios, web, ali | CMD-SetFavoriteItem, QRY-ListRecentAndFavoriteItems, EVT-FavoriteItemSet | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 AdicionarAlimento |
| RF-ALI-DIARIO-010 | Copiar uma refeição de outro dia | and, ios, web, ali | CMD-CopyDiaryMeal, EVT-DiaryEntriesLogged | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 Diario |
| RF-ALI-DIARIO-011 | Diário de outro membro (adulto e dependente) | and, ios, web, ali | QRY-GetFoodDiary | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 Diario |
| RF-ALI-DIARIO-012 | Nutrientes do dia | and, ios, web, ali | QRY-GetFoodDiary | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 Diario |
| RF-ALI-DIARIO-013 | Faixa recomendada de calorias por refeição | and, ios, web, ali | QRY-GetFoodDiary | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 Diario |
| RF-ALI-DIARIO-014 | Resumo do dia: consumido, restante e por macro | and, ios, web, ali | QRY-GetFoodDiary | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 Diario |
| RF-ALI-DIARIO-015 | Adicionar pelo botão principal, escolhendo a refeição | and, ios, web, ali | CMD-LogFood | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 Diario |
| RF-ALI-DIARIO-016 | Detalhe da refeição registrada | and, ios, web, ali | QRY-GetFoodDiary | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 Diario |
| RF-ALI-DIARIO-017 | Adicionar vários alimentos de uma vez | and, ios, web, ali | CMD-LogFood, QRY-ListRecentAndFavoriteItems | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 AdicionarAlimento |
| RF-ALI-DIARIO-018 | Ver no diário os ingredientes de cada prato | and, ios, web, ali | CMD-LogFood, CMD-LogPlannedMeal, QRY-GetFoodDiary | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047, ADR-0092 | R1 Diario |
| RF-ALI-DIARIO-019 | Ajustar os ingredientes ao registrar | and, ios, web, ali | CMD-LogFood, CMD-LogPlannedMeal, CMD-UpdateDiaryEntry | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047, ADR-0092 | R1 Diario, AdicionarAlimento |
| RF-ALI-DIARIO-020 | Alterar os valores de um registro de calorias rápidas | and, ios, web, ali | CMD-UpdateDiaryEntry | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 Diario |
| RF-ALI-DIARIO-021 | Registrar mesmo saindo da tela | and, ios, web | CMD-LogFood | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0047 | R1 AdicionarAlimento |

#### Preferências e restrições (`preferencias-e-restricoes`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-ALI-RESTRICAO-001 | Definir a dieta do membro | and, ios, web, ali | CMD-SetDietaryRestrictions, QRY-GetDietaryRestrictions, EVT-DietaryRestrictionsSet | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0050 | R1 Restricoes |
| RF-ALI-RESTRICAO-002 | Definir alergias e intolerâncias do membro | and, ios, web, ali | CMD-SetDietaryRestrictions, QRY-GetDietaryRestrictions, EVT-DietaryRestrictionsSet | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0050 | R1 Restricoes |
| RF-ALI-RESTRICAO-003 | Restrições de um dependente | and, ios, web, ali | CMD-SetDietaryRestrictions, QRY-GetDietaryRestrictions | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0050 | R1 Restricoes |
| RF-ALI-RESTRICAO-004 | Cardápio respeita as restrições de quem come | and, ios, web, ali | CMD-GenerateWeeklyMenu | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0050 | R1 Cardapio |
| RF-ALI-RESTRICAO-005 | Avisos de restrição no alimento, na receita e no diário | and, ios, web, ali | QRY-GetDietaryRestrictions | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0050 | R1 AdicionarAlimento, R1 Receitas |
| RF-ALI-RESTRICAO-006 | Marcar alérgenos e dietas de um alimento da família | and, ios, web, ali | CMD-CreateFood, CMD-SetFoodAllergens, EVT-FoodUpdated | RNF-PRIV-002, RNF-PRIV-004 | ADR-0018, ADR-0050 | R1 Alimentos |

### 1.4 Saúde e exercícios (`RF-SAU-*`)

Contratos: `servico-saude` ainda **não tem catálogo** (candidatos no `README.md` de `03-arquitetura/01-sistema/03-cqrs-e-eventos/`). Coluna com `pendente (cat. sau)` e a ferramenta de `01-requisitos-funcionais/03-saude-e-exercicios/capacidades/*/uso-via-assistente`. Todo RF deste módulo trata **dado sensível de saúde**: valem `RNF-PRIV-002`, `RNF-PRIV-008` e `RNF-OBS-003` em todas as linhas. `sau` = `servico-saude`.

#### Objetivos (`objetivos`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-SAU-OBJETIVO-001 | Listar e ver os objetivos do membro | and, ios, web, sau, agente | QRY-ListGoals | RNF-CQRS-DESEMP-001, RNF-AGENTE-SEG-008 | ADR-0020 | R1 Objetivos |
| RF-SAU-OBJETIVO-002 | Criar objetivo | and, ios, web, sau, agente | CMD-CreateGoal, EVT-GoalCreated, EVT-ProgressRecorded | RNF-PRIV-002, RNF-CQRS-DISP-001 | ADR-0018, ADR-0019 | R1 Objetivos |
| RF-SAU-OBJETIVO-003 | Ver andamento do objetivo | and, ios, web, sau, agente | QRY-GetGoal, QRY-ListGoals | RNF-CQRS-CONS-001 | ADR-0020 | R1 Progresso |
| RF-SAU-OBJETIVO-004 | Editar objetivo | and, ios, web, sau, agente | CMD-UpdateGoal, EVT-GoalUpdated | RNF-CQRS-SEG-001 | ADR-0018 | R1 Objetivos |
| RF-SAU-OBJETIVO-005 | Concluir e arquivar objetivo | and, ios, web, sau, agente | CMD-UpdateGoal, EVT-GoalUpdated | RNF-CQRS-SEG-001 | ADR-0018 | R1 Objetivos |
| RF-SAU-OBJETIVO-006 | Excluir objetivo | and, ios, web, sau, agente | CMD-DeleteGoal, EVT-GoalDeleted | RNF-AGENTE-SEG-002, RNF-AGENTE-SEG-007, RNF-PRIV-006 | ADR-0017 | R1 Objetivos |
| RF-SAU-OBJETIVO-007 | Gerenciar os objetivos de um dependente | and, ios, web, sau, agente | CMD-CreateGoal, QRY-ListGoals | RNF-PRIV-003, RNF-AGENTE-SEG-009 | ADR-0015, ADR-0017 | R1 Objetivos |

#### Treinos (`treinos`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-SAU-TREINO-001 | Listar os treinos do membro | and, ios, web, sau, agente | QRY-ListWorkouts | RNF-CQRS-DESEMP-001, RNF-AGENTE-SEG-008 | ADR-0020 | P0 Saude |
| RF-SAU-TREINO-002 | Ver treino | and, ios, web, sau, agente | QRY-GetWorkout | RNF-CQRS-DESEMP-001 | ADR-0020 | P0 Saude |
| RF-SAU-TREINO-003 | Criar treino | and, ios, web, sau, agente | CMD-CreateWorkout, EVT-WorkoutCreated | RNF-CQRS-SEG-001, RNF-CQRS-DISP-001 | ADR-0018 | P0 Saude |
| RF-SAU-TREINO-004 | Editar treino | and, ios, web, sau, agente | CMD-UpdateWorkout, EVT-WorkoutUpdated | RNF-CQRS-SEG-001 | ADR-0018 | R1 TreinosPlano |
| RF-SAU-TREINO-005 | Excluir treino | and, ios, web, sau, agente | CMD-DeleteWorkout, EVT-WorkoutDeleted | RNF-AGENTE-SEG-007 | ADR-0017 | n/p |
| RF-SAU-TREINO-006 | Plano semanal de treinos | and, ios, web, sau, agente | CMD-SetWorkoutPlan, QRY-GetWorkoutPlan, EVT-WorkoutPlanSet | RNF-CQRS-SEG-001 | ADR-0018 | P0 Saude |
| RF-SAU-TREINO-007 | Registrar sessão de treino realizada | and, ios, web, sau, agente | CMD-DeleteWorkoutSession, CMD-LogWorkoutSession, CMD-UpdateWorkoutSession, EVT-WorkoutSessionCompleted, EVT-WorkoutSessionDeleted, EVT-WorkoutSessionUpdated | RNF-USAB-010, RNF-CQRS-DISP-001 | ADR-0018 | P0 Saude, R1 ExecucaoTreino, R1 ResumoTreino |
| RF-SAU-TREINO-008 | Gerenciar os treinos de um dependente | and, ios, web, sau, agente | CMD-CreateWorkout, CMD-UpdateWorkout, QRY-ListWorkouts | RNF-PRIV-003, RNF-AGENTE-SEG-009 | ADR-0015, ADR-0017 | n/p |
| RF-SAU-TREINO-009 | Gerenciar treinos de outro adulto por delegação | sau, agente | sem contrato próprio (sem delegação, SAU-P-02): contratos de treino com o autor registrado | RNF-AGENTE-SEG-008, RNF-PRIV-004 | ADR-0017 | n/p |
| RF-SAU-TREINO-010 | Plano de treino por estrutura (ciclo com folgas) | and, ios, web, sau, agente | CMD-SetWorkoutPlan, QRY-GetWorkoutPlan, EVT-WorkoutPlanSet | RNF-CQRS-SEG-001 | ADR-0018 | R1 TreinosPlano |
| RF-SAU-TREINO-011 | Alvo por série | and, ios, web, sau, agente | CMD-CreateWorkout, CMD-UpdateWorkout, QRY-GetWorkout | RNF-CQRS-SEG-001 | ADR-0018 | R1 TreinosPlano |
| RF-SAU-TREINO-012 | Reordenar exercícios do treino | and, ios, web, sau, agente | CMD-UpdateWorkout | RNF-USAB-010 | ADR-0018 | R1 TreinosPlano |
| RF-SAU-TREINO-013 | Agrupar exercícios em superset | and, ios, web, sau, agente | CMD-CreateWorkout, CMD-UpdateWorkout | RNF-CQRS-SEG-001 | ADR-0018 | R1 TreinosPlano |
| RF-SAU-TREINO-014 | Trocar um exercício do treino por outro equivalente | and, ios, web, sau, agente | CMD-UpdateWorkout, QRY-SearchExercises | RNF-CQRS-DESEMP-001 | ADR-0018 | R1 TreinosPlano |
| RF-SAU-TREINO-015 | Descanso por exercício e duração estimada do treino | and, ios, web, sau, agente | CMD-CreateWorkout, CMD-UpdateWorkout, QRY-GetWorkout | RNF-CQRS-SEG-001 | ADR-0018 | R1 TreinosPlano |
| RF-SAU-TREINO-016 | Copiar treino ou plano para outro membro da família | and, ios, web, sau, agente | CMD-CopyWorkout, EVT-WorkoutCopied, EVT-WorkoutCreated | RNF-PRIV-003, RNF-AGENTE-SEG-009 | ADR-0017 | R1 TreinosPlano |
| RF-SAU-TREINO-017 | Tirar um treino do plano de treino | and, ios, web, sau, agente | CMD-RemoveWorkoutFromPlan, EVT-WorkoutPlanSet | RNF-CQRS-SEG-001 | ADR-0018 | R1 TreinosPlano `tirarDoPlano` |
| RF-SAU-TREINO-018 | Planos de treino da família: arquivar, escolher e excluir | and, ios, web, sau, agente | QRY-ListWorkoutPlans, CMD-ArchiveWorkoutPlan, CMD-ChooseWorkoutPlan, CMD-DeleteWorkoutPlan, EVT-WorkoutPlanArchived, EVT-WorkoutPlanDeleted, EVT-WorkoutCopied | RNF-CQRS-SEG-001, RNF-PRIV-003 | ADR-0018 | R1 TreinosPlano `planos`, `arquivarPlano`, `semPlano`, `escolherPlano`, `escolherPlanoOutro`, `excluirPlano` |
| RF-SAU-TREINO-019 | Padrões de série do membro | and, ios, web, sau, agente | CMD-SetTrainingDefaults, QRY-GetTrainingDefaults, EVT-TrainingDefaultsSet | RNF-CQRS-SEG-001, RNF-PRIV-003 | — | R1 Preferencias `treinos`, `treinosErro`; Dependente `padroesTreino` |

#### Exercícios (`exercicios`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-SAU-EXERCICIO-001 | Buscar e filtrar exercícios da biblioteca | and, ios, web, sau, agente | QRY-SearchExercises | RNF-CQRS-DESEMP-001, RNF-DISP-007 | ADR-0020 | R1 BibliotecaExercicios |
| RF-SAU-EXERCICIO-002 | Ver exercício | and, ios, web, sau, agente | QRY-GetExercise | RNF-CQRS-DESEMP-001 | ADR-0020 | R1 BibliotecaExercicios |
| RF-SAU-EXERCICIO-003 | Criar exercício personalizado da família | and, ios, web, sau, agente | CMD-CreateCustomExercise, EVT-CustomExerciseCreated | RNF-CQRS-SEG-001 | ADR-0018 | R1 BibliotecaExercicios |
| RF-SAU-EXERCICIO-004 | Editar e excluir exercício personalizado | and, ios, web, sau, agente | CMD-DeleteCustomExercise, CMD-UpdateCustomExercise, EVT-CustomExerciseDeleted, EVT-CustomExerciseUpdated | RNF-AGENTE-SEG-007 | ADR-0017 | R1 BibliotecaExercicios |
| RF-SAU-EXERCICIO-005 | Ver o histórico do exercício de um membro | and, ios, web, sau, agente | QRY-GetExerciseHistory | RNF-CQRS-DESEMP-001, RNF-USAB-008 | ADR-0020 | R1 BibliotecaExercicios |
| RF-SAU-EXERCICIO-006 | Recordes pessoais por exercício | and, ios, web, sau, agente | CMD-DeleteWorkoutSession, CMD-UpdateWorkoutSession, QRY-ListPersonalRecords | RNF-CQRS-CONS-001 | ADR-0020 | R1 ResumoTreino |
| RF-SAU-EXERCICIO-007 | Vídeo de execução do exercício | and, ios, web, sau, agente | CMD-SetExerciseVideo, EVT-ExerciseVideoSet, QRY-GetExercise | RNF-CQRS-SEG-001, RNF-PRIV-004 | ADR-0018 | R1 BibliotecaExercicios `detalhe`, `detalheVideo`, `adicionarVideo`, `videoInvalido` |

#### Execução de treino (`execucao-de-treino`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-SAU-EXECUCAO-001 | Iniciar sessão guiada | and, ios, web, sau, agente | CMD-StartWorkoutSession, QRY-GetActiveWorkoutSession, EVT-WorkoutSessionStarted | RNF-USAB-010 | ADR-0018 | R1 ExecucaoTreino |
| RF-SAU-EXECUCAO-002 | Registrar série | and, ios, web, sau, agente | CMD-LogWorkoutSet | RNF-USAB-010, RNF-DISP-007 | ADR-0018 | R1 ExecucaoTreino |
| RF-SAU-EXECUCAO-003 | Ajustar séries durante a sessão | and, ios, web, sau, agente | CMD-LogWorkoutSet, CMD-UpdateWorkoutSessionDraft | RNF-USAB-010 | ADR-0018 | R1 ExecucaoTreino |
| RF-SAU-EXECUCAO-004 | Timer de descanso | and, ios, web, sau, agente | sem contrato (timer no aparelho, ADR-0039) | RNF-USAB-010 | ADR-0039, ADR-0040 | R1 ExecucaoTreino |
| RF-SAU-EXECUCAO-005 | Navegar, trocar, adicionar e pular exercícios durante a sessão | and, ios, web, sau, agente | CMD-UpdateWorkoutSessionDraft | RNF-USAB-010 | ADR-0018, ADR-0038 | R1 ExecucaoTreino |
| RF-SAU-EXECUCAO-006 | Anotações da sessão | and, ios, web, sau, agente | CMD-FinishWorkoutSession, CMD-UpdateWorkoutSessionDraft | RNF-CQRS-SEG-001 | ADR-0018 | R1 ExecucaoTreino |
| RF-SAU-EXECUCAO-007 | Resumo do treino concluído | and, ios, web, sau, agente | CMD-FinishWorkoutSession, QRY-GetWorkoutSessionSummary, QRY-ListPersonalRecords, EVT-WorkoutSessionCompleted | RNF-CQRS-CONS-001 | ADR-0020 | R1 ResumoTreino |
| RF-SAU-EXECUCAO-008 | Salvar ou descartar a sessão e atualizar o treino | and, ios, web, sau, agente | CMD-DiscardWorkoutSession, CMD-FinishWorkoutSession, CMD-UpdateWorkout, EVT-WorkoutSessionCompleted, EVT-WorkoutSessionDiscarded | RNF-CQRS-DISP-001, RNF-AGENTE-SEG-007 | ADR-0017, ADR-0018 | R1 ResumoTreino |
| RF-SAU-EXECUCAO-009 | Retomar sessão interrompida | and, ios, web, sau, agente | CMD-DiscardWorkoutSession, CMD-FinishWorkoutSession, CMD-UpdateWorkoutSessionDraft, QRY-GetActiveWorkoutSession, QRY-GetExerciseHistory | RNF-DISP-007, RNF-ANDROID-DISP-001 | ADR-0018 | R1 ExecucaoTreino |
| RF-SAU-EXECUCAO-010 | Sessão guiada de um dependente | and, ios, web, sau, agente | CMD-FinishWorkoutSession, CMD-StartWorkoutSession | RNF-PRIV-003, RNF-AGENTE-SEG-009 | ADR-0015, ADR-0017 | R1 ExecucaoTreino |
| RF-SAU-EXECUCAO-011 | Pausar e retomar o treino | and, ios, web, sau | CMD-FinishWorkoutSession, CMD-UpdateWorkoutSessionDraft, QRY-GetActiveWorkoutSession | RNF-DISP-007 | ADR-0018, ADR-0038 | R1 ExecucaoTreino |
| RF-SAU-EXECUCAO-012 | Indicação de aumentar, manter ou diminuir a carga | and, ios, web | QRY-GetExerciseHistory | RNF-CQRS-DESEMP-001 | ADR-0018 | R1 ExecucaoTreino |
| RF-SAU-EXECUCAO-013 | Carga na unidade do usuário | and, ios, web | sem contrato próprio (o serviço só guarda kg; a unidade é da preferência de quem usa o app) | RNF-I18N-008 | ADR-0082 | R1 ExecucaoTreino, ResumoTreino, TreinosPlano |
| RF-SAU-EXECUCAO-014 | Escolher o som do fim do descanso | and, ios, web, id-fam | CMD-UpdateMyPreferences, QRY-GetMyPreferences, EVT-UserPreferencesUpdated | RNF-USAB-010 | ADR-0070 | R1 Preferencias `somDescanso` |
| RF-SAU-EXECUCAO-015 | Treino em andamento à vista nas telas principais | and, ios, web | QRY-GetActiveWorkoutSession | RNF-USAB-001 | ADR-0028 | R1 Objetivos `treinoEmAndamento`, `treinoDescanso`, `treinoPausado`, `treinoDoTheo` |
| RF-SAU-EXECUCAO-016 | Marcar a série por tempo com cronômetro ou contagem regressiva | and, ios, web, sau, agente | CMD-LogWorkoutSet, CMD-UpdateWorkoutSessionDraft, QRY-GetExercise | RNF-USAB-010, RNF-DISP-007 | ADR-0038, ADR-0039 | R1 ExecucaoTreino |
| RF-SAU-EXECUCAO-017 | Atualizar o treino pelo resumo de um treino já salvo | and, ios, web, sau | CMD-UpdateWorkoutFromSession, QRY-GetWorkoutSessionSummary, EVT-WorkoutUpdated, EVT-WorkoutCreated | RNF-CQRS-CONS-001 | ADR-0038, ADR-0065 | R1 ResumoTreino |

#### Progresso (`progresso`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-SAU-PROGRESSO-001 | Registrar progresso em um objetivo | and, ios, web, sau, agente | CMD-RecordProgress, EVT-ProgressRecorded | RNF-USAB-010, RNF-CQRS-DISP-001 | ADR-0018, ADR-0019 | R1 Progresso |
| RF-SAU-PROGRESSO-002 | Ver histórico e gráfico de progresso | and, ios, web, sau, agente | QRY-GetProgressHistory | RNF-CQRS-DESEMP-001, RNF-USAB-008 | ADR-0020 | R1 Progresso |
| RF-SAU-PROGRESSO-003 | Editar registro | and, ios, web, sau, agente | CMD-UpdateProgressEntry, EVT-ProgressEntryUpdated | RNF-CQRS-SEG-001 | ADR-0018 | R1 Progresso |
| RF-SAU-PROGRESSO-004 | Excluir registro | and, ios, web, sau, agente | CMD-DeleteProgressEntry, EVT-ProgressEntryDeleted | RNF-AGENTE-SEG-007, RNF-PRIV-006 | ADR-0017 | R1 Progresso |
| RF-SAU-PROGRESSO-005 | Registrar medida sem objetivo | and, ios, web, sau, agente | CMD-RecordProgress, EVT-ProgressRecorded | RNF-PRIV-004 | ADR-0018, ADR-0019 | R1 Progresso |
| RF-SAU-PROGRESSO-006 | Registrar progresso de um dependente e do próprio dependente com conta | and, ios, web, sau, agente | CMD-RecordProgress | RNF-PRIV-003, RNF-AGENTE-SEG-009 | ADR-0015, ADR-0017 | R1 Progresso |
| RF-SAU-PROGRESSO-007 | Registrar uma avaliação corporal (3 ou 7 dobras, circunferências) | and, ios, web, sau, agente | CMD-DeleteBodyAssessment, CMD-RecordBodyAssessment, EVT-BodyAssessmentDeleted, EVT-BodyAssessmentRecorded, EVT-ProgressEntryDeleted, EVT-ProgressRecorded, QRY-ListBodyAssessments | RNF-PRIV-004, RNF-USAB-010 | ADR-0018 | R1 AvaliacaoCorporal |
| RF-SAU-PROGRESSO-008 | Gordura corporal estimada pelas dobras | and, ios, web, sau, agente | CMD-RecordBodyAssessment, EVT-BodyAssessmentRecorded, QRY-ListBodyAssessments | RNF-PRIV-004 | ADR-0018, ADR-0019 | R1 AvaliacaoCorporal |
| RF-SAU-PROGRESSO-009 | Peso e medidas na unidade do usuário | and, ios, web | sem contrato próprio (o serviço só guarda kg e cm; a unidade é da preferência de quem usa o app) | RNF-I18N-008 | ADR-0082 | R1 Objetivos, Progresso, AvaliacaoCorporal |

### 1.5 Backoffice (`RF-BKO-*`)

Módulo [`05-backoffice`](../../01-requisitos-funcionais/05-backoffice/README.md), reescrito para a v1 em 2026-12-13 (frontend, API de gestão e servidor MCP). Contratos: a **API de gestão** (`admin.my-family-pal.com/api/*`, ADR-0061) está em [`catalogo-administrativo.md`](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) (2026-12-13); a coluna "Contratos" das linhas `RF-BKO-*` é **gerada** por `codigo/contratos/_ferramentas/admin_contracts.py generate` (não edite à mão). Componentes: `admin` = `web-admin-app` (frontend e API de gestão), `mcp` = `mcp-backoffice`. Os RFs da versão de 2026-12-07 (`RF-BKO-USUARIO-*`, `RF-BKO-ASSIST-*`, `RF-BKO-CUSTO-*`) saíram; o mapeamento está no README do módulo.

#### Acesso de operadores (`acesso-de-operadores`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-BKO-ACESSO-001 | Entrar com passkey | admin, mcp | `QRY-AdminGetMyOperator` (login no pool do backoffice) | RNF-SEG-004, RNF-ADMIN-SEG-001, RNF-ADMIN-SEG-005 | ADR-0015, ADR-0060 | 1 Entrar |
| RF-BKO-ACESSO-002 | Primeiro acesso: cadastrar passkey e método de reserva | admin, mcp, bko | `CMD-AdminInviteOperator`, `QRY-AdminGetMyOperator` (cadastro dos métodos no pool do backoffice) | RNF-SEG-004, RNF-ADMIN-SEG-001, RNF-ADMIN-SEG-005 | ADR-0015, ADR-0060 | 1 Entrar |
| RF-BKO-ACESSO-003 | Um login para o frontend, a API e o MCP | admin, mcp, bko | `QRY-AdminGetMyOperator` | RNF-SEG-004, RNF-ADMIN-SEG-001, RNF-ADMIN-SEG-005 | ADR-0015, ADR-0060 | 1 Entrar, 10 MinhaConta |
| RF-BKO-ACESSO-004 | Reautenticar antes de ação irreversível | admin, mcp, bko | `CMD-AdminRemoveMember`, `CMD-AdminDeleteUserAccount`, `CMD-AdminDeactivateOperator`, `CMD-AdminResetOperatorFactors`, `QRY-AdminGetActionRequest`, `CMD-AdminApproveActionRequest`, `CMD-AdminRemoveMyPasskey`, `CMD-AdminGrantMemberMcpAccess`, `CMD-AdminSetAssistantMonthlyCap`, `CMD-AdminSetFamilyAssistantCapException`, `CMD-AdminSetAssistantRequestLimits`, `CMD-AdminSuspendAssistant`, `CMD-AdminResumeAssistant`, `CMD-AdminSetToolConfirmationOverride`, `CMD-AdminRemoveToolConfirmationOverride` | RNF-SEG-004, RNF-ADMIN-SEG-001, RNF-ADMIN-SEG-005 | ADR-0015, ADR-0060 | 1 Entrar, 3 FichaUsuario |
| RF-BKO-ACESSO-005 | Sessão com prazo e saída | admin, mcp, bko | `CMD-AdminSignOutEverywhere` | RNF-SEG-004, RNF-ADMIN-SEG-001, RNF-ADMIN-SEG-005 | ADR-0015, ADR-0060 | 1 Entrar |
| RF-BKO-ACESSO-006 | Gerir operadores | admin, mcp, bko | `QRY-AdminListOperators`, `CMD-AdminInviteOperator`, `CMD-AdminChangeOperatorRoles`, `CMD-AdminDeactivateOperator` | RNF-SEG-004, RNF-ADMIN-SEG-001, RNF-ADMIN-SEG-005 | ADR-0015, ADR-0060 | 9 Operadores |
| RF-BKO-ACESSO-007 | Papel limita o que aparece e o que executa | admin, mcp, bko | `QRY-AdminGetMyOperator`, `CMD-AdminChangeOperatorRoles` | RNF-SEG-004, RNF-ADMIN-SEG-001, RNF-ADMIN-SEG-005 | ADR-0015, ADR-0060 | 2 Busca, 9 Operadores |
| RF-BKO-ACESSO-008 | Recuperar o acesso quando perde a passkey | admin, mcp, bko | `CMD-AdminResetOperatorFactors`, `QRY-AdminListMyPasskeys`, `CMD-AdminRemoveMyPasskey` | RNF-SEG-004, RNF-ADMIN-SEG-001, RNF-ADMIN-SEG-005 | ADR-0015, ADR-0060 | 1 Entrar |
| RF-BKO-ACESSO-009 | Operador de teste, só em dev | admin, bko, infra | `CMD-CreateTestOperator`, `CMD-DeleteTestOperator` | RNF-SEG-019, RNF-MANUT-016 | ADR-0060, ADR-0066 | — (sem tela) |

#### Visão do usuário e da família (`visao-do-usuario-e-da-familia`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-BKO-VISAO-001 | Buscar usuário ou família | admin, mcp, id-fam, ali, sau | `QRY-AdminSearchAccounts` | RNF-PRIV-013, RNF-ADMIN-PRIV-001, RNF-ADMIN-API-001 | ADR-0061 | 2 Busca |
| RF-BKO-VISAO-002 | Ficha do usuário | admin, mcp, id-fam, ali, sau | `QRY-AdminGetUser` | RNF-PRIV-013, RNF-ADMIN-PRIV-001, RNF-ADMIN-API-001 | ADR-0061 | 3 FichaUsuario |
| RF-BKO-VISAO-003 | Ficha da família | admin, mcp, id-fam, ali, sau | `QRY-AdminGetFamily` | RNF-PRIV-013, RNF-ADMIN-PRIV-001, RNF-ADMIN-API-001 | ADR-0061 | 4 FichaFamilia |
| RF-BKO-VISAO-004 | Dados do membro em cada módulo | admin, mcp, id-fam, ali, sau | `QRY-AdminGetMemberData`, `QRY-AdminGetMemberData` | RNF-PRIV-013, RNF-ADMIN-PRIV-001, RNF-ADMIN-API-001 | ADR-0061 | 4 FichaFamilia |
| RF-BKO-VISAO-005 | Revelar dado sensível com motivo | admin, mcp, id-fam, ali, sau | `CMD-AdminRevealSensitiveData` | RNF-PRIV-013, RNF-ADMIN-PRIV-001, RNF-ADMIN-API-001 | ADR-0061 | 4 FichaFamilia |
| RF-BKO-VISAO-006 | Linha do tempo da conta e da família | admin, mcp, id-fam, ali, sau | `QRY-AdminGetFamilyTimeline` | RNF-PRIV-013, RNF-ADMIN-PRIV-001, RNF-ADMIN-API-001 | ADR-0061 | 3 FichaUsuario |

#### Ações de família (`acoes-de-familia`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-BKO-ACAO-001 | Bloquear e desbloquear usuário | admin, mcp, id-fam | `CMD-AdminBlockUser`, `CMD-AdminUnblockUser` | RNF-SEG-009, RNF-OBS-007, RNF-ADMIN-PRIV-001 | ADR-0060, ADR-0061 | 3 FichaUsuario |
| RF-BKO-ACAO-002 | Bloquear e desbloquear família | admin, mcp, id-fam | `CMD-AdminBlockFamily`, `CMD-AdminUnblockFamily` | RNF-SEG-009, RNF-OBS-007, RNF-ADMIN-PRIV-001 | ADR-0060, ADR-0061 | 4 FichaFamilia |
| RF-BKO-ACAO-003 | Encerrar as sessões do usuário | admin, mcp, id-fam | `CMD-AdminEndUserSessions` | RNF-SEG-009, RNF-OBS-007, RNF-ADMIN-PRIV-001 | ADR-0060, ADR-0061 | 3 FichaUsuario |
| RF-BKO-ACAO-004 | Cancelar convite pendente | admin, mcp, id-fam | `CMD-AdminRevokeInvite` | RNF-SEG-009, RNF-OBS-007, RNF-ADMIN-PRIV-001 | ADR-0060, ADR-0061 | 4 FichaFamilia |
| RF-BKO-ACAO-005 | Promover adulto a administrador da família | admin, mcp, id-fam | `CMD-AdminPromoteMember`, `CMD-AdminDemoteMember` | RNF-SEG-009, RNF-OBS-007, RNF-ADMIN-PRIV-001 | ADR-0060, ADR-0061 | 4 FichaFamilia |
| RF-BKO-ACAO-006 | Remover membro da família | admin, mcp, id-fam | `CMD-AdminRemoveMember` | RNF-SEG-009, RNF-OBS-007, RNF-ADMIN-PRIV-001 | ADR-0060, ADR-0061 | 4 FichaFamilia |
| RF-BKO-ACAO-007 | Exportar os dados de um usuário a pedido do titular | admin, mcp, id-fam | `CMD-AdminExportUserData`, `QRY-AdminGetUserDataExport` | RNF-SEG-009, RNF-OBS-007, RNF-ADMIN-PRIV-001 | ADR-0060, ADR-0061 | 3 FichaUsuario |
| RF-BKO-ACAO-008 | Excluir a conta a pedido do titular | admin, mcp, id-fam | `CMD-AdminDeleteUserAccount` | RNF-SEG-009, RNF-OBS-007, RNF-ADMIN-PRIV-001 | ADR-0060, ADR-0061 | 3 FichaUsuario |
| RF-BKO-ACAO-009 | Confirmação de um clique, resultado e desfazer | admin, mcp, id-fam | `CMD-AdminUnblockUser`, `CMD-AdminUnblockFamily`, `CMD-AdminPromoteMember`, `CMD-AdminDemoteMember`, `CMD-AdminBlockUser`, `CMD-AdminBlockFamily`, `CMD-AdminRevokeInvite` | RNF-SEG-009, RNF-OBS-007, RNF-ADMIN-PRIV-001 | ADR-0060, ADR-0061 | 3 FichaUsuario, 4 FichaFamilia |

#### API de gestão (`api-de-gestao`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-BKO-API-001 | Acessar a API com o login do operador | admin, mcp, id-fam, ali, sau | `QRY-AdminGetMyOperator`; todas as operações do catálogo administrativo (ex.: `QRY-AdminGetFamily`, `CMD-AdminBlockUser`) | RNF-ADMIN-API-001, RNF-ADMIN-API-003, RNF-ADMIN-API-004, RNF-PRIV-013 | ADR-0060, ADR-0061 | sem tela (API e MCP) |
| RF-BKO-API-002 | Consultar usuários, famílias e dados dos membros pela API | admin, mcp, id-fam, ali, sau | `QRY-AdminSearchAccounts`, `QRY-AdminGetUser`, `QRY-AdminGetFamily`, `QRY-AdminGetMemberData`, `QRY-AdminGetMemberData` | RNF-ADMIN-API-001, RNF-ADMIN-API-003, RNF-ADMIN-API-004, RNF-PRIV-013 | ADR-0060, ADR-0061 | sem tela (API e MCP) |
| RF-BKO-API-003 | Gerir o cardápio de uma família pela API | admin, mcp, id-fam, ali, sau | `QRY-AdminGetWeeklyMenu`, `CMD-AdminGenerateWeeklyMenu`, `CMD-AdminUpdateMenuMeal` | RNF-ADMIN-API-001, RNF-ADMIN-API-003, RNF-ADMIN-API-004, RNF-PRIV-013 | ADR-0060, ADR-0061 | sem tela (API e MCP) |
| RF-BKO-API-004 | Gerir as receitas de uma família pela API | admin, mcp, id-fam, ali, sau | `QRY-AdminSearchRecipes`, `QRY-AdminGetRecipe`, `CMD-AdminCreateRecipe`, `CMD-AdminUpdateRecipe`, `CMD-AdminDeleteRecipe` | RNF-ADMIN-API-001, RNF-ADMIN-API-003, RNF-ADMIN-API-004, RNF-PRIV-013 | ADR-0060, ADR-0061 | sem tela (API e MCP) |
| RF-BKO-API-005 | Gerir alimentos, metas e restrições pela API | admin, mcp, id-fam, ali, sau | `QRY-AdminSearchFoods`, `QRY-AdminGetFood`, `CMD-AdminCreateFood`, `CMD-AdminUpdateFood`, `CMD-AdminDeleteFood`, `QRY-AdminGetMemberMacroTargets`, `CMD-AdminSetMemberMacroTargets`, `QRY-AdminGetDietaryRestrictions`, `CMD-AdminSetDietaryRestrictions`, `QRY-AdminGetFoodDiary` | RNF-ADMIN-API-001, RNF-ADMIN-API-003, RNF-ADMIN-API-004, RNF-PRIV-013 | ADR-0060, ADR-0061 | sem tela (API e MCP) |
| RF-BKO-API-006 | Executar as ações de família pela API | admin, mcp, id-fam, ali, sau | `CMD-AdminBlockUser`, `CMD-AdminUnblockUser`, `CMD-AdminBlockFamily`, `CMD-AdminUnblockFamily`, `CMD-AdminEndUserSessions`, `CMD-AdminExportUserData`, `CMD-AdminRevokeInvite`, `CMD-AdminPromoteMember`, `CMD-AdminDemoteMember`, `CMD-AdminRemoveMember`, `CMD-AdminDeleteUserAccount` | RNF-ADMIN-API-001, RNF-ADMIN-API-003, RNF-ADMIN-API-004, RNF-PRIV-013 | ADR-0060, ADR-0061 | sem tela (API e MCP) |
| RF-BKO-API-007 | Contrato publicado e versionado | admin, mcp, id-fam, ali, sau | todas as operações do catálogo administrativo (ex.: `QRY-AdminGetFamily`, `CMD-AdminBlockUser`) | RNF-ADMIN-API-001, RNF-ADMIN-API-003, RNF-ADMIN-API-004, RNF-PRIV-013 | ADR-0060, ADR-0061 | sem tela (API e MCP) |
| RF-BKO-API-008 | Erros, limites e repetição segura | admin, mcp, id-fam, ali, sau | todas as operações do catálogo administrativo (ex.: `QRY-AdminGetFamily`, `CMD-AdminBlockUser`) | RNF-ADMIN-API-001, RNF-ADMIN-API-003, RNF-ADMIN-API-004, RNF-PRIV-013 | ADR-0060, ADR-0061 | sem tela (API e MCP) |
| RF-BKO-API-009 | Gerir treinos e objetivos de um membro pela API | admin, mcp, id-fam, ali, sau | `QRY-AdminListWorkouts`, `QRY-AdminGetWorkout`, `QRY-AdminGetWorkoutPlan`, `CMD-AdminCreateWorkout`, `CMD-AdminUpdateWorkout`, `CMD-AdminDeleteWorkout`, `CMD-AdminSetWorkoutPlan`, `QRY-AdminListGoals`, `QRY-AdminGetGoal`, `CMD-AdminCreateGoal`, `CMD-AdminUpdateGoal`, `CMD-AdminDeleteGoal`, `QRY-AdminGetProgressHistory`, `QRY-AdminListBodyAssessments` | RNF-ADMIN-API-001, RNF-ADMIN-API-003, RNF-ADMIN-API-004, RNF-PRIV-013 | ADR-0060, ADR-0061 | sem tela (API e MCP) |

#### Gestão de catálogo base (`gestao-de-catalogo-base`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-BKO-CATBASE-001 | Consultar o catálogo base | admin, mcp, ali | `QRY-AdminSearchBaseFoods`, `CMD-AdminExportBaseFoods`, `QRY-AdminGetBaseFood` | RNF-ADMIN-API-002, RNF-OBS-007 | ADR-0046, ADR-0061 | 5 Catalogo |
| RF-BKO-CATBASE-002 | Enviar um lote e ver a prévia | admin, mcp, ali | `CMD-AdminCreateCatalogBatchUpload`, `CMD-AdminSubmitCatalogBatch`, `QRY-AdminGetCatalogBatch` | RNF-ADMIN-API-002, RNF-OBS-007 | ADR-0046, ADR-0061 | 6 Lotes |
| RF-BKO-CATBASE-003 | Aplicar o lote e acompanhar o processamento | admin, mcp, ali | `QRY-AdminListCatalogBatches`, `QRY-AdminGetCatalogBatch`, `CMD-AdminApplyCatalogBatch` | RNF-ADMIN-API-002, RNF-OBS-007 | ADR-0046, ADR-0061 | 6 Lotes |
| RF-BKO-CATBASE-004 | Desativar, reativar e verificar itens em lote | admin, mcp, ali | `CMD-AdminUpdateBaseFood`, `CMD-AdminSubmitCatalogBatch`, `CMD-AdminApplyCatalogBatch` | RNF-ADMIN-API-002, RNF-OBS-007 | ADR-0046, ADR-0061 | 6 Lotes |
| RF-BKO-CATBASE-005 | Corrigir um item pela tela | admin, mcp, ali | `CMD-AdminUpdateBaseFood` | RNF-ADMIN-API-002, RNF-OBS-007 | ADR-0046, ADR-0061 | 5 Catalogo |
| RF-BKO-CATBASE-006 | Revisar sugestões de produtos das famílias | admin, mcp, ali | `QRY-AdminListFoodSuggestions`, `CMD-AdminReviewFoodSuggestions` | RNF-ADMIN-API-002, RNF-OBS-007 | ADR-0046, ADR-0061 | 5 Catalogo |
| RF-BKO-CATBASE-007 | Desfazer um lote aplicado | admin, mcp, ali | `CMD-AdminUndoCatalogBatch` | RNF-ADMIN-API-002, RNF-OBS-007 | ADR-0046, ADR-0061 | 6 Lotes |
| RF-BKO-CATBASE-008 | Histórico do item e dos lotes | admin, mcp, ali | `QRY-AdminGetBaseFood`, `CMD-AdminUpdateBaseFood`, `QRY-AdminListCatalogBatches`, `QRY-AdminGetCatalogBatch` | RNF-ADMIN-API-002, RNF-OBS-007 | ADR-0046, ADR-0061 | 5 Catalogo, 6 Lotes |

#### Servidor MCP (`servidor-mcp`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-BKO-MCP-001 | Conectar um cliente MCP com o login do operador | mcp | `QRY-AdminGetMyOperator`, `QRY-AdminListConnectedClients` | RNF-MCPBKO-SEG-001, RNF-MCPBKO-SEG-002, RNF-MCPBKO-MANUT-001 | ADR-0060, ADR-0062 | 1 Entrar |
| RF-BKO-MCP-002 | Toda operação do backoffice é uma ferramenta | mcp | todas as operações do catálogo administrativo (ex.: `QRY-AdminGetFamily`, `CMD-AdminBlockUser`) | RNF-MCPBKO-SEG-001, RNF-MCPBKO-SEG-002, RNF-MCPBKO-MANUT-001 | ADR-0060, ADR-0062 | sem tela (API e MCP) |
| RF-BKO-MCP-003 | Ferramentas conforme o papel | mcp | `QRY-AdminGetMyOperator` | RNF-MCPBKO-SEG-001, RNF-MCPBKO-SEG-002, RNF-MCPBKO-MANUT-001 | ADR-0060, ADR-0062 | sem tela (API e MCP) |
| RF-BKO-MCP-004 | Confirmação em duas etapas para o que muda dados | mcp, admin | todos os commands com confirmação em duas etapas (ex.: `CMD-AdminBlockUser`, `CMD-AdminRemoveMember`) | RNF-MCPBKO-SEG-001, RNF-MCPBKO-SEG-002, RNF-MCPBKO-MANUT-001 | ADR-0060, ADR-0062 | sem tela (API e MCP) |
| RF-BKO-MCP-005 | Motivo e dado sensível pelo MCP | mcp | `CMD-AdminRevealSensitiveData` | RNF-MCPBKO-SEG-001, RNF-MCPBKO-SEG-002, RNF-MCPBKO-MANUT-001 | ADR-0060, ADR-0062 | sem tela (API e MCP) |
| RF-BKO-MCP-006 | Lotes e resultados longos pelo MCP | mcp | `QRY-AdminGetUserDataExport`, `CMD-AdminSubmitCatalogBatch`, `QRY-AdminGetCatalogBatch`, `CMD-AdminExportAuditLog` | RNF-MCPBKO-SEG-001, RNF-MCPBKO-SEG-002, RNF-MCPBKO-MANUT-001 | ADR-0060, ADR-0062 | sem tela (API e MCP) |
| RF-BKO-MCP-007 | Ver e desconectar clientes MCP | mcp, admin | `CMD-AdminDeactivateOperator`, `QRY-AdminListConnectedClients`, `CMD-AdminRevokeConnectedClient` | RNF-MCPBKO-SEG-001, RNF-MCPBKO-SEG-002, RNF-MCPBKO-MANUT-001 | ADR-0060, ADR-0062 | 9 Operadores, 10 MinhaConta |
| RF-BKO-MCP-008 | Erros e limites claros para o cliente | mcp | todas as operações do catálogo administrativo (ex.: `QRY-AdminGetFamily`, `CMD-AdminBlockUser`) | RNF-MCPBKO-SEG-001, RNF-MCPBKO-SEG-002, RNF-MCPBKO-MANUT-001 | ADR-0060, ADR-0062 | sem tela (API e MCP) |

#### Trilha de auditoria (`trilha-de-auditoria`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-BKO-USOIA-001 | Ver os parâmetros de uso do assistente em vigor | admin, mcp, agente | `QRY-AdminGetAssistantUsageSettings` | RNF-CUSTOS-006, RNF-AGENTE-CUSTOS-001, RNF-ADMIN-SEG-005 | ADR-0061 | 7 UsoDoAssistente |
| RF-BKO-USOIA-002 | Alterar o teto mensal padrão por família | admin, mcp, agente | `CMD-AdminSetAssistantMonthlyCap` | RNF-CUSTOS-006, RNF-AGENTE-CUSTOS-001, RNF-ADMIN-SEG-005 | ADR-0061 | 7 UsoDoAssistente |
| RF-BKO-USOIA-003 | Definir uma exceção de teto para uma família | admin, mcp, agente | `CMD-AdminSetFamilyAssistantCapException`, `CMD-AdminRemoveFamilyAssistantCapException` | RNF-CUSTOS-006, RNF-AGENTE-CUSTOS-001, RNF-ADMIN-SEG-005 | ADR-0061 | 4 FichaFamilia |
| RF-BKO-USOIA-004 | Alterar os limites por pedido do agente | admin, mcp, agente | `CMD-AdminSetAssistantRequestLimits` | RNF-CUSTOS-006, RNF-AGENTE-CUSTOS-001, RNF-ADMIN-SEG-005 | ADR-0061 | 7 UsoDoAssistente |
| RF-BKO-USOIA-005 | Ver o consumo do assistente por família | admin, mcp, agente | `QRY-AdminGetAssistantUsage` | RNF-CUSTOS-006, RNF-AGENTE-CUSTOS-001, RNF-ADMIN-SEG-005 | ADR-0061 | 4 FichaFamilia, 7 UsoDoAssistente |
| RF-BKO-USOIA-006 | Histórico das mudanças de parâmetro e volta ao valor anterior | admin, mcp, agente | `QRY-AdminListAssistantSettingChanges` | RNF-CUSTOS-006, RNF-AGENTE-CUSTOS-001, RNF-ADMIN-SEG-005 | ADR-0061 | 7 UsoDoAssistente |
| RF-BKO-USOIA-007 | Pausar e retomar o assistente de uma pessoa ou de uma família | admin, mcp, agente | `QRY-AdminListAssistantControls`, `CMD-AdminSuspendAssistant`, `CMD-AdminResumeAssistant` | RNF-AGENTE-SEG-017, RNF-AGENTE-SEG-018, RNF-ADMIN-SEG-005 | ADR-0072, ADR-0061 | 4 FichaFamilia, 7 UsoDoAssistente |
| RF-BKO-USOIA-008 | Exigir confirmação a mais numa ferramenta do assistente | admin, mcp, agente | `QRY-AdminListAssistantControls`, `CMD-AdminSetToolConfirmationOverride`, `CMD-AdminRemoveToolConfirmationOverride` | RNF-AGENTE-SEG-019, RNF-AGENTE-QUAL-005, RNF-ADMIN-SEG-005 | ADR-0072, ADR-0061 | 7 UsoDoAssistente |
| RF-BKO-AUDIT-001 | Registrar leituras e ações de todos os canais | admin, mcp, id-fam, ali, sau | todas as operações do catálogo administrativo (ex.: `QRY-AdminGetFamily`, `CMD-AdminBlockUser`); `QRY-AdminSearchAuditLog` | RNF-OBS-007, RNF-PRIV-013 | ADR-0010, ADR-0014, ADR-0061 | 8 Trilha |
| RF-BKO-AUDIT-002 | Consultar a trilha | admin, bko | `QRY-AdminSearchAuditLog`, `CMD-AdminExportAuditLog` | RNF-OBS-007, RNF-PRIV-013 | ADR-0010, ADR-0014, ADR-0061 | 8 Trilha |
| RF-BKO-AUDIT-003 | Trilha imutável e com retenção definida | admin, mcp, id-fam, ali, sau | `QRY-AdminSearchAuditLog`, `CMD-AdminExportAuditLog` | RNF-OBS-007, RNF-PRIV-013 | ADR-0010, ADR-0014, ADR-0061 | 8 Trilha |

#### Acesso ao MCP de membros (`acesso-mcp-de-membros`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-BKO-MCPMEM-001 | Liberar o MCP para um membro | admin, mcp, id-fam | `QRY-AdminListMemberMcpAccess`, `CMD-AdminGrantMemberMcpAccess` | RNF-MCPMEM-SEG-001, RNF-ADMIN-SEG-005 | ADR-0084, ADR-0061 | 3 FichaUsuario |
| RF-BKO-MCPMEM-002 | Retirar o MCP de um membro | admin, mcp, id-fam | `CMD-AdminGrantMemberMcpAccess`, `CMD-AdminRevokeMemberMcpAccess` | RNF-MCPMEM-SEG-001, RNF-ADMIN-SEG-005 | ADR-0084, ADR-0061 | 3 FichaUsuario |
| RF-BKO-MCPMEM-003 | Ver quem tem acesso ao MCP | admin, mcp, id-fam | `QRY-AdminListMemberMcpAccess` | RNF-MCPMEM-SEG-001, RNF-ADMIN-SEG-005 | ADR-0084, ADR-0061 | 7 UsoDoAssistente |

### 1.6 Landing page (`RF-LND-*`)

Módulo [`06-landing-page`](../../01-requisitos-funcionais/06-landing-page/README.md), aprovado na revisão r01 de 2026-12-08 (`conteudo-legal` em retrabalho; rotas e URLs em inglês, `RNF-I18N-010`). A landing é pública e sem login: **nenhuma linha tem ferramenta do assistente** e quase nenhuma tem contrato (a única chamada à API da landing é `QRY-GetInvitePreview`, da página de convite, que pertence a `RF-IDF-CONVITE-004`). Tela: nome da pasta em `05-design/telas/3-aprovado/landing-page/<Tela>/`. A lista de espera é o modo em que a landing é lançada (PQ-009 e PQ-232 decididas em 2026-12-08; inscrição sem data de vencimento; aviso de lançamento é requisito futuro, PQ-238): os contratos estão no [`catalogo-lista-de-espera.md`](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md) e no [ADR-0037](../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md) (aprovado), com schemas em `codigo/contratos/waitlist/`.

#### Página inicial (`pagina-inicial`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-LND-INICIO-001 | Cabeçalho: logotipo, navegação, idioma e "Entrar" | land, web | — | RNF-LANDING-USAB-001, RNF-LANDING-I18N-001 | ADR-0003 | LandingInicio (cabeçalho em todas) |
| RF-LND-INICIO-002 | Proposta de valor e chamada principal (hero) | land | — | RNF-LANDING-DESEMP-001, RNF-LANDING-DESEMP-002 | ADR-0004, ADR-0027 | LandingInicio |
| RF-LND-INICIO-003 | Obter o app conforme o dispositivo | land, web | — | RNF-LANDING-USAB-001 | ADR-0003 | LandingInicio |
| RF-LND-INICIO-004 | Como funciona em 3 passos | land | — | RNF-LANDING-SEO-001 | n/a (decidido em 2026-12-11, _ligacoes-adr r01) | LandingInicio |
| RF-LND-INICIO-005 | Módulos do produto | land | — | RNF-LANDING-SEO-001 | n/a (decidido em 2026-12-11, _ligacoes-adr r01) | LandingInicio |
| RF-LND-INICIO-006 | Destaque do assistente AI Native | land | — | RNF-LANDING-SEO-001 | ADR-0017 | LandingInicio |
| RF-LND-INICIO-007 | Privacidade e dependentes | land | — | RNF-PRIV-011, RNF-PRIV-016 | n/a (decidido em 2026-12-11, _ligacoes-adr r01) | LandingInicio |
| RF-LND-INICIO-008 | Em breve: módulos futuros | land | — | RNF-LANDING-SEO-001 | n/a (decidido em 2026-12-11, _ligacoes-adr r01) | LandingInicio |
| RF-LND-INICIO-009 | Perguntas frequentes | land | — | RNF-LANDING-DESEMP-002, RNF-LANDING-USAB-001 | n/a (decidido em 2026-12-11, _ligacoes-adr r01) | LandingInicio |
| RF-LND-INICIO-010 | Chamada final | land | — | RNF-LANDING-USAB-001 | ADR-0013 | LandingInicio |
| RF-LND-INICIO-011 | Rodapé | land | — | RNF-PRIV-011, RNF-PRIV-014 | ADR-0012, ADR-0003 | LandingInicio (rodapé em todas) |

#### Recursos (`recursos`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-LND-RECURSOS-001 | Página de recursos com seções por módulo | land | — | RNF-LANDING-SEO-001, RNF-LANDING-DESEMP-001 | ADR-0032 | LandingRecursos |
| RF-LND-RECURSOS-002 | Seção Família e convites | land | — | RNF-LANDING-SEO-001 | n/a (decidido em 2026-12-11, _ligacoes-adr r01) | LandingRecursos |
| RF-LND-RECURSOS-003 | Seção Alimentação | land | — | RNF-LANDING-SEO-001 | n/a (decidido em 2026-12-11, _ligacoes-adr r01) | LandingRecursos |
| RF-LND-RECURSOS-004 | Seção Saúde e exercícios | land | — | RNF-LANDING-SEO-001 | n/a (decidido em 2026-12-11, _ligacoes-adr r01) | LandingRecursos |
| RF-LND-RECURSOS-005 | Seção Assistente | land | — | RNF-LANDING-SEO-001 | ADR-0017 | LandingRecursos |
| RF-LND-RECURSOS-006 | Chamada para obter o app no fim da página | land, web | — | RNF-LANDING-USAB-001 | ADR-0013 | LandingRecursos |

#### Conteúdo legal (`conteudo-legal`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-LND-LEGAL-001 | Política de privacidade pública | land, and, ios, web | — | RNF-PRIV-011, RNF-PRIV-015, RNF-LANDING-SEO-001 | ADR-0021, ADR-0003 | LandingPrivacidade |
| RF-LND-LEGAL-002 | Termos de uso públicos | land, and, ios, web | — | RNF-PRIV-011 | ADR-0021, ADR-0003 | LandingPrivacidade (modelo) |
| RF-LND-LEGAL-003 | Versão e data de vigência dos textos legais | land, id-fam | — | RNF-PRIV-011, RNF-I18N-003 | ADR-0021, ADR-0018 | LandingPrivacidade |
| RF-LND-LEGAL-004 | Página pública de exclusão de conta | land, web | — (exclusão por CMD-DeleteUserAccount no web-app, RF-IDF-AUTH-010) | RNF-PRIV-006, RNF-PRIV-012 | ADR-0015 | LandingExcluirConta |
| RF-LND-LEGAL-005 | Endereços legais estáveis para apps e lojas | land, and, ios, web | — | RNF-PRIV-011, RNF-LANDING-COMPAT-001, RNF-I18N-010 | ADR-0003 | n/p |

#### Consentimento de cookies (`consentimento-de-cookies`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-LND-COOKIES-001 | Aviso de cookies na primeira visita | land | — | RNF-PRIV-014, RNF-LANDING-PRIV-001 | ADR-0012 | LandingInicio (estado aviso) |
| RF-LND-COOKIES-002 | Aceitar ou recusar com o mesmo esforço | land | — | RNF-PRIV-014 | ADR-0012 | LandingInicio (estado aviso) |
| RF-LND-COOKIES-003 | Medição só depois do consentimento | land | — | RNF-OBS-009, RNF-PRIV-008, RNF-LANDING-PRIV-001, RNF-LANDING-MANUT-001 | ADR-0012, ADR-0014, ADR-0023 | LandingInicio (estado recusado) |
| RF-LND-COOKIES-004 | Rever a escolha pelo rodapé | land | — | RNF-PRIV-014 | ADR-0012 | LandingInicio (painel de preferências) |
| RF-LND-COOKIES-005 | Escolha lembrada e renovada | land, web | — | RNF-PRIV-014 | ADR-0012 | LandingInicio (estado preferencias) |
| RF-LND-COOKIES-006 | Landing completa sem consentimento | land | — | RNF-PRIV-014, RNF-LANDING-ESCAL-001 | ADR-0012, ADR-0021 | LandingInicio (estado recusado) |

#### Idioma e região (`idioma-e-regiao`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-LND-IDIOMA-001 | Todo o conteúdo em en-US e pt-BR | land | — | RNF-I18N-001, RNF-LANDING-I18N-001 | ADR-0021, ADR-0003 | todas |
| RF-LND-IDIOMA-002 | Idioma da primeira visita | land | — | RNF-LANDING-I18N-001 | ADR-0003 | LandingInicio (estado sugestao-idioma) |
| RF-LND-IDIOMA-003 | Trocar o idioma na mesma página | land | — | RNF-LANDING-I18N-001 | ADR-0003 | todas (cabeçalho e rodapé) |
| RF-LND-IDIOMA-004 | Endereço por idioma e indicação aos buscadores | land | — | RNF-LANDING-I18N-001, RNF-LANDING-SEO-001, RNF-I18N-010 | ADR-0003 | LandingInicio |
| RF-LND-IDIOMA-005 | Idioma levado ao app | land, web | — | RNF-I18N-001 | ADR-0003, ADR-0032 | LandingInicio |
| RF-LND-IDIOMA-006 | Selos das lojas e formatos por idioma | land | — | RNF-I18N-003 | n/a (decidido em 2026-12-11, _ligacoes-adr r01) | LandingInicio, LandingPrivacidade |

#### Lista de espera (`lista-de-espera`, hipótese)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-LND-ESPERA-001 | Modo lista de espera no lugar dos selos das lojas | land | — | RNF-LANDING-ESCAL-001 | ADR-0013 | LandingInicio (estado lista de espera) |
| RF-LND-ESPERA-002 | Inscrever o e-mail | land, espera | CMD-JoinWaitlist, EVT-WaitlistSignupRequested (catálogo `servico-lista-de-espera`) | RNF-PRIV-004, RNF-LANDING-PRIV-001 | ADR-0037 | LandingInicio (estado lista de espera) |
| RF-LND-ESPERA-003 | Informar o uso do e-mail e registrar o consentimento | land, espera | CMD-JoinWaitlist, CMD-ConfirmWaitlistEmail, EVT-WaitlistSignupConfirmed | RNF-PRIV-001, RNF-PRIV-004, RNF-PRIV-016 | ADR-0037 | LandingInicio (estado lista de espera) |
| RF-LND-ESPERA-004 | Confirmar o e-mail | land, espera | CMD-ConfirmWaitlistEmail, EVT-WaitlistSignupRequested, EVT-WaitlistSignupConfirmed | RNF-PRIV-004 | ADR-0037 | LandingListaDeEspera |
| RF-LND-ESPERA-005 | Sair da lista | land, espera | CMD-LeaveWaitlist, EVT-WaitlistEntryRemoved | RNF-PRIV-006 | ADR-0037 | LandingListaDeEspera |
| RF-LND-ESPERA-006 | Fim do modo lista de espera e retenção da inscrição | land, espera | nenhum (aviso de lançamento e contratos `*LaunchNotice*` reservados para requisito futuro, PQ-238) | RNF-PRIV-007 | ADR-0037 | n/p |

#### Página não encontrada (`pagina-nao-encontrada`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-LND-INEXISTENTE-001 | Página 404 própria com caminhos de volta | land | — | RNF-LANDING-COMPAT-001, RNF-LANDING-SEO-001 | ADR-0003 | Landing404 |
| RF-LND-INEXISTENTE-002 | Endereços reservados não usam o 404 da landing | land, web | QRY-GetInvitePreview (na página de convite, RF-IDF-CONVITE-004) | RNF-LANDING-COMPAT-001 | ADR-0003, ADR-0023 | Landing404 |

### 1.7 Início (`RF-INI-*`)

O Início não tem contrato próprio: cada cartão usa as consultas do módulo dono, e as preferências do membro (dispensas e atalhos) usam `CMD-UpdateMyPreferences` e `QRY-GetMyPreferences` do serviço de identidade e família (ADR-0070, DEC-311). Tela: `Inicio` (`05-design/telas/3-aprovado/inicio/Inicio`, aprovada na rodada 07 r06) e, para a escolha dos atalhos, `NavegacaoPrincipal` (`personalizarAtalhos`, `atalhosLimite`).

#### Primeiros passos (`primeiros-passos`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-INI-PASSOS-001 | Sugerir os primeiros passos | apps | QRY-GetMyContext, QRY-ListFamilyMembers, QRY-SearchRecipes, QRY-ListWorkouts, QRY-ListConversations | RNF-USAB-010 | ADR-0042 | Inicio `inicio`, `familiaNova` |
| RF-INI-PASSOS-002 | Passo feito some da lista | apps | QRY-ListFamilyMembers, QRY-SearchRecipes, QRY-ListWorkouts, QRY-ListConversations | RNF-USAB-010 | ADR-0042 | Inicio `passoFeito` |
| RF-INI-PASSOS-003 | Dispensar os primeiros passos | apps | CMD-UpdateMyPreferences, QRY-GetMyPreferences | RNF-USAB-010 | ADR-0042, ADR-0070 | Inicio `familiaNova` |
| RF-INI-PASSOS-004 | Guia por módulo no Início | apps | QRY-ListFamilyMembers, QRY-ListConversations, QRY-GetHomeNutritionSummary, QRY-GetHomeHealthSummary | RNF-USAB-010 | ADR-0042 | InicioPainel `vazio`, `guiaAlimentacao`, `guiaSaude` |

#### Painel da família (`painel-da-familia`)

Proposta da rodada r09 do 07 (INI-01 e INI-02). O painel lê duas consultas agregadas, uma por serviço dono (`QRY-GetHomeNutritionSummary` e `QRY-GetHomeHealthSummary`), propostas na rodada r11 (INI-P-20).

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-INI-PAINEL-001 | Painel em três formatos | apps | — | RNF-USAB-010 | ADR-0042 | InicioPainel `andamento` (`?size=`) |
| RF-INI-PAINEL-002 | Diário da família | apps | QRY-GetHomeNutritionSummary, QRY-ListFamilyMembers | RNF-USAB-010 | ADR-0042 | InicioPainel `vazio`, `andamento`, `feito` |
| RF-INI-PAINEL-003 | Cardápio de hoje | apps | QRY-GetWeeklyMenu | RNF-USAB-010 | ADR-0042 | InicioPainel `vazio`, `andamento` |
| RF-INI-PAINEL-004 | Treino de hoje | apps | QRY-GetHomeHealthSummary, QRY-GetActiveWorkoutSession, QRY-ListFamilyMembers | RNF-USAB-010 | ADR-0042 | InicioPainel `andamento`, `treinoEmAndamento`, `feito` |
| RF-INI-PAINEL-005 | Semana de treinos | apps | QRY-GetHomeHealthSummary, QRY-ListFamilyMembers | RNF-USAB-010 | ADR-0042 | InicioPainel `andamento`, `guiaSaude` |
| RF-INI-PAINEL-006 | Objetivos | apps | QRY-GetHomeHealthSummary, QRY-ListFamilyMembers | RNF-USAB-010 | ADR-0042 | InicioPainel `vazio`, `andamento` |
| RF-INI-PAINEL-007 | Dia completo | apps | QRY-GetHomeNutritionSummary, QRY-GetHomeHealthSummary | RNF-USAB-010 | ADR-0042 | InicioPainel `andamento`, `feito`, `erroSaude` |
| RF-INI-PAINEL-008 | Sequência | apps | QRY-GetHomeNutritionSummary, QRY-GetHomeHealthSummary, QRY-GetMyPreferences, CMD-UpdateMyPreferences | RNF-USAB-010 | ADR-0042 | InicioPainel `andamento`, `feito`, `sequenciaZerada`, `erroSaude` |
| RF-INI-PAINEL-009 | Estados vazio, em andamento e feito | apps | — | RNF-USAB-010 | ADR-0042 | InicioPainel `vazio`, `andamento`, `feito` |
| RF-INI-PAINEL-010 | Todos os membros visíveis | apps | QRY-ListFamilyMembers | RNF-USAB-010 | ADR-0042 | InicioPainel `andamento` |
| RF-INI-PAINEL-011 | Resumo do dia de quem está usando | apps | QRY-GetHomeNutritionSummary | RNF-USAB-010 | ADR-0042 | InicioPainel `andamento`, `acimaDaMeta` |
| RF-INI-PAINEL-012 | Widget Cardápio da semana | apps | QRY-GetWeeklyMenu, QRY-GetHomeNutritionSummary | RNF-USAB-010 | ADR-0042 | InicioPainel `vazio`, `andamento` |

#### Resumo do dia (`resumo-do-dia`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-INI-RESUMO-001 | Saudação com o nome e a data | apps | QRY-GetMyContext | RNF-I18N-010 | ADR-0042, ADR-0015 | Inicio `inicio` |
| RF-INI-RESUMO-002 | Pilha de avisos que pedem ação | apps | QRY-ListPendingInvites, QRY-GetWeeklyMenu, CMD-UpdateMyPreferences, QRY-GetMyPreferences | RNF-USAB-011 | ADR-0042, ADR-0070 | Inicio `inicio`, `avisoDispensado`, `nadaPendente` |
| RF-INI-RESUMO-003 | Próxima refeição da família | apps | QRY-GetWeeklyMenu | RNF-DESEMP-001 | ADR-0042 | Inicio `inicio`, `lancheDaNoite` |
| RF-INI-RESUMO-004 | Próximo treino de quem está usando | apps | QRY-GetWorkoutPlan | RNF-DESEMP-001 | ADR-0042 | Inicio `inicio`, `erroTreino` |
| RF-INI-RESUMO-005 | Atalho para o assistente | apps | — | RNF-USAB-012 | n/a (decidido em 2026-12-11, _ligacoes-adr r01) | Inicio `inicio` |
| RF-INI-RESUMO-006 | Sem módulos "em breve" no app | apps | — | — | n/a (decidido em 2026-12-11, _ligacoes-adr r01) | Inicio `inicio` |
| RF-INI-RESUMO-007 | Carregamento, erro e sem conexão | apps | — | RNF-USAB-011, RNF-DISP-007 | ADR-0042 | Inicio `carregando`, `erroTreino`, `semConexao`, `acaoSemConexao` |
| RF-INI-RESUMO-008 | Layout por tamanho de tela | apps | — | RNF-USAB-007, RNF-COMPAT-004 | ADR-0028 | Inicio `inicio` (`?size=`) |

#### Atalhos (`atalhos`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-INI-ATALHO-001 | Atalhos no Início | apps | QRY-GetMyPreferences | RNF-USAB-010 | ADR-0042, ADR-0070 | Inicio `comAtalhos` |
| RF-INI-ATALHO-002 | Escolher os atalhos junto com a navegação | apps | CMD-UpdateMyPreferences, QRY-GetMyPreferences | RNF-USAB-010 | ADR-0042, ADR-0070 | NavegacaoPrincipal `personalizarAtalhos`, `atalhosLimite` |
| RF-INI-ATALHO-003 | Atalhos padrão | apps | CMD-UpdateMyPreferences, QRY-GetMyPreferences | RNF-USAB-010 | ADR-0042, ADR-0070 | Inicio `inicio`; NavegacaoPrincipal `personalizarAtalhos` |

### 1.8 Tarefas e calendário (`RF-TAR-*`)

Requisitos aprovados em 2026-12-24 e telas aprovadas na r04 e na r05 ([índice](../../05-design/telas/tarefas-e-calendario.md)). Contratos em [`catalogo-tarefas-e-calendario.md`](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md), com schemas em `codigo/contratos/planner` e `codigo/contratos/notifications` (proposto).

#### Quadro de tarefas (`quadro-de-tarefas`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-TAR-QUADRO-001 | Ver o dia de cada membro | apps, tar | QRY-GetTaskBoard | RNF-DESEMP-010, RNF-USAB-008 | ADR-0086, ADR-0087, ADR-0042 | QuadroTarefas `hoje`, `membro`, `parteEscondida`, `vazio` |
| RF-TAR-QUADRO-002 | Navegar entre dias e ver a semana | apps, tar | QRY-GetTaskBoard | RNF-DESEMP-010, RNF-I18N-003 | ADR-0087, ADR-0042 | QuadroTarefas `amanha`, `ontem`, `semana` |
| RF-TAR-QUADRO-003 | Filtrar o quadro | apps | QRY-GetTaskBoard | RNF-USAB-011 | ADR-0042 | QuadroTarefas `filtro`, `filtrado` |
| RF-TAR-QUADRO-004 | Buscar uma tarefa | apps, tar | QRY-SearchTasks | RNF-DESEMP-001 | ADR-0087 | QuadroTarefas `busca`, `buscaVazia` |
| RF-TAR-QUADRO-005 | Marcar e desmarcar como feita | apps, tar | CMD-CompleteTaskOccurrence, CMD-ReopenTaskOccurrence, EVT-TaskOccurrenceCompleted, EVT-TaskOccurrenceReopened | RNF-USAB-014, RNF-CQRS-CONS-002, RNF-CQRS-DISP-001 | ADR-0087, ADR-0078, ADR-0042 | QuadroTarefas `marcada`, `acoesDia`, `marcarSemConexao` |
| RF-TAR-QUADRO-006 | Pular uma vez | apps, tar | CMD-SkipTaskOccurrence, CMD-UnskipTaskOccurrence, EVT-TaskOccurrenceSkipped, EVT-TaskOccurrenceUnskipped | RNF-USAB-011 | ADR-0087 | QuadroTarefas `acoes`, `acoesUnica`, `pulada`, `acoesPulada` |
| RF-TAR-QUADRO-007 | Editar uma tarefa | apps, tar | CMD-UpdateTask, QRY-GetTask, EVT-TaskUpdated | RNF-CQRS-DISP-001 | ADR-0087 | QuadroTarefas `acoes`; FormularioTarefa `editar`, `alcance`, `alcanceMembros`, `excluidaPorOutro` |
| RF-TAR-QUADRO-008 | Excluir uma tarefa | apps, tar | CMD-DeleteTask, EVT-TaskDeleted | RNF-USAB-011 | ADR-0087 | QuadroTarefas `acoes`, `excluir`, `excluirTudo`, `excluida` |
| RF-TAR-QUADRO-009 | O quadro do dependente com conta | apps, tar | QRY-GetTaskBoard, CMD-CompleteTaskOccurrence | RNF-PRIV-003, RNF-CQRS-SEG-001 | ADR-0015, ADR-0086 | QuadroTarefas `dependente`, `dependenteAcoes` |
| RF-TAR-QUADRO-010 | Comemorar ao concluir todas as tarefas | apps, tar | CMD-CompleteTaskOccurrence, EVT-TaskDayCompleted | RNF-USAB-014 | ADR-0086, ADR-0087 | QuadroTarefas `comemoracao`, `semMovimento` |

#### Rotinas (`rotinas`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-TAR-ROTINA-001 | Criar uma rotina | apps, tar | CMD-CreateRoutine, EVT-TaskCreated | RNF-USAB-013, RNF-CQRS-DISP-001 | ADR-0086, ADR-0087 | FormularioTarefa `rotina`, `rotinaPreenchida`, `rotinaErros` |
| RF-TAR-ROTINA-002 | Rotina não feita passa em branco | apps, tar | QRY-GetTaskBoard | RNF-I18N-011 | ADR-0087 | QuadroTarefas `ontem` |
| RF-TAR-ROTINA-003 | A mesma rotina para vários membros | apps, tar | CMD-CreateRoutine, CMD-CompleteTaskOccurrence | RNF-USAB-010 | ADR-0087 | FormularioTarefa `rotinaPreenchida` |

#### Tarefas domesticas (`tarefas-domesticas`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-TAR-CHORE-001 | Criar uma tarefa doméstica | apps, tar | CMD-CreateChore, EVT-TaskCreated | RNF-USAB-013, RNF-CQRS-DISP-001 | ADR-0086, ADR-0087 | FormularioTarefa `domestica`, `semData`, `repetirData`, `domesticaErros` |
| RF-TAR-CHORE-002 | Tarefa doméstica fica pendente até ser feita | apps, tar | QRY-GetTaskBoard, CMD-CompleteTaskOccurrence | RNF-I18N-011, RNF-USAB-008 | ADR-0087 | QuadroTarefas `hoje` |
| RF-TAR-CHORE-003 | O novo ciclo encerra a pendência anterior | apps, tar | QRY-GetTaskBoard | RNF-I18N-011 | ADR-0087 | QuadroTarefas `novoCiclo` |
| RF-TAR-CHORE-004 | Repetir a partir da conclusão | apps, tar | CMD-CreateChore, CMD-CompleteTaskOccurrence | RNF-I18N-011 | ADR-0087 | FormularioTarefa `repetirConclusao` |
| RF-TAR-CHORE-005 | Deixar livre para quem puder fazer | apps, tar | CMD-CreateChore, CMD-CompleteTaskOccurrence, CMD-ClaimTaskOccurrence, EVT-TaskOccurrenceClaimed | RNF-CQRS-CONS-002 | ADR-0087 | QuadroTarefas `livreFeita`, `quemFez`, `pega`, `jaPega`, `acoesLivre`, `acoesPega`; FormularioTarefa `livre` |
| RF-TAR-CHORE-006 | Dar a tarefa a mais de um membro | apps, tar | CMD-CreateChore, CMD-CompleteTaskOccurrence | RNF-USAB-010 | ADR-0087 | FormularioTarefa `cadaUm` |
| RF-TAR-CHORE-007 | Revezar entre membros | apps, tar | CMD-CreateChore, QRY-GetTaskBoard | RNF-USAB-010 | ADR-0087 | FormularioTarefa `revezar` |

#### Caixa de tarefas (`caixa-de-tarefas`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-TAR-MODELO-001 | Guardar uma tarefa na caixa de tarefas | apps, tar | CMD-SaveTaskTemplate, EVT-TaskTemplateSaved | RNF-CQRS-DISP-001 | ADR-0086 | FormularioTarefa `modeloRepetido`; CaixaTarefas `guardada` |
| RF-TAR-MODELO-002 | Criar uma tarefa a partir da caixa | apps, tar | QRY-ListTaskTemplates, CMD-CreateRoutine, CMD-CreateChore | RNF-USAB-010 | ADR-0086 | FormularioTarefa `doModelo`; CaixaTarefas `lista`, `vazia` |
| RF-TAR-MODELO-003 | Mudar e excluir modelos | apps, tar | CMD-UpdateTaskTemplate, CMD-DeleteTaskTemplate, EVT-TaskTemplateDeleted | RNF-USAB-011 | ADR-0086 | CaixaTarefas `acoes`, `editar`, `excluir` |

#### Estrelas e recompensas (`estrelas-e-recompensas`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-TAR-ESTRELA-001 | Dar estrelas a uma tarefa | apps, tar | CMD-CreateRoutine, CMD-CreateChore, CMD-UpdateTask | RNF-USAB-013 | ADR-0086, ADR-0090 | FormularioTarefa `mais` |
| RF-TAR-ESTRELA-002 | Ganhar estrelas ao concluir | apps, tar | CMD-CompleteTaskOccurrence, CMD-ReopenTaskOccurrence, EVT-StarsChanged | RNF-USAB-014 | ADR-0090 | Estrelas `negativo` |
| RF-TAR-ESTRELA-003 | Ver as estrelas de um membro | apps, tar | QRY-GetStars | RNF-PRIV-003, RNF-CQRS-SEG-001 | ADR-0090 | Estrelas `saldo`, `dependente` |
| RF-TAR-ESTRELA-004 | Cadastrar recompensas | apps, tar | CMD-SaveReward, CMD-DeleteReward, QRY-ListRewards, EVT-RewardSaved, EVT-RewardDeleted | RNF-USAB-013, RNF-USAB-011 | ADR-0090 | Recompensas `lista`, `nova`, `novaErros`, `excluir` |
| RF-TAR-ESTRELA-005 | Resgatar uma recompensa | apps, tar | CMD-RedeemReward, CMD-DecideRewardRequest, EVT-RewardRequested, EVT-RewardRedeemed, EVT-RewardRequestDeclined, EVT-StarsChanged, QRY-ListRewards | RNF-CQRS-DISP-001, RNF-CQRS-SEG-001 | ADR-0090 | Recompensas `lista`, `resgatar`, `saldoMudou`, `pedidos`, `dependente` |
| RF-TAR-ESTRELA-006 | Ajustar estrelas à mão | apps, tar | CMD-AdjustStars, EVT-StarsChanged | RNF-PRIV-017 | ADR-0090 | Estrelas `ajustar`, `ajustado` |

#### Habitos e cronometro (`habitos-e-cronometro`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-TAR-HABITO-001 | Ver o histórico de um hábito | apps, tar | QRY-GetHabitProgress | RNF-DESEMP-010, RNF-USAB-008 | ADR-0087, ADR-0090 | QuadroTarefas `acoesRotina`; Habito `mes`, `naoPrevistos` |
| RF-TAR-HABITO-002 | Sequência e recorde | apps, tar | QRY-GetHabitProgress | RNF-I18N-011 | ADR-0087, ADR-0090 | Habito `mes`, `hojePorFazer`, `recomeco` |
| RF-TAR-HABITO-003 | Dar uma duração à tarefa | apps, tar | CMD-CreateRoutine, CMD-CreateChore, CMD-UpdateTask | RNF-USAB-013 | ADR-0086 | FormularioTarefa `mais`; Cronometro `semDuracao` |
| RF-TAR-HABITO-004 | Usar o cronômetro | apps | CMD-CompleteTaskOccurrence | RNF-USAB-008, RNF-USAB-014 | ADR-0090 | Cronometro `pronto`, `contando`, `pausado`, `fim`, `semMovimento` |

#### Calendario da familia (`calendario-da-familia`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-TAR-CALENDARIO-001 | Ver o calendário da família | apps, tar | QRY-ListCalendarEntries, QRY-GetEvent | RNF-DESEMP-011, RNF-I18N-003, RNF-USAB-008 | ADR-0086, ADR-0087, ADR-0042 | Calendario `mes`, `mesDia`, `semana`, `agenda` |
| RF-TAR-CALENDARIO-002 | Criar um evento | apps, tar | CMD-CreateEvent, EVT-CalendarEventCreated | RNF-CQRS-DISP-001, RNF-USAB-013 | ADR-0086, ADR-0087 | FormularioEvento `novo`, `preenchido`, `diaInteiro`, `repetir`, `fimAntes`, `conflito` |
| RF-TAR-CALENDARIO-003 | Editar e excluir um evento | apps, tar | CMD-UpdateEvent, CMD-DeleteEvent, EVT-CalendarEventUpdated, EVT-CalendarEventDeleted | RNF-USAB-011 | ADR-0087 | Calendario `detalheConectada`, `excluir`; FormularioEvento `editar`, `alcance` |
| RF-TAR-CALENDARIO-004 | Filtrar o calendário | apps | QRY-ListCalendarEntries | RNF-USAB-011 | ADR-0042 | Calendario `filtro`, `filtrado` |
| RF-TAR-CALENDARIO-005 | Buscar no calendário | apps, tar | QRY-SearchCalendar | RNF-DESEMP-001 | ADR-0086 | Calendario `busca`, `buscaVazia` |
| RF-TAR-CALENDARIO-006 | Ver no calendário o que vem de outros módulos | apps, tar | QRY-ListCalendarEntries, QRY-GetWeeklyMenu, QRY-GetWorkoutPlan | RNF-PRIV-017, RNF-DESEMP-011 | ADR-0086, ADR-0042 | Calendario `filtro`, `camadas`, `camadaFalhou` |
| RF-TAR-CALENDARIO-007 | O calendário do dependente com conta | apps, tar | QRY-ListCalendarEntries | RNF-PRIV-003, RNF-CQRS-SEG-001 | ADR-0015, ADR-0086 | Calendario `dependente`, `dependenteEvento` |

#### Agendas externas (`agendas-externas`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-TAR-AGENDA-001 | Conectar uma conta do Google | apps, tar | CMD-StartCalendarConnection, CMD-FinishCalendarConnection, EVT-CalendarAccountConnected | RNF-SEG-021, RNF-PRIV-018 | ADR-0088 | AgendasConectadas `google`, `googleCancelado`, `escolher` |
| RF-TAR-AGENDA-002 | Assinar uma agenda por link | apps, tar | CMD-SubscribeCalendarLink, EVT-ExternalCalendarAdded | RNF-SEG-022, RNF-PRIV-018 | ADR-0088, ADR-0071 | AgendasConectadas `link`, `linkIcloud`, `linkOutlook`, `linkInvalido`, `linkRecusado` |
| RF-TAR-AGENDA-003 | Escolher agendas, donos e o que mostrar | apps, tar | CMD-UpdateExternalCalendar, QRY-ListCalendarConnections, EVT-ExternalCalendarUpdated | RNF-PRIV-018 | ADR-0088 | Calendario `ocupado`; AgendasConectadas `lista`, `agenda`, `agendaLink`, `outroAdulto` |
| RF-TAR-AGENDA-004 | Manter as agendas atualizadas | apps, tar | CMD-RefreshExternalCalendar, QRY-ListCalendarConnections, EVT-ExternalCalendarSynced | RNF-DISP-011, RNF-DISP-005 | ADR-0088 | Calendario `atualizado`; AgendasConectadas `lista` |
| RF-TAR-AGENDA-005 | Avisar e reconectar quando a conexão cai | apps, tar | QRY-ListCalendarConnections, CMD-StartCalendarConnection, CMD-FinishCalendarConnection, EVT-CalendarConnectionBroken, CMD-SubscribeCalendarLink | RNF-DISP-011 | ADR-0088 | Calendario `conexaoComProblema`; AgendasConectadas `problema`, `linkParado` |
| RF-TAR-AGENDA-006 | Desconectar uma agenda ou conta | apps, tar | CMD-DisconnectCalendarAccount, CMD-RemoveExternalCalendar, EVT-CalendarAccountDisconnected, EVT-ExternalCalendarRemoved | RNF-PRIV-018, RNF-PRIV-006 | ADR-0088 | AgendasConectadas `desconectar`, `agendaLink`, `tirarLink` |

#### Lembretes (`lembretes`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-TAR-LEMBRETE-001 | Ligar os lembretes no aparelho | and, ios, notif | CMD-RegisterDevice, CMD-UnregisterDevice, EVT-DeviceRegistered | RNF-PRIV-019, RNF-ANDROID-COMPAT-001 | ADR-0089 | Lembretes `oferta`, `negado` |
| RF-TAR-LEMBRETE-002 | Lembrar de uma tarefa doméstica com hora | apps, tar, notif | CMD-CreateChore, CMD-UpdateTask, EVT-ReminderScheduled, EVT-ReminderCancelled | RNF-DISP-010, RNF-I18N-011 | ADR-0089, ADR-0087 | Lembretes `notificacaoTarefa` |
| RF-TAR-LEMBRETE-003 | Lembrar de um evento | apps, tar, notif | CMD-CreateEvent, CMD-UpdateEvent, EVT-ReminderScheduled, EVT-ReminderCancelled | RNF-DISP-010, RNF-I18N-011 | ADR-0089, ADR-0088 | FormularioEvento `lembretes`; Lembretes `notificacaoEvento` |
| RF-TAR-LEMBRETE-004 | Abrir o item pelo lembrete | and, ios, notif | QRY-GetTask, QRY-GetEvent | RNF-PRIV-019 | ADR-0089, ADR-0040 | QuadroTarefas `naoExiste`; Calendario `naoExiste`; Lembretes `esconder`, `notificacaoEscondida` |
| RF-TAR-LEMBRETE-005 | Escolher quais lembretes receber | apps, notif | QRY-GetReminderPreferences, CMD-UpdateReminderPreferences | RNF-USAB-011 | ADR-0089, ADR-0070 | Lembretes `preferencias`, `semTarefas` |

### 1.9 Onboarding (`RF-ONB-*`)

Requisitos aprovados em 2026-12-24 (r01, DEC-1373). Sem contratos: nada passa pelos serviços (ADR-0091).

#### Apresentação dos módulos (`apresentacao-dos-modulos`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-ONB-MODULOS-001 | Ver a apresentação na primeira abertura | apps | — | RNF-USAB-015, RNF-DESEMP-005 | ADR-0091 | ApresentacaoModulos `boasVindas`, `familia`, `alimentacao`, `saude`, `tarefas`, `assistente` |
| RF-ONB-MODULOS-002 | Avançar e voltar entre as páginas | apps | — | RNF-USAB-009 | ADR-0091 | ApresentacaoModulos `boasVindas`, `alimentacao`, `assistente` |
| RF-ONB-MODULOS-003 | Pular a apresentação | apps | — | RNF-USAB-015 | ADR-0091 | ApresentacaoModulos `boasVindas`, `assistente` |
| RF-ONB-MODULOS-004 | Ver a animação de cada módulo | apps | — | RNF-USAB-008, RNF-DESEMP-007 | ADR-0091 | ApresentacaoModulos `alimentacao`, `movimentoReduzido` |
| RF-ONB-MODULOS-005 | Usar em qualquer tela e com leitor de tela | apps | — | RNF-USAB-005, RNF-USAB-006, RNF-USAB-007 | ADR-0091 | ApresentacaoModulos `letraGrande` e `?size=` |
| RF-ONB-MODULOS-006 | Ver a apresentação de novo | apps | — | RNF-USAB-015 | ADR-0091 | ApresentacaoModulos `boasVindas` |
| RF-ONB-MODULOS-007 | Não interromper o que a pessoa foi fazer | apps | — | RNF-USAB-015 | ADR-0091 | n/p |

#### Novidades (`novidades`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-ONB-NOVIDADE-001 | Ver só o módulo que mudou | apps | — | RNF-USAB-015 | ADR-0091 | ApresentacaoModulos `novidade`, `novidades` |
| RF-ONB-NOVIDADE-002 | Conhecer um módulo novo | apps | — | RNF-USAB-015 | ADR-0091 | ApresentacaoModulos `moduloNovo` |
| RF-ONB-NOVIDADE-003 | Juntar as novidades de quem ficou versões sem atualizar | apps | — | RNF-USAB-015 | ADR-0091 | ApresentacaoModulos `acumuladas` |

#### Registro no aparelho (`registro-no-aparelho`)

| RF | Título | Componentes | Contratos | RNF | ADR | Tela |
|---|---|---|---|---|---|---|
| RF-ONB-REGISTRO-001 | Gravar no aparelho o que foi visto | apps | — | RNF-USAB-015 | ADR-0091 | n/p |
| RF-ONB-REGISTRO-002 | Ver de novo ao reinstalar ou entrar por outro canal | apps | — | RNF-USAB-015 | ADR-0091 | ApresentacaoModulos `boasVindas` |
| RF-ONB-REGISTRO-003 | Continuar de onde parou | apps | — | RNF-USAB-015 | ADR-0091 | ApresentacaoModulos `continuar` |

## 2. RNF de sistema → forma de verificação → ferramenta/pipeline

Fonte das metas: [`02-requisitos-nao-funcionais/01-sistema`](../../02-requisitos-nao-funcionais/01-sistema/README.md). Estágios do pipeline: **PR** (a cada pull request), **dev** (após deploy em `dev.my-family-pal.com`), **prod** (sintético/monitoramento contínuo), **agendado**, **release** (por versão de loja), **manual**. Ferramentas marcadas `(proposta)` ainda não foram decididas em ADR.

| RNF | Resumo da meta | Forma de verificação | Ferramenta / pipeline |
|---|---|---|---|
| RNF-ESCAL-001/006 | Back-end stateless; leitura escala separada da escrita | Revisão de arquitetura; réplicas múltiplas | Revisão de PR + teste de carga (k6, proposta) em dev |
| RNF-ESCAL-002 | Escala a zero | Inspeção da IaC | `cdk-nag` + política em PR |
| RNF-ESCAL-003/005 | Crescimento 10x sem intervenção; throttling | Teste de carga | k6 em dev, agendado |
| RNF-ESCAL-004 | Quotas monitoradas | Alarmes de quota | CloudWatch alarms (IaC) em dev/prod |
| RNF-ESCAL-007 / RNF-MANUT-002 | Ambiente é parâmetro | Criar ambiente efêmero | Workflow de CI (`cdk deploy` com `env` novo) agendado |
| RNF-OBS-001 | Logs JSON padronizados | Teste de esquema de log | Teste unitário/PR do logger pino configurado pelo `@mfp/service-kit` (campos obrigatórios, redação, `actor_hash`/`family_hash`; ADR-0033) |
| RNF-OBS-002 | Trace ponta a ponta | Trace sintético | CloudWatch Synthetics + X-Ray em dev/prod |
| RNF-OBS-003 | Sem PII/saúde em telemetria | Testes de redação; varredura de logs | PR + varredura agendada (Logs Insights) |
| RNF-OBS-004/005/008 | Métricas, alertas, retenção | Painel e alarmes em IaC; revisão trimestral | `cdk-nag`/snapshot PR; revisão manual |
| RNF-OBS-006 | Crash nos clientes | Painel de estabilidade | Crashlytics, release |
| RNF-OBS-007 | Auditoria separada | Verificação de configuração | AWS Config + revisão PR |
| RNF-COMPAT-001 | Android 11+ | Emulador API 30 e atual | **Local** com Gradle Managed Devices, evidência no PR (ADR-0036); CI só build e testes JVM |
| RNF-COMPAT-002 | iOS 26+ | Simulador | **Local** no Mac (MCP do Xcode ou `xcodebuild test`), evidência no PR (ADR-0036); fora da CI |
| RNF-COMPAT-003 | Navegadores evergreen | E2E Chromium/Firefox/WebKit | Playwright em dev |
| RNF-COMPAT-004 | Celular, tablet, dobrável | Screenshot por classe de tamanho | Android: Roborazzi na JVM (CI, proposta) + emulador de tablet/dobrável (local); iOS: simulador iPhone/iPad e previews (local); evidência no PR |
| RNF-COMPAT-005 | Contratos retrocompatíveis | Testes de contrato consumer-driven | PR (JSON Schema + versões anteriores) |
| RNF-COMPAT-006 | Orientação de atualização | Teste manual por release | Checklist de release |
| RNF-CUSTOS-001 | Custo ocioso ~zero | "Ambiente ocioso" 7 dias | Cost Explorer, mensal |
| RNF-CUSTOS-002/005 | Sem recurso de custo fixo; tags | Policy-as-code | `cdk-nag` + Aspects de tag em PR; AWS Config |
| RNF-CUSTOS-003/004 | Budgets e anomalia | Verificação em IaC; teste de disparo | PR + manual |
| RNF-CUSTOS-006 | Teto de LLM por família | Métrica de tokens; teste de limite | Teste de integração em dev; relatório mensal |
| RNF-CUSTOS-007/008 | Retenção/amostragem; custo por feature | IaC; revisão de PR | PR |
| RNF-DESEMP-001/002 | Latência query/command | Teste de carga e métricas | k6 em dev; p95 em dashboard prod |
| RNF-DESEMP-003 | Cold start <= 1,5 s | Métrica de init; sintético | Synthetics dev/prod |
| RNF-DESEMP-004 | Primeiro token <= 2,5 s p95 | Sintético; métrica própria | Sinal `SIN-IA-15` + Synthetics |
| RNF-DESEMP-005/007 | Start e fluidez nativos | Macrobenchmark / XCTest metrics | Local release (dispositivo de referência), evidência no PR de release |
| RNF-DESEMP-006 | Web rápida | RUM + Lighthouse CI | PR (Lighthouse CI) + CloudWatch RUM |
| RNF-DESEMP-008/009 | Cardápio e código de barras | Teste de carga/sintético | k6 em dev (quando existirem) |
| RNF-SEG-001/002/003 | Conta por ambiente; menor privilégio; sem chaves longas | Revisão de IaC; Access Analyzer; Config; SCP | `cdk-nag`, IAM Access Analyzer, AWS Config |
| RNF-SEG-004 | MFA de administradores | Auditoria periódica | Agendado (Cognito/IAM Identity Center) |
| RNF-SEG-005/010/011 | TLS, borda, cabeçalhos | Varredura TLS; teste de regras; teste de cabeçalhos | Teste automatizado em dev (curl/Playwright, ZAP proposta) |
| RNF-SEG-006 | Criptografia em repouso | AWS Config | Config rules |
| RNF-SEG-007 | Sem segredos no repositório | Varredura | gitleaks em PR |
| RNF-SEG-008 | Autenticação/autorização em toda requisição | Testes de autorização; revisão de contratos | Matriz papel x contrato em testes de integração (PR/dev) |
| RNF-SEG-009 | Tokens e sessões | Revisão e testes | PR + revisão |
| RNF-SEG-012 | Segurança no ciclo | SAST/dependências | CI (dependency scanning, CodeQL proposta) |
| RNF-SEG-013 | Auditoria na conta de segurança | AWS Config | Config |
| RNF-SEG-014 | Links de convite seguros | Teste funcional e de segurança | Integração em dev (entropia, expiração, uso único, enumeração) |
| RNF-SEG-015 | Backoffice restrito | Teste de autorização | E2E em dev |
| RNF-PRIV-001/004/007 | Inventário, minimização, retenção | Revisão por release; TTL | Checklist de release; teste de TTL em dev |
| RNF-PRIV-002/003 | Consentimento; dependentes | Teste funcional e de autorização | E2E em dev + revisão jurídica |
| RNF-PRIV-005/006 | Exportação; exclusão | Teste ponta a ponta de exclusão; backups | E2E em dev, semestral em prod |
| RNF-PRIV-008 | Sem saúde/chat em analytics ou treino de terceiros | Revisão de integrações | Manual por release |
| RNF-PRIV-009 | Residência de dados | Região única `us-east-1` (ADR-0002, PQ-067) | Revisão de IaC; SCP `region-allowlist`; `cdk synth` em PR |
| RNF-PRIV-010/011/012 | Incidente; política; DPO | Simulação anual; revisão; checklist | Manual |
| RNF-PRIV-013 | Backoffice mínimo e auditado | Revisão de logs de auditoria | Agendado |
| RNF-USAB-001/004/009 | WCAG 2.2 AA, alvos, teclado | axe/Lighthouse CI; lint de acessibilidade; auditoria em dispositivo | CI (axe-core, Android Lint a11y); local com evidência no PR (Accessibility Scanner, Accessibility Inspector/Audit, TalkBack, VoiceOver) |
| RNF-USAB-002/003 | Contraste e dark mode | Validação de tokens; screenshot por tema | Teste do gerador de tokens (ADR-0025) em PR; capturas por tema (CI na web e no Android JVM; local no iOS, evidência no PR) |
| RNF-USAB-005/006/008/012 | Fonte, leitor de tela, movimento, assistente | UI com escala máxima; auditoria manual | Local por PR que muda UI e por release, evidência no PR |
| RNF-USAB-007 | Tablet e foldable | Testes por classe de janela | Capturas na JVM (CI, Android) + emulador/simulador de tablet e dobrável (local, evidência no PR) |
| RNF-USAB-010/011 | Eficiência; mensagens | Teste de usabilidade com 5 famílias; revisão de conteúdo | Manual por release maior |
| RNF-DISP-001/002 | SLO de API e assistente | SLO em CloudWatch; sintético | Synthetics prod |
| RNF-DISP-003/004 | DR e backups | Exercício semestral de restauração | Manual agendado |
| RNF-DISP-005 | Falha de dependência externa | Fault injection | Teste de caos em dev |
| RNF-DISP-006 | Idempotência e DLQ | Teste de duplicidade e falha | Integração em dev |
| RNF-DISP-007/009 | Offline/rede ruim; status | Rede simulada; manual | Release |
| RNF-DISP-008 | Deploy sem indisponibilidade | Exercício de rollback | Pipeline (canário/alias) em dev |
| RNF-MANUT-001/003 | 100% IaC; ambientes reproduzíveis | Drift semanal; comparação de planos | `cdk diff` agendado |
| RNF-MANUT-004 | Deploy automatizado | Métricas do pipeline | GitHub Actions |
| RNF-MANUT-005 | Cobertura >= 70% no domínio dos serviços | Cobertura e lint | CI falha abaixo do limiar |
| RNF-MANUT-006 | Contratos versionados e testados | CI | Teste de contrato em PR |
| RNF-MANUT-007 | Dependências e vulnerabilidades | Varredura | Dependabot/Renovate + varredura agendada |
| RNF-MANUT-008/009 | Docs e runbooks; ciclo de vida de toggles | Revisão de PR; relatório mensal | PR; agendado |
| RNF-MANUT-010 | Regras de módulos e camadas | Teste de arquitetura por plataforma | PR: `./gradlew verifyArchitecture` (Android, CI), regras de `scripts/verify.sh` (iOS, CI em shell; build/test local), `pnpm -r lint` (frontends, CI), `pnpm -r test` (serviços, CI) — [`09-modulos-e-camadas` §4](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras) |
| RNF-MANUT-011 | Toolchain e dependências fixadas | Versões conferidas no início do job; instalação congelada | PR: `pnpm install --frozen-lockfile` (Node 26.14.0 do `.nvmrc`), Gradle wrapper, `.swift-version` |
| RNF-MANUT-012 | Política de atualização | Relatório da ferramenta de atualização | Agendado (Renovate ou Dependabot, a decidir) |
| RNF-MANUT-013 | Novo módulo sem tocar outros domínios | Revisão do PR de criação + teste de arquitetura | PR |
| RNF-COMPAT-007 | Runtime de produção na mesma major do toolchain | Conferência de versão no job e na IaC | PR (job) + revisão de IaC (`nodejs26.x` ou imagem) |
| RNF-COMPAT-008 | Shell e remotes do `web-app` implantados em momentos diferentes | Contrato de remote (`assertFeatureModule`) + E2E com remote de versão anterior | PR do remote/shell; dev |
| RNF-MANUT-014 | Verificação mobile local com evidência no PR; CI sem Mac nem emulador | Seção "Evidências" do template da aplicação | Revisão do PR (portão G1L); estrutura de `.github/workflows` (ADR-0036) |
| RNF-MANUT-015 | (HARD) Código em inglês: identificadores, arquivos, rotas, logs, comentários e commits | Revisão de PR (checklist do template); testes de rotas por app | PR |
| RNF-I18N-010 | (HARD) URLs, slugs e âncoras em inglês; en-US sem prefixo, pt-BR sob `/pt-br/` com os mesmos slugs | Teste de rotas do app (ex.: `codigo/apps/landing-page/tests/prerender.test.tsx`); auditoria de requisitos | PR (Vitest do app) |
| RNF-CUSTOS-009/010 | Orçamento `dev` US$ 40 e `prod` US$ 50; custos fixos aceitos listados | Budgets e lista de fixos em IaC | `cdk synth`/`cdk-nag` em PR; revisão mensal |
| RNF-CUSTOS-011 | Dashboard de custos | Painel versionado em IaC (camada 1) e visão do backoffice (camada 2) | Snapshot de IaC em PR; revisão mensal ([`07-devops/operacao`](../../07-devops/operacao/README.md)) |
| RNF-DESEMP-010/011 | Quadro e calendário <= 400 ms p95; marcação em <= 60 s nos outros aparelhos | Teste de carga e com dois clientes | k6 e teste de integração em dev |
| RNF-DISP-010 | Lembrete em até 60 s, sem repetir | Métrica própria e lembrete sintético | Alarme em IaC; sintético em dev |
| RNF-DISP-011 | Agendas de fora atualizadas e isoladas | Agenda de prova e provedor fora do ar | Integração em dev; Vitest no PR |
| RNF-I18N-011 | Dia certo em qualquer fuso | Testes por exemplos e propriedades | Vitest no PR |
| RNF-PRIV-018/019 | Conteúdo mínimo de agendas de fora e de notificações | Teste do que é gravado, apagado e enviado | Vitest no PR; inspeção em aparelho antes da loja |
| RNF-SEG-021/022 | Credenciais cifradas; busca de link sem alcançar a rede interna | Teste de contrato, varredura de log, endereços proibidos | Vitest no PR; varredura agendada |
| RNF-CUSTOS-012 | Custo por família dentro da estimativa | Medição por tag com carga simulada | Revisão mensal |
| RNF-USAB-014 | Marcar em um toque, acessível | Teste de interface e de acessibilidade | Testes de componente; auditoria manual |
| RNF-USAB-015 | Apresentação que se pula em um toque e não se repete | Teste de interface; conferência dos textos | Testes de componente; schema do artefato |

RNF por componente (`02-por-componente/`) seguem as mesmas ferramentas por tipo de componente; ver [`estrategia-de-testes`](../estrategia-de-testes/README.md) e, para o assistente, [`avaliacao-do-assistente`](../avaliacao-do-assistente/README.md).

## 3. Fundações de componente (iteração 06)

Uma linha por fundação de código. Os testes abaixo verificam a estrutura (camadas, regras de dependência, pacotes técnicos) e um fluxo de exemplo; **não** contam como cobertura dos RF da seção 1 até cobrirem os critérios de aceite. Comandos completos nas fichas de [`04-componentes`](../../04-componentes/README.md).

| Componente | Código | Fluxo de exemplo (RF / contrato) | Verificação da fundação | RNF de manutenibilidade | Estado em 2026-12-07 |
|---|---|---|---|---|---|
| `app-android` | `codigo/apps/app-android` | `:feature:family` lista membros (RF-IDF-FAMILIA-002 / `QRY-ListFamilyMembers`; adaptador HTTP + fake) | `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (CI Linux); execução no emulador é local | RNF-ANDROID-MANUT-001/002 | Verde (assemble dev/prod, 24 testes, arquitetura); app executado no emulador |
| `app-ios` | `codigo/apps/app-ios` | `MFPFeatureFamily` lista membros (RF-IDF-FAMILIA-002 / `QRY-ListFamilyMembers`; HTTP + fake) | `scripts/verify.sh`; `scripts/generate-project.sh` + `xcodebuild` (`MyFamilyPal-Dev`/`-Prod`, simulador) — **locais** no Mac; na CI só as regras (ADR-0036) | RNF-IOS-MANUT-001/002 | Verde (`swift test` em todos os pacotes; build Dev/Prod) |
| `web-app` | `codigo/apps/web-app` | Remote `family` lista membros (RF-IDF-FAMILIA-002 / `QRY-ListFamilyMembers`; DTO provisório) | `pnpm --filter "./apps/web-app/**" typecheck\|test\|lint\|build` | RNF-WEB-MANUT-001 | Verde (shell + 9 remotes; carregamento real em navegador headless) |
| `web-admin-app` | `codigo/apps/web-admin-app` | `users-families` busca famílias (era RF-BKO-USUARIO-001, hoje RF-BKO-VISAO-001 / `AdminSearchFamilies`, nome e DTO provisórios) | `pnpm --filter @mfp/web-admin-app typecheck\|test\|lint\|build` | RNF-ADMIN-MANUT-001 | Verde |
| `landing-page` | `codigo/apps/landing-page` | `invite-fallback` mostra a prévia do convite (RF-IDF-CONVITE-009 / `QRY-GetInvitePreview`) | `pnpm --filter @mfp/landing-page typecheck\|test\|lint\|build` | RNF-LANDING-MANUT-001 | Verde (JS inicial ~89 KB gzip) |
| `servicos-cqrs` | `codigo/servicos/servicos-cqrs/_template-servico`, `codigo/pacotes/service-kit` | Agregado genérico `Item` (`CreateItem` → outbox → projeção → `GetItem`/`ListItems`); sem RF | `pnpm typecheck`, `pnpm test`, `pnpm build` em cada lado e no `service-kit` | RNF-CQRS-MANUT-002 | Verde (template e kit; bundles executam); os três serviços ainda não foram gerados |
| `api-agente` | `codigo/servicos/api-agente` | — | — | RNF-AGENTE-MANUT-001 | Sem código |
| Pacotes web | `codigo/pacotes/web-*`, `codigo/pacotes/ui-web`, `codigo/contratos` | — (cabeçalhos HTTP, PKCE, config, telemetria sem PII, tema) | `pnpm -r typecheck`, `pnpm -r test` | RNF-MANUT-010/011 | Verde |

Validação combinada da integração: em `codigo/`, `pnpm install`, `pnpm -r typecheck`, `pnpm -r test` (194 testes em 22 pacotes), `pnpm -r lint` e `pnpm -r build`, todos com saída 0.

## Lacunas encontradas ao montar a matriz

- Resolvidas na revisão de 2026-12-07 (contratos propostos em `catalogo-identidade-familia.md`): `CMD-ConvertDependentToAdult` (`RF-IDF-MEMBRO-007`), `QRY-GetInviteShareLink` (`RF-IDF-CONVITE-006`; depende de guardar o token cifrado, pergunta 1 do catálogo), `CMD-RenewInvite` (`RF-IDF-CONVITE-008`) e `QRY-ListMyAssistantActions` (`RF-IA-LIMITES-008`, query do `api-agente`, não do serviço de identidade).
- `CMD-DeleteUserAccount` e `EVT-UserAccountDeleted` seguem **pendentes de RF** (`IDF-P-13` / `RNF-PRIV-006`); não têm linha na matriz até o RF existir.
- `servico-alimentacao`, `servico-saude` e a API administrativa do backoffice **não têm catálogo de contratos**: 76 linhas (`RF-ALI-*`, `RF-SAU-*`, `RF-BKO-*`) estão com `pendente (...)`. Ao escrever cada catálogo em `03-arquitetura/01-sistema/03-cqrs-e-eventos/`, substituir o placeholder pelos IDs `CMD-`/`QRY-`/`EVT-`.
- RFs marcados `[sugestão ...]` dependem de resposta do responsável à pergunta citada (ex.: `RF-ALI-MACRO-006`/`ALI-P-19`, `RF-SAU-TREINO-009`/`SAU-P-02`, `RF-BKO-VISAO-004`/`BKO-P-14`); a linha existe para não perder rastreio, mas pode sair se a sugestão for recusada.
