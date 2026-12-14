---
id: ARQ-OBS-FLAGS
status: aprovado
deriva_de: [ARQ-OBS, 02-requisitos-nao-funcionais/01-sistema/manutenibilidade]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Feature toggles

Decisão em [ADR-0013](../02-decisoes-adr/0013-feature-toggles.md). Comparativo de ferramentas na seção 3.6 do [`README.md`](README.md).

## 1. Tipos de flag

| Tipo | Vida | Exemplo | Quem muda |
|---|---|---|---|
| **Release** (liberação gradual) | Dias a semanas; **remover após 100%** | Novo cardápio semanal para 10% das famílias | Engenharia |
| **Kill switch / operacional** | Longa (permanente, poucas) | Desligar uma ferramenta do assistente (ex.: `generate_weekly_menu`); limite de tokens; pausar o assistente de uma pessoa ou família e exigir confirmação a mais numa ferramenta, só para cima (perfil `agent-controls`, ADR-0072, proposto); desligar o GA4 no `web-app`/`web-admin-app` (`telemetria.ga4.enabled`; na landing, ID de medição vazio na configuração de build) | Engenharia/operação |
| **Experimento** | Semanas | Variante de onboarding | Produto |
| **Permissão/plano** | Permanente | Recurso disponível por plano | **Não é flag**: é regra de negócio (autorização/entitlements nos serviços) |
| **Config de build** (estática) | Por deploy | Landing page | Variável de ambiente/SSM |

Flags **não** substituem autorização: nunca usar flag para decidir acesso a dado de família; o serviço de destino sempre autoriza (invariante do assistente).

## 2. Fonte de verdade: uma por flag

Regra: **cada flag tem exatamente um sistema de origem**, declarado no catálogo; os demais consumidores recebem valor derivado, nunca editam.

| Escopo da flag | Fonte de verdade | Como os clientes consomem |
|---|---|---|
| Backend (serviços CQRS, api-agente), comportamento que afeta mais de uma plataforma | **AWS AppConfig** (perfil de feature flags por ambiente) | Lambda: extensão AppConfig (cache local; poll ≥ 60 s). Apps e web: endpoint `GET /api/flags` (avaliação no servidor, por usuário/versão do app; cache curto/ETag) |
| Web (`web-app`, `web-admin-app`) | AppConfig, via `/api/flags` (o navegador **não** chama AppConfig direto: evita custo por "configuração recebida" e credenciais no cliente) | Carrega ao iniciar a sessão; valor padrão local se falhar (fail-safe) |
| Somente mobile (UI, rollout por versão, forçar atualização, A/B de tela) | **Firebase Remote Config** | SDK nativo; valores padrão embutidos no app |
| Landing page | Sem flags dinâmicas; configuração de build | — |

Para uma flag que precisa afetar app e backend, a origem é AppConfig e o app recebe o valor por `/api/flags`; ela **não** é duplicada no Remote Config. Isso elimina divergência entre fontes.

### Camada de avaliação

- Código de produto chama uma interface mínima (`FlagClient.isEnabled(key, context, default)`), não o SDK do fornecedor.
- **OpenFeature** é a API alvo dessa interface onde existir provider maduro (AppConfig e Remote Config). Se algum provider estiver imaturo, a interface própria fica como adaptador fino com a mesma assinatura (migração trivial depois). Validar na adoção: ver ADR-0013.
- Contexto de avaliação: `env`, versão do app, plataforma, `family_hash`/`actor_hash` pseudonimizados. Sem dados pessoais.

## 3. Catálogo e ciclo de vida

Catálogo em `codigo/contratos/flags/flags.json` (um arquivo, versionado, revisado em PR); o IaC/CI sincroniza com AppConfig e Remote Config conforme o campo `source`. Campos:

Implementado na primeira flag (ADR-0066, 2026-12-13): a pilha `flags` do CDK (`codigo/infra/lib/flags-stack.ts`) publica o catálogo como perfil `AWS.AppConfig.FeatureFlags` em `mfp-<env>-flags`; os serviços leem pelo `@mfp/service-kit/flags`; o `/api/flags` deste documento é a consulta pública `QRY-GetFeatureFlags` do `servico-identidade-familia` (`GET /api/family/v1/queries/GetFeatureFlags`), que só devolve as flags marcadas para clientes. Flag com `lockedOffIn` não pode ser publicada ligada naquele ambiente: o `cdk synth` falha.

| Campo | Obrigatório | Descrição |
|---|---|---|
| `key` | sim | `dominio.funcionalidade.acao` em kebab/snake (ex.: `alimentacao.cardapio-v2.enabled`) |
| `type` | sim | `release`, `kill-switch`, `experiment` |
| `source` | sim | `appconfig` ou `remote-config` |
| `owner` | sim | Pessoa/equipe |
| `created` / `expires` | sim para `release` e `experiment` | Data limite de remoção |
| `default` | sim | Valor seguro em caso de falha de leitura |
| `components` | sim | Componentes que leem a flag |
| `ticket` | recomendado | Item de backlog de remoção |

Ciclo de vida: **criar** (PR + catálogo; default desligado) → **liberar** (dev → prod, percentual/segmento) → **estabilizar** (100% por um ciclo de release sem incidente) → **remover** (retirar código e entrada do catálogo, depois da config). Regras:

- Máximo de flags `release` ativas: 15 (sugestão), revisado mensalmente.
- Flag `release` passou de `expires`: teste de CI e alerta no backlog falham/avisam; remoção é item de dívida técnica.
- Kill switches têm teste que exercita o caminho "desligado".
- Mudanças em prod via AppConfig usam estratégia de deploy gradual com **rollback automático** por alarme do CloudWatch (taxa de erro do serviço); alterações ficam auditadas (CloudTrail).
- Flags de depuração (log `DEBUG`, tracing 100%) são `kill-switch`/`release` com `expires` de 24-72 h.

## 4. Custo e riscos

- AppConfig: pagamento por requisição e por configuração recebida (US$ 0,0008); com extensão Lambda e `/api/flags` com cache, o custo esperado é desprezível. Calcular antes de aumentar a frequência de polling.
- Remote Config: sem custo até 100 mil fetches/dia; os SDKs já fazem cache e *throttling* por padrão.
- Risco de acoplamento a duas ferramentas: mitigado pela regra de fonte única e pela interface `FlagClient`.

## 5. Perguntas em aberto

1. Maturidade dos providers OpenFeature (AppConfig e Remote Config) por linguagem (Node.js/TypeScript no back-end conforme ADR-0016; Kotlin, Swift e JS nos clientes): validar na prova de conceito.
2. Experimentos A/B: quem decide e com qual base legal (LGPD) para segmentação? Sugestão inicial: sem A/B até haver base de usuários.
3. ~~Linguagem dos serviços~~: encaminhada — o [ADR-0016](../02-decisoes-adr/0016-linguagem-e-runtime-do-back-end.md) propõe TypeScript em Node.js (Powertools for TypeScript + SDK OpenFeature para Node.js), aguardando aprovação.
