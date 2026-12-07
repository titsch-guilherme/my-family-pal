---
id: RNF-PRIV
status: proposto
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README, 01-requisitos-funcionais/01-identidade-e-familia]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-07
---
# privacidade-e-conformidade

## Descrição

O produto trata dados pessoais de famílias, **dados de saúde** (peso, medidas, exercícios, restrições e metas alimentares, medicação no futuro) e **dados de menores**. A referência legal é a LGPD (Lei 13.709/2018): dados de saúde são dados pessoais sensíveis (art. 11) e o tratamento de dados de crianças e adolescentes exige atenção especial ao melhor interesse e, para crianças, consentimento específico de um dos pais ou responsável (art. 14). Este documento é a **fonte** para todos os outros que tratem esses dados; eles devem apontar para cá. Esta proposta é técnica e precisa de validação jurídica.

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-PRIV-001 | Inventário de dados pessoais e sensíveis com finalidade e base legal por categoria | Cobertura do inventário | 100% das entidades de dados classificadas (pessoal, sensível, de menor) antes de ir a produção | Revisão em `03-arquitetura/01-sistema/04-dados/` por release | servicos-cqrs, api-agente | proposto |
| RNF-PRIV-002 | Consentimento explícito, granular e revogável para dados de saúde e para uso do assistente | Registro de consentimento | Consentimento registrado com versão do texto, data e finalidade; revogação efetiva em <= 24 h; sem consentimento, funções de saúde ficam desativadas | Teste funcional; auditoria de registros | apps, web, servicos-cqrs | proposto |
| RNF-PRIV-003 | Dados de menores: responsável principal controla e consente; coleta mínima | Fluxo de consentimento do responsável | Perfil de menor só criado por adulto responsável da família; sem perfil de marketing/analytics comportamental de menores; dados do menor visíveis apenas ao responsável e ao próprio quando tiver conta | Teste de autorização; revisão jurídica | servicos-cqrs, apps, api-agente | proposto |
| RNF-PRIV-004 | Minimização: coletar apenas o necessário | Campos coletados vs. usados | Cada campo com finalidade documentada; sem campos "por precaução" | Revisão de contratos CQRS | servicos-cqrs | proposto |
| RNF-PRIV-005 | Direito de acesso e portabilidade | Prazo | Exportação dos dados do titular/família em formato estruturado (JSON/CSV) em <= 15 dias (LGPD); meta interna <= 72 h com autoatendimento | Teste de exportação | servicos-cqrs, apps | proposto |
| RNF-PRIV-006 | Direito de correção e exclusão (inclui exclusão de conta e de família) | Prazo | Exclusão efetivada em <= 30 dias nos sistemas ativos e <= 90 dias nos backups; anonimização de dados que precisem ser mantidos por obrigação legal | Teste de ponta a ponta de exclusão; checagem de backups | servicos-cqrs, api-agente | proposto |
| RNF-PRIV-007 | Retenção definida por categoria | Política | Tabela de retenção: dados de saúde e de perfil enquanto a conta existir; logs de aplicação 30 dias; auditoria conforme obrigação legal (a definir); conversas do assistente com retenção limitada e configurável (padrão 90 dias, a validar) | Revisão; expiração por TTL | servicos-cqrs, api-agente | proposto |
| RNF-PRIV-008 | Dados de saúde e conteúdo de chat não vão para telemetria, analytics nem dados de treinamento de modelos de terceiros | Fluxos de dados | 0 envios; provedor de LLM contratado sem retenção/treinamento com dados do cliente | Revisão de integrações; contrato do provedor | api-agente, observabilidade | proposto |
| RNF-PRIV-009 | Residência e transferência internacional de dados | Localização | Região de armazenamento registrada; se fora do Brasil, base legal para transferência internacional documentada | ADR de região (ver perguntas) | infra | proposto |
| RNF-PRIV-010 | Resposta a incidentes de segurança com dados pessoais | Prazo | Procedimento de incidente com triagem em <= 24 h e comunicação à ANPD e aos titulares em prazo razoável (referência de 3 dias úteis, a validar com jurídico) | Simulação anual | todos | proposto |
| RNF-PRIV-011 | Política de privacidade e termos acessíveis, em linguagem simples, em pt-BR | Presença | Links na landing, nos apps e no fluxo de login; versão registrada | Revisão por release | landing-page, apps, web | proposto |
| RNF-PRIV-012 | Encarregado (DPO) e canal do titular | Contato | Canal publicado; responsável nomeado antes do lançamento público | Checklist de lançamento | governança | proposto |
| RNF-PRIV-013 | Acesso do backoffice a dados de usuário é mínimo, justificado e auditado | Registros de acesso | 100% dos acessos a dados pessoais pelo admin registrados em auditoria com motivo; sem acesso a dados de saúde por padrão | Revisão de logs de auditoria | web-admin-app, servicos-cqrs | proposto |

## Cenários de qualidade

### Cenário 1: exclusão de conta
- Fonte: responsável da família solicita excluir a conta e todos os dados.
- Resposta: dados dos membros (incluindo menores) removidos ou anonimizados nos prazos; confirmação ao solicitante; Cognito e demais sistemas incluídos.
- Medida: RNF-PRIV-006.

### Cenário 2: menor sem conta Google
- Fonte: adulto cadastra um menor.
- Resposta: perfil gerenciado sem login; dados de saúde só visíveis ao responsável; sem uso do menor em analytics.
- Medida: RNF-PRIV-003.

## Estratégia de verificação

Inventário de dados versionado, testes automatizados de exclusão/exportação, revisão jurídica antes de produção, varredura de telemetria (RNF-OBS-003), auditoria periódica de acesso admin.

## Componentes afetados

Todos. Em especial `servicos-cqrs` (dados), `api-agente` (conversas, LLM), `web-admin-app` (acesso), apps e web (consentimento), landing (política).

## Perguntas em aberto

- Validação jurídica das interpretações de LGPD (consentimento para menores entre 12 e 18 anos, base legal para saúde).
- Região primária (`sa-east-1` favorece dados no Brasil) e provedor de LLM: haverá transferência internacional?
- Retenção de auditoria (a arquitetura propõe 1 ano em `03-arquitetura/01-sistema/04-dados` e no ADR-0014) e confirmação do padrão de 90 dias para conversas proposto neste RNF; política exata (PQ-052).
- Quem será o encarregado (DPO) e onde ele atua?
- Menor que atinge a maioridade: como migrar o perfil para conta própria?
