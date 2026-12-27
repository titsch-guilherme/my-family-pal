---
id: MOD-IDF
status: aprovado
deriva_de: [00-visao/proposta-de-valor, 00-visao/personas-e-jornadas, 00-visao/roadmap, 98-prompt/2026-12-07-001-initial-review.md, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app, landing-page, api-agente, servico-identidade-familia]
atualizado: 2026-12-24
---

# 01-identidade-e-familia

> **Módulo aprovado** na rodada `2026-12-08-r02` de `10-revisoes-de-requisitos/01-identidade-e-familia` (44 RFs, 4 capacidades, perguntas em aberto, ADRs, componentes, telas e fluxos).

Módulo transversal: entrada no app, família, convites e membros. Sustenta todos os outros módulos, porque todo dado do My Family Pal pertence a uma família e a um membro.

## Visão do módulo

Permitir que uma pessoa entre no app com a conta Google em poucos toques, monte a própria família e traga os outros membros sem atrito: adultos recebem um **link de convite** compartilhado pelo mecanismo nativo do celular; crianças e adolescentes entram como **perfil de dependente**, sem precisar de conta. O responsável tem autonomia total sobre os perfis de dependentes. Tudo o que o módulo oferece pela interface também pode ser pedido ao assistente, dentro das permissões de quem pede.

## Escopo

| Entra | Não entra (nesta fase) |
|---|---|
| Splash padrão do sistema, tela de introdução, login com conta Google e, atrás de toggle, login com e-mail e senha (cadastro, código de confirmação, esqueci a senha, troca de senha; desde 2026-12-14, `DEC-350`) | Outros provedores e criar senha para conta Google (backlog `BL-IDF-AUTH-03` e `-04`, Sign in with Apple; Diretriz 4.8 da App Store, PQ-059) |
| Criação da primeira família | Participar de mais de uma família ao mesmo tempo (decidido em 2026-12-07, PQ-023) |
| Convite de adulto por link, compartilhado pela folha nativa do sistema | Envio de e-mail, SMS ou WhatsApp pelo próprio app (o usuário escolhe o canal no sistema) |
| Aceite do convite (válido, indisponível, já membro, membro de outra família) | Recusa explícita de convite (decidido em 2026-12-08, PQ-034) |
| Perfil de dependente e vínculo opcional de conta Google | Controle parental do dispositivo, limite de tempo de tela |
| Papéis (administrador, membro), promoção, remoção e saída da família | Papéis personalizados ou permissões por funcionalidade |
| Uso das funcionalidades pelo assistente | Gestão de usuários pelo backoffice (ver `01-requisitos-funcionais/05-backoffice`) |

Tecnologia (Amazon Cognito com Google como provedor federado, App Links/Universal Links, domínio) é decidida em `03-arquitetura/01-sistema/05-seguranca-e-autenticacao` e `03-arquitetura/01-sistema/07-infraestrutura`. Este módulo descreve só o comportamento.

## Atores

| Ator | Quem é | O que faz neste módulo |
|---|---|---|
| Visitante | Pessoa sem sessão no app | Vê a introdução, entra com Google ou, com o toggle ligado, cria conta e entra com e-mail e senha |
| Convidado | Pessoa que recebeu um link de convite e ainda não entrou na família | Abre o link, vê o convite, aceita entrando com Google |
| Administrador | Membro adulto com papel de administrador. Quem cria a família é o primeiro | Convida adultos, promove, remove adultos, renomeia a família; como todo adulto ativo, é responsável pelos dependentes |
| Membro adulto | Adulto com conta Google ativo na família, papel Membro | Usa os módulos, edita o próprio perfil, sai da família; é responsável pelos dependentes: adiciona, gerencia, vincula, converte e remove (revisto em 2026-12-13, DIV-015) |
| Membro dependente | Criança ou adolescente cadastrado por um adulto da família; pode não ter conta | Não opera o app sem conta. Com conta Google vinculada, usa o app com permissões restritas (decidido em 2026-12-07, PQ-026) |
| Assistente | Assistente de IA do app (ver `01-requisitos-funcionais/04-assistente-ia`) | Executa ações do módulo **em nome do usuário do chat, com as permissões dele** |

"Responsável" é o adulto que gerencia um dependente: todo adulto ativo da família, administrador ou membro, é responsável por todos os dependentes (decidido em 2026-12-07, PQ-025, para os administradores; revisto em 2026-12-12 na revisão r01 do módulo 02, PQ-214, e aplicado a este módulo em 2026-12-13, DIV-015: qualquer adulto gerencia os dependentes).

## Capacidades

| Capacidade | Resumo | Requisitos |
|---|---|---|
| [autenticacao-google](capacidades/autenticacao-google/README.md) | Splash, introdução, login com Google, sessão, sair da conta, excluir conta, termos de uso, conta bloqueada | `RF-IDF-AUTH-001` a `RF-IDF-AUTH-012`; backlog `BL-IDF-AUTH-03` e `-04` (01 e 02 viraram `RF-IDF-SENHA-*`) |
| [convites](capacidades/convites/README.md) | Criar e compartilhar convite, link, aceite e seus estados, convite de vínculo de dependente | `RF-IDF-CONVITE-001` a `RF-IDF-CONVITE-015` |
| [gestao-de-familia](capacidades/gestao-de-familia/README.md) | Primeira família, tela Família, nome, papéis, remoção, saída | `RF-IDF-FAMILIA-001` a `RF-IDF-FAMILIA-008` |
| [cadastro-de-membros](capacidades/cadastro-de-membros/README.md) | Modelo do membro, dependente, vínculo de conta, perfil, matriz de permissões | `RF-IDF-MEMBRO-001` a `RF-IDF-MEMBRO-010` |
| [sobre-o-app](capacidades/sobre-o-app/README.md) | Link "Sobre o app" na tela Família: perguntas frequentes, Termos de Uso e Política de Privacidade, licenças de código aberto e atribuições de dados, versão do app | `RF-IDF-SOBRE-001` a `RF-IDF-SOBRE-006` (propostos em 2026-12-13) |
| [autenticacao-email-senha](capacidades/autenticacao-email-senha/README.md) | Atrás de toggle, em dev e prod: criar conta com e-mail e senha, confirmar o e-mail por código, entrar, esqueci a senha, trocar senha, regras de senha, bloqueio por tentativas, mesmo e-mail com Google (ADR-0071) | `RF-IDF-SENHA-001` a `RF-IDF-SENHA-009` (propostos em 2026-12-14) |
| [login-de-teste](capacidades/login-de-teste/README.md) | Só em dev, atrás de toggle: conta de teste criada por API (já confirmada), que entra pelo login de e-mail e senha do produto, recusa no servidor e limpeza (ADR-0066, ADR-0071) | `RF-IDF-TESTE-001` a `RF-IDF-TESTE-004` (002 e 003 revistos em 2026-12-14) |

## Estados e termos do módulo

| Termo | Definição curta | Casa da definição |
|---|---|---|
| Família | Grupo que compartilha cardápio, receitas e organização. Toda conta participa de no máximo uma (decidido em 2026-12-07, PQ-023) | `RN-IDF-FAMILIA-003` |
| Membro | Pessoa dentro de uma família: adulto (com conta Google) ou dependente | `RN-IDF-MEMBRO-001` |
| Papel | Administrador ou Membro. Dependente não tem papel administrativo | `RN-IDF-MEMBRO-001` |
| Status do membro | **Pendente** (adulto convidado que ainda não aceitou), **Ativo**, **Removido** (não aparece na lista) | `RN-IDF-MEMBRO-001` |
| Dependente | Perfil de menor de idade controlado pelo responsável, com ou sem conta Google vinculada. Exibido com o selo **Dependente** | `RN-IDF-MEMBRO-001` |
| Convite | Link de uso único que permite a um adulto entrar na família (ou vincular uma conta Google a um perfil de dependente) | `RN-IDF-CONVITE-001` |
| Link de convite | `https://{domínio do ambiente}/invite/{token}` (`my-family-pal.com` em prod, `dev.my-family-pal.com` em dev) | `RN-IDF-CONVITE-006` |

Os termos devem ser consolidados em `00-visao/glossario`.

## Dependências

- Visão: `00-visao/proposta-de-valor` (entrada sem atrito, família como unidade), `00-visao/roadmap` (fase 1).
- Assistente: `01-requisitos-funcionais/04-assistente-ia` (catálogo de ferramentas e limites).
- Módulos que usam o perfil do dependente e a matriz de permissões: `01-requisitos-funcionais/02-alimentacao`, `01-requisitos-funcionais/03-saude-e-exercicios`.
- RNF: `02-requisitos-nao-funcionais/01-sistema/seguranca` (sessão, token do convite), `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (dependentes, consentimento, exclusão), `02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade`, `02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente`.
- Arquitetura: `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`, `03-arquitetura/01-sistema/07-infraestrutura` (domínio, links de convite).
- Design: `05-design/telas/identidade-e-familia.md` (telas Login, Família, Convite, Compartilhar, AceitarConvite, Dependente).

## Dados sensíveis

O módulo trata **dados de dependentes** (nome e vínculo com a família; os dados de saúde e alimentação do dependente ficam nos módulos 02 e 03) e dados pessoais de adultos (nome, e-mail e foto da conta Google). Requisitos de consentimento do responsável, minimização, retenção e exclusão ficam em `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Perguntas em aberto

Os itens 1 a 6 vêm dos "pontos em aberto" do protótipo `05-design/telas/identidade-e-familia.md`. As linhas marcadas "Decidido em 2026-12-07" têm a resposta do responsável (revisão da iteração 07); as marcadas "Decidido em 2026-12-08" foram aceitas na rodada de revisão r01 do módulo (`10-revisoes-de-requisitos/01-identidade-e-familia`). As perguntas `IDF-P-01` a `IDF-P-18` estão decididas; `IDF-P-19` a `IDF-P-21` nasceram com a capacidade `sobre-o-app` (2026-12-13) e foram decididas na rodada r13.

| # | Pergunta | Sugestão registrada | Afeta |
|---|---|---|---|
| IDF-P-01 | Qual a validade e quantos usos tem o link? O nome digitado por quem convida aparece para o convidado e pode ser alterado por ele? | **Decidido em 2026-12-07 (PQ-020):** 7 dias, uso único. O convidado vê "Você aparecerá como {nome}" e só pode alterar o nome depois de entrar, no próprio perfil | `RF-IDF-CONVITE-005`, `RF-IDF-CONVITE-009`, `RN-IDF-CONVITE-007`, `RN-IDF-CONVITE-008`, `RN-IDF-MEMBRO-010` |
| IDF-P-02 | Link aberto sem o app instalado: deep link adiado (guardar o convite pela loja) ou página web de fallback? | **Decidido em 2026-12-07 (PQ-021):** Os dois: a página `my-family-pal.com/invite/{token}` mostra o convite, os botões das lojas e "Continuar no navegador" (web-app). Se a plataforma permitir, o convite é recuperado após a instalação | `RF-IDF-CONVITE-004`, `RN-IDF-CONVITE-018` |
| IDF-P-03 | Sem a escolha "Membro/Administrador" no convite, como alguém vira administrador? Um administrador pode rebaixar ou remover outro? | **Decidido em 2026-12-07 (PQ-024):** Promover depois, no perfil do membro. Administrador pode rebaixar ou remover outro administrador, desde que reste pelo menos um | `RF-IDF-FAMILIA-004`, `RF-IDF-FAMILIA-005`, `RN-IDF-FAMILIA-005`, `RN-IDF-FAMILIA-006` |
| IDF-P-04 | Menor que passa a ter conta Google: o responsável pode revogar o vínculo? O que acontece na maioridade? | **Decidido em 2026-12-08 (revisão r01, PQ-027):** O responsável pode desvincular a qualquer momento. Como não se coleta data de nascimento, não há transição automática: o responsável converte o perfil em adulto manualmente | `RF-IDF-MEMBRO-006`, `RF-IDF-MEMBRO-007` |
| IDF-P-05 | Convidado que já está em outra família entra nas duas ou precisa sair antes? | **Decidido em 2026-12-07 (PQ-023):** Uma família por conta nesta fase. A tela de aceite explica e oferece sair da família atual (respeitando as regras de saída) e então aceitar | `RF-IDF-CONVITE-013`, `RN-IDF-FAMILIA-003` |
| IDF-P-06 | Quem entra com Google sem ter sido convidado cria a própria família? (tela desenhada no protótipo como `CriarFamilia`) | **Decidido em 2026-12-07 (PQ-022):** Sim, com uma tela "Criar sua família" que também orienta quem tem convite a abrir o link. A família não é criada automaticamente no login | `RF-IDF-FAMILIA-001`, `RN-IDF-AUTH-004` |
| IDF-P-07 | Quem é o responsável por um dependente: só quem o adicionou, todos os administradores ou adultos escolhidos? (ex.: mãe com papel Membro) | **Decidido em 2026-12-07 (PQ-025):** Todos os administradores da família são responsáveis por todos os dependentes. **Revisto em 2026-12-12 (revisão r01 do módulo 02, PQ-214; aplicado em 2026-12-13, DIV-015):** todo adulto ativo, administrador ou membro, é responsável por todos os dependentes; só dependentes com conta veem "Menor de idade" sem "gerenciado por você" (`RN-IDF-MEMBRO-002`) | `RN-IDF-MEMBRO-004`, `RF-IDF-MEMBRO-003` |
| IDF-P-08 | Um membro que não é administrador pode convidar adultos ou adicionar dependentes? | **Decidido em 2026-12-07 (PQ-024):** Não; só administradores. **Revisto em 2026-12-12 para dependentes (PQ-214; aplicado em 2026-12-13, DIV-015):** convidar adultos continua só com administradores; adicionar dependentes passa a ser de qualquer adulto ativo | `RN-IDF-CONVITE-001`, `RN-IDF-MEMBRO-003` |
| IDF-P-09 | O que um dependente com conta vinculada pode fazer sozinho? Pode usar o assistente? Pode sair da família? | **Decidido em 2026-12-07 (PQ-026):** Ver os próprios dados e o cardápio da família e registrar o próprio progresso; não convida, não sai da família. Assistente com as mesmas restrições. **Revisto em 2026-12-08 (revisão r01):** o dependente também altera as próprias metas, objetivos e treinos | `RF-IDF-MEMBRO-005`, `RN-IDF-MEMBRO-007` |
| IDF-P-10 | A família tem um nome próprio? | **Decidido em 2026-12-08 (revisão r01, PQ-032):** Sim, padrão "Família de {primeiro nome de quem criou}", editável por administrador | `RF-IDF-FAMILIA-003` |
| IDF-P-11 | O que acontece com os dados de quem sai ou é removido (metas, progresso, receitas criadas)? E com os dados de um dependente removido? | **Decidido em 2026-12-08 (revisão r01, PQ-029):** Dados pessoais de saúde do membro deixam a família (exclusão ou exportação conforme política de privacidade); conteúdo compartilhado, como receitas, permanece na família. Dependente removido: perfil e dados excluídos | `RN-IDF-FAMILIA-008`, `RN-IDF-FAMILIA-011` |
| IDF-P-12 | Um administrador vê os dados de saúde (peso, medidas, progresso) de outro adulto? | **Decidido em 2026-12-07 (PQ-028, PQ-144):** sim; adultos veem **e editam** as informações uns dos outros (inclusive medidas), sem delegação; dependentes ficam com os responsáveis | `RN-IDF-MEMBRO-012`, módulos 02 e 03 |
| IDF-P-13 | Como funciona a exclusão da conta (direito do titular na LGPD)? | **Decidido em 2026-12-07 (PQ-030):** o perfil do usuário tem "Sair da família" e "Excluir conta"; ao excluir a conta, os dados do usuário dentro da família também são excluídos (`RF-IDF-AUTH-010`, `RN-IDF-AUTH-010`). Reautenticação e prazo: privacidade; no backoffice, só o administrador da plataforma, com confirmação reforçada (ver módulo 05) | `RF-IDF-AUTH-010`, `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` |
| IDF-P-14 | Existe limite de membros por família? | **Decidido em 2026-12-08 (revisão r01, PQ-033):** Sem limite funcional; limites técnicos em RNF | `RF-IDF-CONVITE-002` |
| IDF-P-15 | O convidado pode recusar o convite explicitamente? | **Decidido em 2026-12-08 (revisão r01, PQ-034):** Não; ele simplesmente não aceita e o convite expira | `RF-IDF-CONVITE-009` |
| IDF-P-16 | Contas Google de dependentes (ex.: supervisionadas pelo Family Link) podem entrar como adultos? Há idade mínima para aceitar convite de adulto? | **Decidido em 2026-12-08 (revisão r01, PQ-031):** Contas de dependentes só entram como vínculo de um perfil de dependente; a idade mínima é definida em privacidade | `RF-IDF-CONVITE-014`, privacidade |
| IDF-P-17 | No web-app (sem folha de compartilhamento em muitos navegadores de computador), como o convite é compartilhado? | **Decidido em 2026-12-08 (revisão r01, PQ-035):** Usar o compartilhamento do sistema quando o navegador oferecer; senão, botão "Copiar link" | `RF-IDF-CONVITE-015` |
| IDF-P-18 | A mensagem de convite indisponível pode citar quem convidou? (Citar o nome contradiz a regra de mensagem idêntica para todos os casos, já que o token inexistente não pode revelar nomes.) | **Decidido em 2026-12-08 (revisão r01, PQ-137):** Não: mensagem única sem nomes, "Peça a quem enviou o link para compartilhar um novo convite" (como no protótipo `1-auth-e-convite`) | `RF-IDF-CONVITE-011`, `RN-IDF-CONVITE-015` |
| IDF-P-19 | O que a lista de perguntas frequentes oferece quando a resposta não basta? | **(decidido em 2026-12-13, IDF-P-19)** No fim da lista, "Pergunte ao assistente" (abre o Assistente) e o contato público `support@my-family-pal.com` (o mesmo da landing, LND-P-03), que abre o app de e-mail | `RF-IDF-SOBRE-006`, `FL-IDF-SOBRE-04` |
| IDF-P-20 | O conteúdo das perguntas frequentes vai dentro do app (catálogo de textos, muda a cada versão) ou é remoto e editável pelo backoffice sem nova versão? | **(decidido em 2026-12-13, IDF-P-20)** Dentro do app, no catálogo de textos: traduzido junto com o resto, funciona sem conexão e muda no mesmo PR do requisito. FAQ remoto editável no backoffice fica no backlog (`BL-IDF-SOBRE-01`) | `RF-IDF-SOBRE-006`, `RN-IDF-SOBRE-007` |
| IDF-P-21 | Como cada plataforma gera a lista de licenças no build? | **(decidido em 2026-12-13, IDF-P-21)** Android: plugin AboutLibraries (lê as dependências do Gradle); iOS: LicensePlist num passo do build (lê o `Package.resolved` do SwiftPM); web-app: plugin de licenças do webpack que grava um JSON por build. A escolha final vai para um ADR antes da implementação | `RF-IDF-SOBRE-004`, `RN-IDF-SOBRE-005` |
| IDF-P-22 | Os textos dos e-mails do login por e-mail e senha (código de confirmação, código de nova senha e "Você já tem uma conta", en-US e pt-BR) estão bons? (PQ-341) | (decidido em 2026-12-14, IDF-P-22) Aprovar a proposta da seção "Textos dos e-mails" das regras de `autenticacao-email-senha`. | RF-IDF-SENHA-001, -002, -004 |
| IDF-P-23 | O limite de 5 códigos por e-mail por hora vale também para "Reenviar código" e "Esqueci minha senha", que hoje vão direto ao Cognito? (PQ-342) | (decidido em 2026-12-14, IDF-P-23) Sim: passar os dois pelo serviço, com o mesmo contador e a mesma resposta exista ou não a conta, num PR curto antes de ligar em prod. | RF-IDF-SENHA-002, -004, -006 |
| IDF-P-24 | O risco RISCO-029 (com o toggle desligado, a resposta ao login por senha revela se o e-mail tem conta de senha) fica aceito? | (decidido em 2026-12-14, IDF-P-24) Aceitar, com as mitigações descritas no registro de riscos. | RF-IDF-SENHA-009 |
| IDF-P-25 | Onde ficam o idioma e as unidades, e de quem são? (PQ-395; responde PQ-208 e PQ-211) | (decidido em 2026-12-18, IDF-P-25) Revista na r27, a pedido do responsável: numa tela própria, **Preferências**, com "Idioma", "Unidades" e "Personalizar navegação". O próprio perfil do adulto mostra só o item "Preferências", que abre a tela, também para quem ainda não tem família (aí sem "Personalizar navegação"). São da conta de quem usa o app, guardadas no servidor (ADR-0070 e ADR-0082), e valem para tudo o que ela vê, inclusive os dados de outros membros | `RF-IDF-MEMBRO-008`, `-011`, `-012`, `RN-IDF-MEMBRO-015`, `-018`; tela Preferências |
| IDF-P-26 | Como o iPhone troca o idioma, se a Apple só permite a troca nos Ajustes do sistema? (PQ-396) | (decidido em 2026-12-18, IDF-P-26) "Idioma" mostra o idioma atual e abre os Ajustes na página do app. O app envia à conta o idioma que estiver valendo, mas não aplica sozinho o idioma da conta. No Android e no web a troca é feita no app | `RF-IDF-MEMBRO-011`, `RN-IDF-MEMBRO-016` |
| IDF-P-27 | Quais grupos o modo granular separa? (PQ-397) | (decidido em 2026-12-18, IDF-P-27) Quatro: peso corporal (kg ou lb), medidas do corpo (cm ou in, com a altura em ft e in), carga dos treinos (kg ou lb) e alimentos (g e ml, ou oz e fl oz). Energia fica em kcal e dobras cutâneas em mm | `RF-IDF-MEMBRO-012`, `RN-IDF-MEMBRO-017` |
| IDF-P-28 | O dependente com conta vinculada escolhe idioma e unidades? (PQ-398) | (decidido em 2026-12-18, IDF-P-28) Revista na r27, a pedido do responsável: sim. Ele abre a mesma tela Preferências pela aba Família (item "Preferências", antes de "Sobre o app") e muda só as próprias preferências; a tela não tem nenhuma ação de família | `RN-IDF-MEMBRO-012` (matriz), `RF-IDF-MEMBRO-011` C07; telas Preferências (`dependente`) e InicioDependente (`familia`) |
| IDF-P-29 | O assistente muda o idioma e as unidades a pedido? (PQ-399) | (decidido em 2026-12-18, IDF-P-29) Revista na r27, a pedido do responsável ("tudo feito na app pode ser feito pelo assistente"): sim. `update_my_preferences` e `get_my_preferences` viram ferramentas, só para as preferências de quem conversa, sem confirmação, e a resposta diz o que mudou (ADR-0082 §4, que substitui o §5 do ADR-0070). No iPhone, o idioma continua nos Ajustes: o assistente oferece o atalho, como a tela | `UA-IDF-MEMBRO`, `RF-IDF-MEMBRO-011` C08, `RF-IDF-MEMBRO-012` C07 |
| IDF-P-30 | O padrão de unidade segue o idioma: Imperial em en-US e Internacional em pt-BR? (PQ-206) | (decidido em 2026-12-18, IDF-P-30) Sim, até a pessoa escolher. Quem troca o idioma sem ter escolhido unidades passa a ver o padrão do novo idioma | `RN-IDF-MEMBRO-018` |
| IDF-P-31 | No perfil de outro adulto, "Remover da família" também vai para a zona de perigo? (PQ-400) | (decidido em 2026-12-18, IDF-P-31) Sim: a mesma seção, no fim da tela, só para o administrador. "Remover papel de administrador" e "Sair da conta" ficam fora, porque não apagam nada | `RF-IDF-MEMBRO-008`, `RN-IDF-MEMBRO-014` |
| IDF-P-32 | A regra "o que o app faz, o assistente também faz" (IDF-P-29) tem exceções? (PQ-401) | (decidido em 2026-12-18, IDF-P-32) Sim, as três que já são só da tela por segurança: "Excluir conta" (pede reautenticação e não se desfaz; PQ-030, PQ-041, `RF-IDF-AUTH-010`), "Trocar senha" (`RF-IDF-SENHA-007`) e "Sair da conta". Nelas o assistente explica o caminho e oferece o atalho. As outras ações do módulo, inclusive as da zona de perigo que já são ferramentas (`remove_member`, `leave_family`), continuam com a confirmação reforçada | `UA-IDF-MEMBRO`, `UA-IDF-FAMILIA`, `RF-IDF-AUTH-010` |
| IDF-P-33 | A tela "Sua conta está bloqueada" mostra o motivo do bloqueio, ou se ele é da família? (PQ-1660) | (decidido em 2026-12-24, IDF-P-33) Não: a tela é a mesma nos dois casos e manda falar com o suporte. O motivo que o operador escreve é interno, e o serviço nem o envia ao app | `RF-IDF-AUTH-012`, `RN-IDF-AUTH-014` |
| IDF-P-34 | O que acontece com o que está guardado no aparelho quando a conta é bloqueada? (PQ-1661) | (decidido em 2026-12-24, IDF-P-34) Apagar, como em "Sair da conta". O que ainda não tinha sido enviado, como um treino feito sem conexão, se perde. A alternativa é esconder e guardar até o desbloqueio, o que mantém dados de saúde da família num aparelho sem acesso | `RF-IDF-AUTH-012`, `RN-IDF-AUTH-015` |
| IDF-P-35 | O Início do dependente mostra o próximo treino, como a tela antiga do web mostrava? (PQ-1342) | (decidido em 2026-12-24, IDF-P-35) Sim, na linha do plano de treino: "Próximo treino · Amanhã". A linha abre Treinos | `RF-IDF-MEMBRO-005`, `RF-SAU-TREINO-006`; PQ-1342 |
| IDF-P-36 | O que cada cartão mostra sem dados, carregando ou com erro? O protótipo não desenhava esses estados (PQ-1343) | (decidido em 2026-12-24, IDF-P-36) Cada cartão por si, como nos widgets do painel do adulto: espaço reservado ao carregar, erro com "Tentar de novo" só no cartão que falhou e, sem dados, uma frase com a ação que o dependente pode fazer (definir metas, criar objetivo, criar plano). O cardápio vazio não tem ação, porque só adultos geram | `RF-IDF-MEMBRO-005`, `RN-ALI-CARDAPIO-013`; PQ-1343 |
| IDF-P-37 | O Início do dependente com conta vinculada existe também no web? O requisito previa só Android e iPhone, e o protótipo aprovado já cita o web (PQ-1340) | (decidido em 2026-12-24, IDF-P-37) Sim. O web mostra a mesma tela, com as mesmas permissões; até ela entrar, o web mostra ao dependente um Início reduzido | `RF-IDF-MEMBRO-005`; PQ-1340 |
| IDF-P-38 | "Ajustar metas" abre um formulário próprio, com três campos, ou a tela Meta nutricional do módulo 02, que é posterior ao protótipo e já serve ao próprio dependente? (PQ-1341) | (decidido em 2026-12-24, IDF-P-38) A tela Meta nutricional. Saem do protótipo os estados `editarMeta` e `salvo`, e com eles o aviso de que o responsável também pode alterar; o cartão continua dizendo quem fez a última alteração. O cartão passa a mostrar também a gordura, como na Meta nutricional | `RF-IDF-MEMBRO-005`, `RF-ALI-MACRO-003`; PQ-1341 |
| IDF-P-39 | De quanto em quanto tempo o arquivo da cópia aberta do Open Food Facts é refeito para levar as correções que a equipe faz nos produtos? (PQ-1714) | (decidido em 2026-12-25, IDF-P-39) Refazer a cada versão nova da carga, antes de ela chegar a prod, e uma vez por mês quando houver correção da equipe. A alternativa é refazer a cada correção, que mantém o arquivo sempre igual ao catálogo, mas gera um arquivo de cerca de 46 MB por correção | `RF-IDF-SOBRE-005`, `RN-IDF-SOBRE-009` |
