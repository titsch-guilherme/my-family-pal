---
id: ARQ-CATALOGO-IDENTIDADE-FAMILIA
status: aprovado
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas, 05-design/telas/identidade-e-familia.md, 03-arquitetura/01-sistema/03-cqrs-e-eventos]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, api-agente, web-app, app-android, app-ios, web-admin-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Catálogo inicial — `servico-identidade-familia`

Commands, queries e eventos do módulo `01-requisitos-funcionais/01-identidade-e-familia`. Derivado do protótipo `05-design/telas/identidade-e-familia.md` e das capacidades em `01-requisitos-funcionais/01-identidade-e-familia/capacidades/`. Autorização e confirmação seguem os RF (nível superior); onde o RF ainda é sugestão, a linha aponta a pergunta `IDF-P-NN`. A coluna "Ferramenta" liga o contrato à ferramenta do assistente em `01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas`, que é onde fica o **nível de confirmação** (casa: o `uso-via-assistente` de cada capacidade).

Convenções (envelope, versionamento, idempotência): [`README.md`](README.md). Modelo de dados: [`03-arquitetura/01-sistema/04-dados`](../04-dados/README.md). Papéis e autorização: [`03-arquitetura/01-sistema/05-seguranca-e-autenticacao`](../05-seguranca-e-autenticacao/README.md).

Slug do serviço no path: `/api/family/v1/...`.

Schemas executáveis (JSON Schema 2020-12) de todos os contratos desta página: [`codigo/contratos/family/`](../../../codigo/contratos/family/README.md) (`commands/`, `queries/`, `events/`). Divergência entre esta tabela e o schema é defeito.

## Sujeitos usados nas colunas de autorização

Nomes conforme `RN-IDF-MEMBRO-001` e `00-visao/glossario`: o membro tem **tipo** (`kind`: `adult`/`dependent`), **papel** (`role`: `admin`/`member`; vazio quando `kind=dependent`) e **status** (`pending`/`active`/`removed`). Ver `03-arquitetura/01-sistema/04-dados` e a claim `mfp:memberships` em `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`.

| Sujeito | Natureza | Termo do glossário | Significado |
|---|---|---|---|
| `admin` | Papel | Administrador | Adulto ativo com papel Administrador (quem criou a família ou foi promovido) |
| `member` | Papel | Membro adulto | Adulto ativo com papel Membro |
| `dependent` | Derivado do tipo (`kind=dependent`), **não é papel** | Dependente | Perfil de dependente; só autentica se tiver conta Google vinculada, com as permissões restritas de `RN-IDF-MEMBRO-007` (decidido: PQ-026) |
| `guardian` | Relação (`Guardianship`), não papel | Responsável | Adulto responsável por um perfil `dependent`; todo `admin` é responsável por todos os dependentes (`RN-IDF-MEMBRO-004`; decidido: PQ-025) |
| `self` | Contexto | — | O próprio usuário autenticado |
| `anon+token` | Contexto | — | Sem login, mas com token de convite válido |
| `system` | Contexto | — | Processo interno (agendador), sem usuário |

## Commands

| ID | Quem pode | Entrada principal | Eventos | Ferramenta do assistente | Requisitos |
|---|---|---|---|---|---|
| `CMD-RegisterUserAccount` | `self` (primeiro login) | `termsVersion` (versão vigente dos termos aceita, `RN-IDF-AUTH-011`); nome, e-mail e foto vêm do token | `EVT-UserAccountRegistered` (primeiro login); `EVT-UserTermsAccepted` (conta existente aceita uma nova versão dos termos) | não exposto | RF-IDF-AUTH-* |
| `CMD-CreateFamily` | `self` sem família (decidido em 2026-12-07, PQ-022) | `name` | `EVT-FamilyCreated`, `EVT-MemberJoined` (criador `kind=adult`, `role=admin`) | não exposto (o assistente exige família) | RF-IDF-FAMILIA-001 |
| `CMD-RenameFamily` | `admin` (decidido em 2026-12-08, PQ-032) | `familyId`, `name` | `EVT-FamilyRenamed` | `rename_family` | RF-IDF-FAMILIA-003 |
| `CMD-CreateInvite` | `admin` (decidido em 2026-12-07, PQ-024) | `familyId`, `invitedName` | `EVT-InviteCreated` (`type=join`; cria o membro pendente `targetMemberId`, `RN-IDF-CONVITE-004`) | `create_invite` (devolve o link; o envio é pelo share nativo) | RF-IDF-CONVITE-001 a -003 |
| `CMD-RenewInvite` | `admin` | `familyId`, `memberId` (pendente com convite expirado) | `EVT-InviteCreated` (`type=join`, `replacesInviteId`); `EVT-InviteExpired` quando o convite anterior já venceu | `renew_invite` | RF-IDF-CONVITE-008 |
| `CMD-AddDependent` | `admin` (decidido em 2026-12-07, PQ-024) | `familyId`, `displayName` | `EVT-DependentAdded`, `EVT-MemberJoined` (`kind=dependent`, `status=active`) | `add_dependent_member` | RF-IDF-MEMBRO-001 |
| `CMD-CreateAccountLinkInvite` | `guardian` do dependente | `familyId`, `memberId` (dependente sem conta) | `EVT-InviteCreated` (`type=link`); `EVT-InviteExpired` quando o convite anterior já venceu | `create_dependent_link_invite` | RF-IDF-CONVITE-014 |
| `CMD-AcceptInvite` | `self` autenticado com o token do convite | `inviteToken`, `leaveCurrentFamily` (opcional) | `EVT-InviteAccepted` + `EVT-MemberJoined` (join: pendente passa a `active`) ou `EVT-AccountLinkedToMember` (link); com `leaveCurrentFamily`, antes deles `EVT-MemberLeft` ou `EVT-FamilyDeleted` da família atual | não exposto (o aceite é do convidado, na tela) | RF-IDF-CONVITE-009 a -014 |
| `CMD-RevokeInvite` | `admin` (join); `guardian` (link) | `familyId`, `inviteId` | `EVT-InviteRevoked` (no convite de adulto, o pendente é removido junto; no de vínculo, o dependente volta a "Sem conta": `RN-IDF-CONVITE-011`) | `cancel_invite` | RF-IDF-CONVITE-007 |
| `CMD-ExpireInvite` | `system` (varredura a cada 6 h, `invite-expiry`) | `inviteId` | `EVT-InviteExpired` | não exposto | RF-IDF-CONVITE-005 |
| `CMD-UpdateMemberProfile` | `self`; `guardian` (dependente); `admin` (pendente, antes do aceite) — `RN-IDF-MEMBRO-010` | `familyId`, `memberId`, `displayName` | `EVT-MemberProfileUpdated` | `update_member_name` | RF-IDF-MEMBRO-009 |
| `CMD-ChangeMemberRole` | `admin` (alvo: adulto ativo; nunca deixa a família sem `admin`) (decidido em 2026-12-07, PQ-024) | `familyId`, `memberId`, `role` (`admin`/`member`) | `EVT-MemberRoleChanged` | `promote_member_to_admin`, `revoke_admin_role` | RF-IDF-FAMILIA-004, -005 |
| `CMD-RemoveMember` | `admin` (dependente: `guardian`); não remove o último `admin` nem a si mesmo | `familyId`, `memberId` | `EVT-MemberRemoved` (alvo pendente: tratado como `CMD-RevokeInvite`, `RN-IDF-FAMILIA-006`) | `remove_member` | RF-IDF-FAMILIA-006, -007 |
| `CMD-LeaveFamily` | `self` adulto ativo (não o último `admin` com outros adultos; `dependent` não sai) | `familyId` | `EVT-MemberLeft`; se é o único adulto ativo, `EVT-FamilyDeleted` (`RN-IDF-FAMILIA-009`) | `leave_family` (só quando não exclui a família, [sugestão IA-P-05]) | RF-IDF-FAMILIA-008 |
| `CMD-UnlinkAccountFromMember` | `guardian` do dependente (decidido em 2026-12-08, PQ-027) | `familyId`, `memberId` | `EVT-AccountUnlinkedFromMember` | `unlink_dependent_account` | RF-IDF-MEMBRO-006 |
| `CMD-ConvertDependentToAdult` | `guardian` do dependente; só com conta vinculada; irreversível (`RN-IDF-MEMBRO-009`) (decidido em 2026-12-08, PQ-027) | `familyId`, `memberId` | `EVT-DependentConvertedToAdult` (`kind=adult`, `role=member`, `status=active`); remove os `Guardianship` do membro | `convert_dependent_to_adult` | RF-IDF-MEMBRO-007 |
| `CMD-DeleteUserAccount` | `self`, com reautenticação recente (`auth_time` do token) | — | `EVT-MemberLeft` (ou `EVT-FamilyDeleted`) se estiver numa família, depois `EVT-UserAccountDeleted` | não exposto (item "Excluir conta" do perfil) | `RF-IDF-AUTH-010`; PQ-030 (decidido); `RNF-PRIV-006`; RF a escrever no módulo 01 |
| `CMD-CreateTestAccount` | chave de teste (`x-mfp-test-key`), sem login; só onde `testAccounts` está ligado na infraestrutura (nunca `prod`) e com o toggle `auth.password-sign-in.enabled` ligado (ADR-0066) | `password` (12 a 64), `displayName`; o e-mail é gerado pelo servidor (`e2e-…@e2e.my-family-pal.test`) | nenhum (cria só o usuário no pool; a conta do serviço nasce no `CMD-RegisterUserAccount`, como para qualquer pessoa) | não exposto | `RF-IDF-TESTE-001`, `-003` |
| `CMD-DeleteTestAccount` | chave de teste; mesmas condições de `CMD-CreateTestAccount`; também a rotina diária de expurgo (`system`) | `email` (só do domínio de teste) | os de `CMD-DeleteUserAccount` (`EVT-MemberLeft` ou `EVT-FamilyDeleted`, `EVT-UserAccountDeleted`), se a conta existia no serviço; depois apaga o usuário no pool. Idempotente | não exposto | `RF-IDF-TESTE-004` |
| `CMD-SetTestAccountMcpAccess` | chave de teste; mesmas condições de `CMD-CreateTestAccount` (ADR-0085) | `email` (só do domínio de teste), `granted` | `EVT-MemberMcpAccessGranted`, ou `EVT-MemberMcpAccessRevoked` e um `EVT-McpClientDisconnected` por cliente. Só adulto ativo com família; repetir o mesmo valor não muda nada. O histórico do acesso traz "Teste E2E" como autor | não exposto | `RF-IA-MCP-009` |
| `CMD-SignUpWithPassword` | sem login (rota pública com o limite do estágio e 5 códigos por e-mail por hora, `RN-IDF-SENHA-008`); só com o toggle `auth.password-sign-in.enabled` ligado (ADR-0071) | `email`, `password` (10 a 64, regras de `RN-IDF-SENHA-004`), `displayName`, `locale` (`en-US`, `pt-BR`) | nenhum (cria o usuário não confirmado no pool com a assinatura do serviço; a conta do serviço nasce no `CMD-RegisterUserAccount`). Responde igual exista ou não a conta (`RN-IDF-SENHA-003`) | não exposto | `RF-IDF-SENHA-001`, `-005`, `-009` |
| `CMD-ResendSignUpCode` | sem login; só com o toggle ligado | `email` | nenhum (assina o pedido e chama o Cognito `ResendConfirmationCode`; conta no limite de 5 códigos por e-mail por hora, `RN-IDF-SENHA-008`, DEC-353; mesma resposta exista ou não a conta) | não exposto | `RF-IDF-SENHA-002`, `-006`, `-009` |
| `CMD-RequestPasswordCode` | sem login; só com o toggle ligado | `email` | nenhum (assina o pedido e chama o Cognito `ForgotPassword`; mesmo limite, DEC-353; mesma resposta exista ou não a conta, `RN-IDF-SENHA-007`) | não exposto | `RF-IDF-SENHA-004`, `-006`, `-009` |
| `CMD-ConfirmPasswordReset` | sem login (o código vem por e-mail, pedido com `CMD-RequestPasswordCode`); só com o toggle ligado | `email`, `code` (6 dígitos), `password` | nenhum (troca a senha no pool e encerra as sessões, `RN-IDF-SENHA-013`) | não exposto | `RF-IDF-SENHA-004`, `-005`, `-009` |
| `CMD-ChangePassword` | qualquer conta logada com senha (o serviço repassa o access token ao Cognito); só com o toggle ligado | `currentPassword`, `newPassword` | nenhum (troca a senha no pool e encerra as sessões; o app entra de novo com a senha nova) | não exposto | `RF-IDF-SENHA-005`, `-007`, `-009` |
| `CMD-UpdateMyPreferences` | `self` (também pelo assistente, só as próprias; ADR-0082 §4) | Só os campos que mudaram, cada um com `updatedAt` do aparelho: `navigationOrder`, `homeShortcuts` (até 4), `firstStepsDismissed`, `language` (`en-US`, `pt-BR` ou `null`), `units` (um objeto com os quatro grupos, ou `null`; ADR-0082), `restSound` (`classic` ou `low`, ou `null`; RF-SAU-EXECUCAO-014), `notices` (dispensar ou desfazer, por chave). `homeBestStreak`, o recorde da sequência do Início, fica com o maior valor e não com o mais recente (INI-P-21) | `EVT-UserPreferencesUpdated` (só se algo mudou; vale a mais recente por campo, ADR-0070) | `update_my_preferences` | RF-INI-PASSOS-003, RF-INI-RESUMO-002, RF-INI-ATALHO-002, RF-INI-ATALHO-003, RF-INI-PAINEL-008, RF-APP-NAV-010, RF-IDF-MEMBRO-011, RF-IDF-MEMBRO-012, RF-SAU-EXECUCAO-014 |
| `CMD-AcceptMcpNotice` | `self`, só membro liberado (ADR-0084) | `noticeVersion`, `timeZone?` (fuso do aparelho, para "hoje" nas chamadas do MCP; DEC-2452) | `EVT-McpNoticeAccepted` | não exposto | RF-IA-MCP-003 |
| `CMD-WithdrawMcpNotice` | `self` | nenhum | `EVT-McpNoticeWithdrawn`, `EVT-McpClientDisconnected` (um por cliente) | não exposto | RF-IA-MCP-003 |
| `CMD-AllowMcpClient` | `self` | `connectionId` | `EVT-McpClientAllowed` | não exposto | RF-IA-MCP-010 |
| `CMD-RefuseMcpClient` | `self` | `connectionId` | `EVT-McpClientDisconnected` | não exposto | RF-IA-MCP-010 |
| `CMD-DisconnectMcpClient` | `self` | `connectionId` | `EVT-McpClientDisconnected` | não exposto | RF-IA-MCP-007 |

Regras de domínio que o handler garante:
- Convite: token aleatório de alta entropia (≥ 128 bits), guardado **como hash** para busca; uso único (`RN-IDF-CONVITE-008`); validade de 7 dias (`RN-IDF-CONVITE-007`, (decidido em 2026-12-07, PQ-020)); `invitedName` aparece para o convidado; no máximo um convite válido por pendente ou perfil de dependente (`RN-IDF-CONVITE-009`).
- `CMD-AcceptInvite` é idempotente por (`inviteId`, `sub`): aceitar de novo devolve o mesmo resultado; aceitar convite já usado por outra conta devolve erro `invite-already-used`. Conta que já participa de outra família recebe `already-in-family` e o cliente oferece sair antes (`RN-IDF-FAMILIA-003`, (decidido em 2026-12-07, PQ-023)). Quando a pessoa confirma "Sair da família atual e aceitar", o cliente manda o mesmo comando com `leaveCurrentFamily: true`: a saída (regras do `CMD-LeaveFamily`, `RN-IDF-FAMILIA-009`) e o aceite vão na mesma transação, com as duas famílias e a conta. Se o convite não puder mais ser aceito, nada muda na família atual (cr01 IDF-006).
- Após `EVT-MemberJoined`, `EVT-MemberRoleChanged`, `EVT-AccountLinkedToMember` e `EVT-DependentConvertedToAdult`, o cliente força a renovação do token para receber as novas claims (ver `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`).
- Exclusão de conta (PQ-030, decidido em 2026-12-07): o perfil tem "Sair da família" (`CMD-LeaveFamily`, a conta continua) e "Excluir conta" (`CMD-DeleteUserAccount`). Excluir a conta aplica antes as regras de `CMD-LeaveFamily` (o último `admin` com outros adultos precisa promover alguém; o único adulto ativo exclui a família) e depois publica `EVT-UserAccountDeleted`; os dados do usuário **dentro da família** também são excluídos. Passo a passo (sessões encerradas, consumo idempotente, `AdminDeleteUser` no Cognito) no [ADR-0015, evolução](../02-decisoes-adr/0015-identidade-cognito-com-google-federado.md#exclusão-de-conta-proposto).

## Queries

| ID | Quem pode | Retorna | Ferramenta do assistente | Requisitos |
|---|---|---|---|---|
| `QRY-GetMyContext` | `self` | Usuário, família e papel, perfis de dependente sob sua responsabilidade; versão e data dos termos aceitos (`termsAcceptedVersion`, `termsAcceptedAt`, campo aditivo de 2026-12-13 para o Sobre o app); nome da família de que a pessoa foi removida por outra, até criar ou entrar em outra família (`removedFromFamilyName`, campo aditivo de 2026-12-17). Sem conta, `404 account-not-registered` com a versão dos termos em vigor (`currentTermsVersion`, campo aditivo de 2027-01-01) | `get_current_user_context` (contexto inicial da conversa) | RF-IA-CONVERSA-003, RF-IDF-SOBRE-003, RF-IDF-FAMILIA-006 |
| `QRY-GetFamily` | membro da família | Nome, administradores, contagem de membros | `get_family` | RF-IDF-FAMILIA-002 |
| `QRY-ListFamilyMembers` | membro da família (pendentes só para `admin`) | Membros com `kind`, `role` e `status` (`active`/`pending`; dependente = `kind=dependent`, `status=active`) | `list_family_members` | RF-IDF-FAMILIA-002 |
| `QRY-GetMemberProfile` | membro da família (conforme a matriz de `RN-IDF-MEMBRO-012`) | Perfil do membro; dados de saúde **não** fazem parte (ficam nos serviços de alimentação e saúde) | `get_member_profile` | RF-IDF-MEMBRO-002, -008 |
| `QRY-ListPendingInvites` | `admin` | Convites abertos e expirados de pendentes, um convite por pessoa, o mais recente (sem o token) | `list_pending_invites` | RF-IDF-CONVITE-003 |
| `QRY-GetInviteShareLink` | `admin` (join); `guardian` (link) | O link **vigente** de um convite válido, para compartilhar de novo sem mudar a validade (`RN-IDF-CONVITE-010`) | `share_invite_again` (+ ação "Compartilhar" no dispositivo) | RF-IDF-CONVITE-006 |
| `QRY-GetInvitePreview` | `anon+token` | Nome da família, primeiro nome de quem convidou, `invitedName`, estado (`valid`/`unavailable`) | não exposto | RF-IDF-CONVITE-009, -011 |
| `QRY-GetMyPreferences` | `self` | Preferências do próprio usuário com o momento de cada uma e as chaves dos avisos dispensados (ADR-0070), inclusive idioma e unidades (ADR-0082), o som do fim do descanso (RF-SAU-EXECUCAO-014) e o recorde da sequência do Início (INI-P-21) | `get_my_preferences` | RF-INI-PASSOS-003, RF-INI-RESUMO-002, RF-INI-ATALHO-002, RF-INI-ATALHO-003, RF-INI-PAINEL-008, RF-APP-NAV-010, RF-IDF-MEMBRO-011, RF-IDF-MEMBRO-012, RF-SAU-EXECUCAO-014 |
| `QRY-GetMyMcpAccess` | `self` | `access` e, só para quem foi liberado, `serverUrl`, `notice` e `clients` (ADR-0084) | não exposto | RF-IA-MCP-001, -002, -003, -007 |

- `QRY-GetInvitePreview` é a única query sem login: rota pública com limite de taxa no WAF, resposta mínima e a **mesma** resposta para token expirado, usado, cancelado ou inexistente (`RN-IDF-CONVITE-015`; evita enumeração).
- `share_invite_again` não altera estado; por isso é uma query, não um command. Para devolver o **mesmo** link, o serviço precisa recuperar o token; hoje ele é guardado só como hash (`03-arquitetura/01-sistema/04-dados`). Decidido ([ADR-0041](../02-decisoes-adr/0041-token-de-convite-cifrado-com-kms.md)): o serviço guarda também o token cifrado com a chave KMS do serviço (nunca em claro, nunca em evento ou log), decifrado só por esta query.
| `QRY-GetFeatureFlags` | público (sem login) | Flags do catálogo (`codigo/contratos/flags/flags.json`) marcadas para clientes, já avaliadas no servidor a partir do AWS AppConfig: `{ flags: { "<chave>": true/false } }`. Rota definitiva do `/api/flags` provisório do ADR-0013; cache de até 60 s; falha de leitura devolve os valores padrão | não exposto | `RF-IDF-TESTE-002`; ADR-0013; ADR-0066 |

### Query fora deste serviço

`list_my_assistant_actions` (`RF-IA-LIMITES-008`) lê a auditoria do assistente (`AgentAuditRecord`), que é dado próprio do `api-agente` (`03-arquitetura/01-sistema/04-dados`, `03-arquitetura/02-por-componente/api-agente`). Proposta: `QRY-ListMyAssistantActions`, publicada pelo `api-agente` em `GET /agent/v1/queries/ListMyAssistantActions`, filtrada pelo `sub` do token (o próprio usuário; responsáveis sobre ações em dependentes conforme `IA-P-11`). Não passa por `servico-identidade-familia`; o acesso do backoffice à auditoria é por query de admin dedicada (`01-requisitos-funcionais/05-backoffice/capacidades/monitoramento-do-assistente`).

## Eventos

| ID (`type` = `mfp.family.<Nome>.v1`) | Quando | Campos principais de `data` | Consumidores previstos |
|---|---|---|---|
| `EVT-UserAccountRegistered` | Primeiro login | `userId` | projeções do próprio serviço |
| `EVT-UserTermsAccepted` | Conta existente aceita a versão vigente dos termos (nova versão pede novo aceite, RN-IDF-AUTH-011) | `userId`, `termsVersion` | projeções do próprio serviço |
| `EVT-UserPreferencesUpdated` | Preferências do usuário alteradas (`CMD-UpdateMyPreferences`) | `userId`, `changedFields` (sem os valores) | projeções do próprio serviço |
| `EVT-McpNoticeAccepted` | Membro aceitou o aviso do MCP | `familyId`, `memberId`, `userId`, `noticeVersion` | projeções do próprio serviço |
| `EVT-McpNoticeWithdrawn` | Membro retirou o aceite | `familyId`, `memberId`, `userId` | projeções do próprio serviço |
| `EVT-McpClientAllowed` | A pessoa permitiu um cliente de IA | `familyId`, `memberId`, `userId`, `connectionId` | projeções do próprio serviço |
| `EVT-McpClientConnected` | Primeira chamada de um cliente de IA depois de um login (não é um command de API: o servidor do MCP para membros pergunta a cada chamada se a pessoa pode entrar, por uma função interna deste serviço) | `familyId`, `memberId`, `userId`, `connectionId` | projeções do próprio serviço |
| `EVT-McpClientDisconnected` | Cliente de IA desconectado pela pessoa, pela retirada do aceite ou pelo fim da liberação | `familyId`, `memberId`, `userId`, `connectionId`, `cause` | projeções do próprio serviço |
| `EVT-FamilyCreated` | Família criada | `familyId`, `name`, `createdBy` | alimentação, saúde (provisionam espaço da família) |
| `EVT-FamilyRenamed` | Nome alterado | `familyId`, `name` | projeções |
| `EVT-FamilyDeleted` | Único adulto ativo saiu (`RN-IDF-FAMILIA-009`) | `familyId` | todos os serviços e `api-agente` (excluem os dados da família conforme `RNF-PRIV-006`) |
| `EVT-InviteCreated` | Convite gerado ou renovado (no `join`, cria o membro pendente) | `inviteId`, `type` (`join`/`link`), `targetMemberId`, `invitedName`, `expiresAt`, `replacesInviteId?` | projeções; agendador de expiração |
| `EVT-InviteAccepted` | Convite aceito | `inviteId`, `acceptedByUserId` | projeções |
| `EVT-InviteRevoked` | Convite cancelado (`CMD-RevokeInvite`) | `inviteId`, `type`, `targetMemberId` | projeções |
| `EVT-InviteExpired` | Convite vencido (`CMD-ExpireInvite`, agendador) | `inviteId`, `type`, `targetMemberId` | projeções |
| `EVT-DependentAdded` | Perfil de dependente criado | `memberId`, `guardianMemberIds` | projeções |
| `EVT-MemberJoined` | Membro passou a ativo (criador, aceite de convite, dependente criado) | `memberId`, `kind` (`adult`/`dependent`), `role?`, `userId?` | alimentação, saúde (o `api-agente` não consome; usa queries) |
| `EVT-AccountLinkedToMember` | Conta Google vinculada ao perfil do dependente | `memberId`, `userId` | projeções; renovação de claims |
| `EVT-AccountUnlinkedFromMember` | Vínculo desfeito | `memberId` | projeções |
| `EVT-DependentConvertedToAdult` | Perfil de dependente convertido em adulto | `memberId`, `userId` | alimentação, saúde (o responsável deixa de ter acesso aos dados do membro) |
| `EVT-MemberProfileUpdated` | Perfil alterado | `memberId`, campos alterados (sem dados sensíveis) | projeções |
| `EVT-MemberRoleChanged` | Papel alterado | `memberId`, `role` | projeções |
| `EVT-MemberRemoved` | Membro removido por um administrador ou responsável (`CMD-RemoveMember`) | `memberId`, `kind` | alimentação, saúde (excluem ou retiram da família os dados do membro conforme `RN-IDF-FAMILIA-008`/`-011`) |
| `EVT-MemberLeft` | Adulto saiu da família por conta própria (`CMD-LeaveFamily` ou exclusão de conta) | `memberId`, `kind` | alimentação, saúde (mesma regra de `EVT-MemberRemoved`) |
| `EVT-UserAccountDeleted` | Conta excluída (PQ-030; `RNF-PRIV-006`) | `userId` | todos os serviços e `api-agente` (apagam, de forma idempotente, os dados do usuário, inclusive os que estavam na família — ver `03-arquitetura/01-sistema/04-dados`); o próprio serviço, pela reação `account-erasure`, apaga o usuário no Cognito (`AdminDeleteUser`, fila com DLQ; cr01 IDF-001) |

## Perguntas em aberto

Decididas em 2026-12-07 (propostas aceitas): validade e uso único do convite (PQ-020, `IDF-P-01`), primeira família (PQ-022, `IDF-P-06`), uma família por conta (PQ-023, `IDF-P-05`), quem convida e promove (PQ-024, `IDF-P-08`/`IDF-P-03`), responsáveis por dependentes (PQ-025) e permissões do dependente (PQ-026). Decididas em 2026-12-08 (revisão r01 do módulo 01): desvincular e converter em adulto (PQ-027, `IDF-P-04`), dados de quem sai (PQ-029, `IDF-P-11`), nome da família (PQ-032, `IDF-P-10`), contas Google de dependentes (PQ-031, `IDF-P-16`), compartilhar no web-app (PQ-035, `IDF-P-17`). Referência original das sugestões: `IDF-P-06` e `IDF-P-05` (primeira família; uma família por conta), `IDF-P-08` e `IDF-P-03` (quem convida e promove), `IDF-P-01` (7 dias, uso único; nome só alterado depois de entrar), `IDF-P-04` (desvincular e converter em adulto), `IDF-P-11` (dados de quem sai). Ver `01-requisitos-funcionais/01-identidade-e-familia/README.md`.

1. ~~**Recuperar o link para compartilhar de novo** (`RN-IDF-CONVITE-010` × token guardado só como hash).~~ **Respondida (2026-12-09, [ADR-0041](../02-decisoes-adr/0041-token-de-convite-cifrado-com-kms.md))**: o token é guardado também cifrado com a chave KMS do serviço (contexto `familyId` + `tokenHash`), lido só por `QRY-GetInviteShareLink`.
2. ~~**Exclusão de conta:** `CMD-DeleteUserAccount` aguarda o RF de `IDF-P-13`.~~ **Respondida (PQ-030, 2026-12-07)**; RF escrito: `RF-IDF-AUTH-010`. Único administrador ou único adulto que exclui a conta exclui a família (`EVT-FamilyDeleted`, PQ-204, decidido). Adiado (PQ-215): decidir se conteúdo compartilhado criado pelo usuário (ex.: receitas) também é excluído (PQ-215; pergunta 8 de [`05-seguranca-e-autenticacao`](../05-seguranca-e-autenticacao/README.md#perguntas-em-aberto)).
