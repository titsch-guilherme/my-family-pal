---
id: RNF-SEG
status: aprovado
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README, 03-arquitetura/01-sistema/05-seguranca-e-autenticacao]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-24
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---
# seguranca

## Descrição

Autenticação, autorização, isolamento, proteção de dados e segredos. Identidade via Amazon Cognito (login por conta Google como IdP federado, Authorization Code + PKCE). Isolamento de ambientes por contas AWS separadas (Organizations). A `api-agente` tem requisitos próprios em [`seguranca-do-agente`](../../02-por-componente/api-agente/seguranca-do-agente/README.md). Privacidade em [privacidade-e-conformidade](../privacidade-e-conformidade/README.md). Arquitetura em `03-arquitetura/01-sistema/05-seguranca-e-autenticacao/` e `07-infraestrutura/`.

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-SEG-001 | Cada ambiente em conta AWS própria, com isolamento de rede e de dados | Recursos compartilhados entre `dev` e `prod` | 0 compartilhamento de dados, rede, roles ou User Pools; só `mfp-shared` (zona DNS, artefatos) e `mfp-security` (logs) são transversais | Revisão de IaC; AWS Config; SCPs | infra | proposto |
| RNF-SEG-002 | Menor privilégio em IAM | Permissões amplas | 0 políticas com `*:*` em roles de workload; roles por função; SCPs de guarda na organização; análise IAM Access Analyzer sem achados críticos | Access Analyzer; revisão de PR | infra, servicos-cqrs, api-agente | proposto |
| RNF-SEG-003 | Acesso humano sem chaves de longa duração | Credenciais estáticas | 0 access keys de usuário IAM; acesso via IAM Identity Center; CI via OIDC com roles por conta | Auditoria IAM | infra | proposto |
| RNF-SEG-004 | MFA obrigatório para administradores (AWS e backoffice) | % de contas admin com MFA | 100% (AWS Identity Center e `admin.my-family-pal.com`); MFA resistente a phishing (passkey/FIDO2) preferido | Auditoria periódica | infra, web-admin-app | proposto |
| RNF-SEG-005 | Criptografia em trânsito | Protocolo | TLS 1.2+ (preferir 1.3) em todo tráfego; HSTS nos domínios; sem HTTP em claro | Varredura TLS; testes de borda | todos | proposto |
| RNF-SEG-006 | Criptografia em repouso | Cobertura | 100% de dados (tabelas, S3, filas, logs) criptografados com KMS (chaves gerenciadas; CMK para dados de saúde, a decidir) | AWS Config | servicos-cqrs, infra | proposto |
| RNF-SEG-007 | Segredos fora do código e do repositório | Segredos em repositório | 0; uso de Secrets Manager/SSM; rotação de segredos de longa duração a cada 90 dias; varredura de segredos no CI | Varredura (gitleaks) no CI | todos | proposto |
| RNF-SEG-008 | Autenticação e autorização em toda requisição | Endpoints sem autorização | 0 endpoints privados sem validação de token; autorização final no serviço de destino (RBAC por família/papel) | Testes de autorização; revisão de contratos | servicos-cqrs, api-agente | proposto |
| RNF-SEG-009 | Tokens e sessões seguros | Tempo de vida | Access token <= 60 min; refresh com rotação; revogação ao sair/excluir conta; armazenamento em Keychain/Keystore, nunca em `localStorage` para refresh | Revisão de código; testes | apps, web | proposto |
| RNF-SEG-010 | Proteção de borda | WAF e rate limit | AWS WAF nas distribuições com regras gerenciadas (OWASP), rate limit e bloqueio de bots abusivos; S3 privado com OAC | Teste de regras | infra | proposto |
| RNF-SEG-011 | Cabeçalhos de segurança e proteção web | CSP, X-Content-Type-Options, frame-ancestors, CORS restritivo | Nota A em scanner de cabeçalhos; CORS apenas para origens próprias | Teste automatizado | web-app, web-admin-app, landing-page | proposto |
| RNF-SEG-012 | Segurança no ciclo de desenvolvimento | Vulnerabilidades | SAST, SCA e varredura de IaC no CI; sem achado crítico/alto aberto > 14 dias; modelagem de ameaças por componente novo | CI | todos | proposto |
| RNF-SEG-013 | Auditoria e detecção na conta de segurança | Cobertura | CloudTrail organizacional, GuardDuty, Security Hub e Config ativos em todas as contas, enviados a `mfp-security` | AWS Config | infra | proposto |
| RNF-SEG-014 | Links de convite seguros | Entropia/validade | Token de convite com >= 128 bits, expiração de 7 dias (PQ-020), uso único, revogável, nunca contém PII | Teste funcional e de segurança | servicos-cqrs, apps | proposto |
| RNF-SEG-016 | Ambiente `dev` restrito por padrão (PQ-073) | Quem acessa | Só contas Google convidadas (lista explícita no User Pool de `dev`; sem auto-cadastro); WAF/allowlist de IP possível, mas não obrigatório por enquanto; `prod` não é afetado | Teste de login com conta não convidada em `dev` (deve ser negado) | infra, servicos-cqrs, web | proposto |
| RNF-SEG-017 | Exclusão de conta remove também os dados do usuário na família (PQ-030) | Dados remanescentes | 0 dados pessoais do usuário na família após a exclusão (prazos de RNF-PRIV-006); tokens revogados (RNF-SEG-009) | Teste ponta a ponta de exclusão | servicos-cqrs, api-agente | proposto |
| RNF-SEG-018 | Autorização entre adultos da família (PQ-028/PQ-144) | Regra de acesso | RBAC por família/papel: adultos veem e editam dados uns dos outros; dependentes com conta veem só os próprios dados e o cardápio e não alteram metas, convidam nem saem (PQ-026); nada fora da família | Testes de autorização por papel (adulto, dependente, admin) | servicos-cqrs, api-agente | proposto |
| RNF-SEG-019 | Entrada por senha só atrás do toggle e contas de teste só em `dev` (ADR-0066, ADR-0071; `RF-IDF-TESTE-003`, `RF-IDF-SENHA-009`) | Caminhos de entrada por senha com o toggle desligado; API de contas de teste fora de `dev` | Todos os ambientes: 100% dos cadastros, logins por senha, pedidos de código e renovações de conta só com senha recusados com `auth.password-sign-in.enabled` desligado ou ilegível; login com Google inalterado. `prod`: toggles começam desligados, 0 rotas `CreateTestAccount`/`DeleteTestAccount`, `synth` falha se `testAccounts` for ligado, 0 usuários do domínio `e2e.my-family-pal.test`. `dev`: cadastro só para a lista de convidados. Chave de teste e senhas fora do repositório e dos logs | Teste de snapshot/asserção da IaC por ambiente; testes dos gatilhos do Cognito e dos handlers (toggle ligado, desligado, ilegível, `prod`); varredura de segredos no CI | servico-identidade-familia, infra, app-android, app-ios, web-app | proposto |
| RNF-SEG-020 | Senha e tentativas (ADR-0071; `RF-IDF-SENHA-004` a `-007`) | Política de senha, bloqueio e sessões | Senha de 10 a 64 caracteres, sem regra de composição, recusada se igual ao e-mail ou na lista de senhas comuns (NIST SP 800-63B); senha nunca em log, telemetria ou resposta; bloqueio do Cognito depois de 5 falhas seguidas, até 15 min; no máximo 5 códigos por e-mail por hora; códigos de 6 dígitos com validade de 24 h (confirmação) e 1 h (nova senha); trocar ou redefinir a senha encerra as outras sessões em até 15 min (validade do access token; o refresh token é revogado na hora); conta não confirmada apagada em 7 dias | Testes do serviço (regras de senha, limite de códigos, encerramento de sessões); asserção da IaC (política do pool, validade dos códigos); teste em dev do bloqueio do Cognito; varredura de logs por senha | servico-identidade-familia, infra, app-android, app-ios, web-app | proposto |
| RNF-SEG-015 | Backoffice com acesso restrito | Exposição | Subdomínio dedicado, pool Cognito separado, papéis de admin; sem acesso de usuários finais; acesso por IP/VPN opcional | Teste de autorização | web-admin-app | proposto |
| RNF-SEG-016 | Credenciais de agendas de fora protegidas | Onde os tokens e links aparecem; escopo pedido | Cifrados com chave KMS própria; 0 ocorrência em resposta, log ou evento; só escopos de leitura; revogados ao desconectar | Teste de contrato; varredura de log; revisão de IAM | servicos-cqrs, infra | proposto |
| RNF-SEG-017 | Busca de link não alcança a rede interna | Destinos e limites aceitos | Só HTTPS na porta 443 e IP público, conferido também em redirecionamentos; <= 3 redirecionamentos, 10 s, 5 MB e 5.000 eventos | Teste automatizado com endereços internos, redirecionamento e arquivo grande | servicos-cqrs | proposto |

## Cenários de qualidade

### Cenário 1: credencial vazada de desenvolvedor
- Fonte: laptop de um desenvolvedor comprometido.
- Resposta: sem chave estática; sessão do Identity Center expira e exige MFA; escopo limitado a `dev`; CloudTrail registra.
- Medida: RNF-SEG-003/004/013.

### Cenário 2: usuário de uma família acessa dados de outra
- Fonte: usuário autenticado altera IDs na requisição.
- Resposta: serviço nega (403/404) pelo vínculo família/papel; evento de auditoria.
- Medida: RNF-SEG-008.

## Estratégia de verificação

Testes de autorização automatizados, SAST/SCA/IaC scan no CI, AWS Config/SCPs, revisão de IAM trimestral, teste de intrusão antes do lançamento público.

## Componentes afetados

Todos. Requisitos mais estritos por componente em [`../../02-por-componente/`](../../02-por-componente/README.md).

## Perguntas em aberto

- CMK dedicada por ambiente para dados de saúde (custo de KMS vs. proteção)?
- Tempo de vida de tokens e política de sessão do backoffice.
- Haverá teste de intrusão externo antes do lançamento?
