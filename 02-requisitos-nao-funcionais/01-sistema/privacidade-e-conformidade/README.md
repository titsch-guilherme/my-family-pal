---
id: RNF-PRIV
status: aprovado
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README, 01-requisitos-funcionais/01-identidade-e-familia]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-24
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---
# privacidade-e-conformidade

## Descrição

O produto trata dados pessoais de famílias, **dados de saúde** (peso, medidas, exercícios, restrições e metas alimentares, medicação no futuro) e **dados de dependentes**. O mercado primário são os **EUA** e o secundário o **Brasil** (PQ-001), com dados armazenados em `us-east-1` (PQ-067). As referências são: nos EUA, a **COPPA** e as **leis estaduais** de privacidade e de dados de dependentes, além da privacidade de saúde de forma geral (PQ-147); no Brasil, a **LGPD** (Lei 13.709/2018) para usuários brasileiros, agora com **transferência internacional**, já que os dados ficam nos EUA (dados de saúde são sensíveis, art. 11; dados de crianças e adolescentes, art. 14). Este documento é a **fonte** para todos os outros que tratem esses dados; eles devem apontar para cá. Esta proposta é técnica: **a validação jurídica (PQ-050) e as políticas infantis das lojas (PQ-054) estão adiadas** (ver `09-memoria-multi-sessao/decisoes-adiadas.md`); nenhuma interpretação jurídica é afirmada aqui, e as metas de prazo abaixo são referências técnicas a validar.

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-PRIV-001 | Inventário de dados pessoais e sensíveis com finalidade e base legal por categoria | Cobertura do inventário | 100% das entidades de dados classificadas (pessoal, sensível, de dependente) antes de ir a produção | Revisão em `03-arquitetura/01-sistema/04-dados/` por release | servicos-cqrs, api-agente | proposto |
| RNF-PRIV-002 | Consentimento explícito, granular e revogável para dados de saúde e para uso do assistente | Registro de consentimento | Consentimento registrado com versão do texto, data e finalidade; revogação efetiva em <= 24 h; sem consentimento, funções de saúde ficam desativadas | Teste funcional; auditoria de registros | apps, web, servicos-cqrs | proposto |
| RNF-PRIV-003 | Dados de dependentes: responsável principal controla e consente; coleta mínima | Fluxo de consentimento do responsável | Perfil de dependente só criado por administrador da família (responsável por todos os dependentes, PQ-024/025); sem perfil de marketing/analytics comportamental de dependentes; dados do dependente visíveis e editáveis pelos adultos/responsáveis da família e ao próprio quando tiver conta (dependente com conta vê os próprios dados e o cardápio, PQ-026) | Teste de autorização; revisão jurídica | servicos-cqrs, apps, api-agente | proposto |
| RNF-PRIV-004 | Minimização: coletar apenas o necessário | Campos coletados vs. usados | Cada campo com finalidade documentada; sem campos "por precaução" | Revisão de contratos CQRS | servicos-cqrs | proposto |
| RNF-PRIV-005 | Direito de acesso e portabilidade | Prazo | Exportação dos dados do titular/família em formato estruturado (JSON/CSV) em <= 15 dias (referência da LGPD, a validar; para os EUA, prazos por lei estadual a definir na validação jurídica adiada); meta interna <= 72 h com autoatendimento | Teste de exportação | servicos-cqrs, apps | proposto |
| RNF-PRIV-006 | Direito de correção e exclusão (inclui "Sair da família", "Excluir conta" no perfil do usuário e exclusão da família; PQ-030) | Prazo; escopo | Ao **excluir a conta, os dados do usuário dentro da família também são excluídos** (não só o acesso); "Sair da família" é etapa anterior e separada; exclusão efetivada em <= 30 dias nos sistemas ativos e <= 90 dias nos backups; anonimização apenas de dados que precisem ser mantidos por obrigação legal (a definir com o jurídico, adiado) | Teste de ponta a ponta de exclusão; checagem de backups | servicos-cqrs, api-agente | proposto |
| RNF-PRIV-007 | Retenção definida por categoria | Política | Tabela de retenção: dados de saúde e de perfil enquanto a conta existir; logs de aplicação 30 dias; auditoria conforme obrigação legal (a definir); conversas do assistente: histórico por usuário, **visível só ao próprio usuário, que pode apagá-lo**, retido por 90 dias (PQ-039; validação jurídica da retenção em PQ-052, adiada) | Revisão; expiração por TTL | servicos-cqrs, api-agente | proposto |
| RNF-PRIV-008 | Dados de saúde e conteúdo de chat não vão para telemetria, analytics nem dados de treinamento de modelos de terceiros | Fluxos de dados | 0 envios; provedor de LLM contratado sem retenção/treinamento com dados do cliente | Revisão de integrações; contrato do provedor | api-agente, observabilidade | proposto |
| RNF-PRIV-009 | Residência e transferência internacional de dados | Localização | Região primária `us-east-1` (ADR-0002); inferência do LLM só dentro dos Estados Unidos (`DEC-1001`, PQ-053); para usuários brasileiros, a transferência internacional para os EUA tem base legal (LGPD) documentada antes de atender o Brasil | ADR-0002; revisão jurídica (adiada) | infra | proposto |
| RNF-PRIV-010 | Resposta a incidentes de segurança com dados pessoais | Prazo | Procedimento de incidente com triagem em <= 24 h e comunicação à ANPD e aos titulares em prazo razoável (referência de 3 dias úteis, a validar com jurídico) | Simulação anual | todos | proposto |
| RNF-PRIV-011 | **Termos de uso e política de privacidade** (a definir, PQ-051), em linguagem simples, em en-US e pt-BR | Presença | Links na landing, nos apps e no fluxo de login; versão registrada; texto final pendente de definição pelo responsável e de validação jurídica (adiada) | Revisão por release | landing-page, apps, web | proposto |
| RNF-PRIV-012 | Encarregado (DPO) e canal do titular | Contato | Canal publicado; responsável nomeado antes do lançamento público | Checklist de lançamento | governança | proposto |
| RNF-PRIV-013 | Acesso do backoffice a dados de usuário é mínimo, justificado e auditado | Registros de acesso | 100% dos acessos a dados pessoais pelo admin registrados em auditoria com motivo; sem acesso a dados de saúde por padrão | Revisão de logs de auditoria | web-admin-app, servicos-cqrs | proposto |
| RNF-PRIV-014 | Consentimento de cookies e rastreadores nos frontends web (landing, web-app, web-admin-app), incluindo o Google Analytics 4 (RNF-OBS-009) | Comportamento | Nenhum cookie/script não essencial (inclusive GA4) antes de consentimento; recusa tão fácil quanto aceite; escolha lembrada e revogável; sem GA4 em sessões de dependentes identificados; sem PII nem dados de saúde nos eventos | Varredura de requisições e cookies antes/depois do consentimento | landing-page, web-app, web-admin-app | proposto |
| RNF-PRIV-015 | Aviso (disclaimer) ao marcar que o novo membro é menor de idade (PQ-051) | Presença | O aviso aparece sempre que o administrador marca o novo membro como dependente, antes de concluir; o aceite registra versão do texto, data e quem aceitou; texto final a definir | Teste funcional; revisão do texto | apps, web, servicos-cqrs | proposto |
| RNF-PRIV-016 | Conformidade com COPPA e leis estaduais dos EUA para dados de dependentes e privacidade de saúde nos EUA | Checklist | Requisitos a derivar da COPPA/leis estaduais antes do lançamento nos EUA; **pendência: validação jurídica (PQ-050) e políticas infantis das lojas (PQ-054) adiadas** (`09-memoria-multi-sessao/decisoes-adiadas.md`); até lá, vale o desenho conservador de RNF-PRIV-001 a 004 | Checklist de lançamento (depende da validação) | todos | proposto |
| RNF-PRIV-017 | Acesso entre adultos da mesma família (PQ-028/PQ-144) | Autorização | Adultos veem **e editam** todas as informações uns dos outros (inclusive medidas), sem fluxo de consentimento entre adultos; o acesso é restrito à própria família; toda edição por outro adulto registra autor (auditável) | Teste de autorização por papel; revisão de auditoria | servicos-cqrs, api-agente, apps, web | proposto |
| RNF-PRIV-018 | Dados de agendas de fora com uso mínimo | Conteúdo guardado e tempo até apagar | Só agendas escolhidas; em "Só ocupado", nenhum texto gravado; convidados e anexos nunca gravados; eventos apagados em <= 24 h após desconectar; nenhum uso em telemetria, análise ou treino de modelo; uso conforme a política de dados de usuário do Google | Teste automatizado do que é gravado e do apagamento; revisão antes da verificação do Google | servicos-cqrs, api-agente | proposto |
| RNF-PRIV-019 | Notificação com conteúdo mínimo | Texto na notificação, nos eventos e nos logs; validade do token do aparelho | Só título e hora, ou texto genérico se a pessoa escolher; título cifrado no barramento; nenhum título em log; token apagado ao sair da conta ou quando recusado | Teste de contrato e de redação de log; inspeção em aparelho | servicos-cqrs, app-android, app-ios | proposto |

## Cenários de qualidade

### Cenário 1: exclusão de conta
- Fonte: usuário solicita excluir a própria conta (após "Sair da família", se aplicável).
- Resposta: o usuário usa "Excluir conta" no perfil; os dados dele dentro da família também são excluídos (e a conta no Cognito) nos prazos; dependentes só saem por ação de administrador; confirmação ao solicitante.
- Medida: RNF-PRIV-006.

### Cenário 2: dependente sem conta Google
- Fonte: administrador cadastra um dependente.
- Resposta: perfil gerenciado sem login; aviso (disclaimer) mostrado ao marcar dependente; dados visíveis aos responsáveis/adultos da família; sem uso do dependente em analytics.
- Medida: RNF-PRIV-003.

## Estratégia de verificação

Inventário de dados versionado, testes automatizados de exclusão/exportação, revisão jurídica antes de produção, varredura de telemetria (RNF-OBS-003), auditoria periódica de acesso admin.

## Componentes afetados

Todos. Em especial `servicos-cqrs` (dados), `api-agente` (conversas, LLM), `web-admin-app` (acesso), apps e web (consentimento), landing (política).

## Perguntas em aberto

- **Adiado:** validação jurídica (PQ-050: COPPA, leis estaduais dos EUA, LGPD, consentimento de dependentes, base legal para saúde) e políticas infantis das lojas (PQ-054); ver `09-memoria-multi-sessao/decisoes-adiadas.md`.
- Região primária definida (`us-east-1`); provedor de LLM adiado (ADR-0024): haverá transferência internacional adicional? (PQ-053: inferência só dentro dos Estados Unidos, `DEC-1001`.)
- Conteúdo dos termos de uso e da política de privacidade (PQ-051) e do aviso ao marcar dependente.
- Retenção de auditoria (a arquitetura propõe 1 ano em `03-arquitetura/01-sistema/04-dados` e no ADR-0014) e confirmação do padrão de 90 dias para conversas proposto neste RNF; política exata (PQ-052).
- Quem será o encarregado (DPO) e onde ele atua?
- Menor que atinge a maioridade: como migrar o perfil para conta própria?
