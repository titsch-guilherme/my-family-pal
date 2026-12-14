---
id: ADR-0015
status: aprovado
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google, 02-requisitos-nao-funcionais/01-sistema/seguranca, 02-requisitos-nao-funcionais/01-sistema/custos, 05-design/telas/identidade-e-familia.md]
afeta: [servico-identidade-familia, api-agente, app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0015 — Identidade com Amazon Cognito, Google federado e claims de família

## Contexto

- O login dos membros é **somente com conta Google** (iterações 1 e 3). O responsável decidiu usar **Amazon Cognito** como serviço de identidade (iteração 4).
- O assistente precisa agir com as capacidades do usuário (ADR-0017), o que exige um emissor único de tokens aceito por `/api` e `/agent`.
- Ambientes isolados por conta AWS (`prod`, `dev`, futuros `test`/`performance-test`); custo tendendo a zero sem uso.
- O backoffice precisa de perfil de acesso separado (invariante/princípio 6).
- Menores podem existir **sem conta Google**, geridos com autonomia total pelo responsável, com vínculo de conta opcional depois.

## Decisão

1. **Um Cognito User Pool de usuários finais por ambiente**, na conta do ambiente, com **Google como único IdP federado** (OIDC), login gerenciado em `auth.<domínio-do-ambiente>` e **Authorization Code + PKCE** com um app client público por plataforma (`android`, `ios`, `web-app`).
2. Access token de 15 min, refresh de 30 dias com rotação; escopos por domínio (`mfp-api/<dominio>.read|write`, `mfp-agent/chat`).
3. **Claims de família/papel** (`mfp:uid`, `mfp:memberships`, `mfp:guardian_of`) adicionadas ao access token por um gatilho **pre-token generation v2** mantido pelo `servico-identidade-familia`. Claims são dicas; a autorização final é do serviço.
4. **User Pool separado para o backoffice** por ambiente, sem cadastro aberto, MFA obrigatório, domínio e autorizador próprios.
5. **Menor sem conta = perfil gerenciado sem usuário no Cognito**; vínculo posterior por convite do tipo `link` (`CMD-AcceptInvite` liga o `userId` ao `Member` existente).

Detalhes: `03-arquitetura/01-sistema/05-seguranca-e-autenticacao/README.md`.

## Alternativas consideradas

| Opção | Prós | Contras | Motivo de não escolher |
|---|---|---|---|
| Google Sign-In direto + JWT próprio | Sem custo de IdP; seletor nativo de conta | Emissão, rotação e revogação de tokens próprias; mais código de segurança | Responsável escolheu Cognito; maior risco |
| Firebase Authentication / Identity Platform | SDKs mobile maduros, seletor nativo | Emissor fora da AWS; integração com API Gateway/IAM menos direta; dois ecossistemas de identidade | Contraria "AWS gerenciado primeiro" e a decisão do responsável |
| Auth0 / Okta | Recursos avançados (token exchange, ações) | Custo por MAU desde cedo; terceiro com dados pessoais | Custo e decisão do responsável |
| Um User Pool para todos os ambientes | Menos recursos | Quebra o isolamento por conta; usuários de dev e prod misturados | Isolamento |
| Mesmo pool para backoffice com outro app client | Menos recursos | Mesma base de usuários e políticas; erro de configuração dá acesso cruzado | Separação de perfil exigida |
| Menor com usuário "fantasma" no Cognito | Modelo uniforme | Credencial sem dono; risco e custo por MAU | Menor não autentica |

## Consequências

- (+) Um só emissor de tokens por ambiente; API Gateway valida JWT nativamente; o agente pode repassar o token do usuário.
- (+) Custo por usuário ativo; zero sem uso. Ambiente novo = novo pool por IaC.
- (−) Personalizar o access token exige plano **Essentials** do Cognito (custo por MAU a confirmar em `02-requisitos-nao-funcionais/01-sistema/custos`).
- (−) Login em aba de navegador (managed login), não seletor nativo de conta Google.
- (−) Claims podem ficar desatualizadas por até 15 min: clientes renovam o token após mudanças de família/papel; serviços verificam pertença nos próprios dados.
- (−) A App Store pode exigir uma alternativa de login (diretriz 4.8, ex.: Sign in with Apple) — se aceito, entra como segundo IdP no mesmo pool (ver `03-arquitetura/01-sistema/06-integracoes`).
- Componentes: `servico-identidade-familia` ganha o gatilho de pre-token e `CMD-RegisterUserAccount`; apps implementam PKCE e armazenamento seguro; `web-app` usa token handler (proposto); IaC cria pools, domínios, resource servers e clientes por ambiente.

## Evolução decidida (2026-12-07)

Respostas do responsável na revisão da iteração 05. **Não mudam a decisão acima**; fecham pontos que ela deixava em aberto e registram direções futuras. Detalhes em [`05-seguranca-e-autenticacao/README.md`](../05-seguranca-e-autenticacao/README.md).

| Tema | Decisão do responsável | Efeito na arquitetura |
|---|---|---|
| UX de login (PQ-060) | Cognito **managed login** em aba do navegador é aceitável | Mantém o item 1; seletor nativo de contas Google não é requisito |
| Plano do Cognito (PQ-061) | Plano **Essentials** aceito | Claims de família no **access token** via pre-token generation v2 (item 3), como proposto; custo por MAU entra em `02-requisitos-nao-funcionais/01-sistema/custos` |
| Acesso ao `dev` (PQ-073) | Por enquanto **só contas Google convidadas**, com possibilidade de WAF/allowlist de IP | Mecanismo proposto abaixo |
| Permissões entre adultos (PQ-028, PQ-144) | Todos os adultos da família **veem e editam** os dados uns dos outros, inclusive medidas; menores ficam com os responsáveis | Autorização nos serviços: adulto ativo (`admin` ou `member`) da família pode ler/escrever dados de qualquer adulto da mesma família; nenhuma claim nova é necessária (`mfp:memberships` já traz o papel) |
| Responsáveis e menores (PQ-025, PQ-026) | Todo administrador é responsável por todo menor; menor com conta vê os próprios dados e o cardápio, registra o próprio progresso, não altera metas, não convida, não sai | `mfp:guardian_of` = todos os menores da família para cada `admin`; o assistente herda as mesmas restrições (ADR-0017) |
| Exclusão de conta (PQ-030) | O perfil tem **"Sair da família"** e **"Excluir conta"**; excluir a conta também exclui os dados do usuário dentro da família | Fluxo proposto abaixo |
| Contas nativas e vínculo (PQ-059) | **Backlog separado** (não implementar agora): criar usuário com e-mail e senha, vincular conta Google a usuário existente, criar senha para usuário Google | Direção abaixo |

### `dev` só com contas Google convidadas (proposto)

1. **Allowlist no login.** No pool `mfp-dev-users`, um gatilho **Pre sign-up** rejeita o primeiro login federado (`PreSignUp_ExternalProvider`) cujo e-mail verificado pelo Google não esteja na allowlist. O gatilho de **pre-token generation** (já existente) revalida a allowlist a cada emissão de token, o que cobre a remoção de alguém da lista (fail closed).
2. **Onde fica a lista.** Parâmetro do SSM Parameter Store (ex.: `/mfp/dev/auth/allowed-emails`, tier padrão, sem custo), mantido pelo responsável fora do repositório (e-mails são dados pessoais; AGENTS.md regra 9). Alternativa equivalente: tabela de convites de `dev` no `servico-identidade-familia`.
3. **Ligado por ambiente.** Configuração de ambiente (ex.: `auth.restrictToAllowlist: true` em `codigo/infra/envs/dev`); em `prod` fica desligado, sem mudança de código (ver [`07-devops/ambientes`](../../../07-devops/ambientes/README.md)).
4. **Opcional: allowlist de IP no WAF** da distribuição de `dev` (IP set), só se houver abuso ou varredura. Custo: incluído no plano flat-rate do CloudFront, quando usado; fora dele, ~US$ 5/mês por web ACL + US$ 1/mês por regra. Limitações: testadores com IP dinâmico ou rede móvel; o endpoint `execute-api` e o AgentCore são alcançáveis sem passar pelo WAF, mas continuam exigindo token de um usuário da allowlist ([`dominio-e-roteamento.md`](../07-infraestrutura/dominio-e-roteamento.md) §6 e §9).

### Exclusão de conta (proposto)

1. O usuário escolhe **"Excluir conta"** no perfil; a interface exige **reautenticação recente** (novo login no managed login; o serviço confere `auth_time` do token, proposta ≤ 5 min). Não é exposto ao assistente (`CMD-DeleteUserAccount` continua "não exposto").
2. Se o usuário está numa família, o `servico-identidade-familia` executa antes a saída com as regras de `CMD-LeaveFamily` (o último administrador com outros adultos precisa promover alguém antes; se é o único adulto ativo, a família é excluída com `EVT-FamilyDeleted`).
3. O serviço marca a conta como `deleting` (o gatilho de pre-token passa a negar tokens), encerra as sessões (`AdminUserGlobalSignOut`) e publica `EVT-UserAccountDeleted`.
4. Cada serviço consome o evento de forma **idempotente** e exclui os dados do usuário, **inclusive os que ficaram na família** (alimentação, saúde e histórico de conversa do `api-agente`); falhas vão para DLQ com alarme. Registros de auditoria seguem a retenção de `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (pseudonimizados).
5. Por fim, `AdminDeleteUser` remove o usuário do Cognito. O pedido fica registrado (data, conclusão, sem dado pessoal) para provar o prazo de `RNF-PRIV-006`.

"Sair da família" (`CMD-LeaveFamily`) continua separado: a conta permanece e o usuário pode criar ou entrar em outra família.

### Contas nativas e vínculo de contas — direção para o backlog (PQ-059, não implementado)

> **Detalhado pelo [ADR-0071](0071-login-por-email-e-senha-atras-de-toggle.md) (proposto, 2026-12-14)** para e-mail e senha e para o vínculo do Google; criar senha para usuário Google segue nesta direção, no backlog.

- **Pool com IdP nativo + federado.** O mesmo User Pool passa a aceitar usuários nativos (e-mail e senha, com verificação de e-mail) além do Google. Exige envio de e-mail pelo Cognito via Amazon SES (o e-mail padrão do Cognito tem cota baixa), o que hoje não existe em [`06-integracoes`](../06-integracoes/README.md), e políticas de senha/MFA no RNF de segurança.
- **Vincular Google a usuário existente.** No primeiro login com Google, o Pre sign-up (`PreSignUp_ExternalProvider`) encontra um usuário nativo com o mesmo e-mail **verificado** e chama `AdminLinkProviderForUser`, ligando a identidade Google ao usuário nativo; o login passa a devolver o mesmo `sub` e o mesmo `userId`.
- **Criar senha para usuário Google.** Um usuário puramente federado não tem senha no Cognito. A senha exige criar um usuário nativo com o mesmo e-mail e vincular a ele a identidade Google; como o Cognito só vincula uma identidade federada que ainda não existe como usuário no pool, o usuário federado atual precisa ser recriado/removido no processo.
- **Consequência para o modelo de dados:** o `userId` interno continua desacoplado do `sub` do Cognito (já é assim, `04-dados`); o `servico-identidade-familia` deve aceitar mais de uma identidade por `userId` e trocar o `sub` mapeado sem perder família nem dados.
- **App Store (diretriz 4.8):** se conta própria com e-mail e senha basta como alternativa ao Google ou se Sign in with Apple continua necessário é questão separada, a verificar antes da submissão; não decidida aqui.
