---
id: RNF-AGENTE
status: proposto
deriva_de: [02-requisitos-nao-funcionais/README, 02-requisitos-nao-funcionais/01-sistema/README, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente, servicos-cqrs]
atualizado: 2026-12-07
---
# api-agente

Assistente de IA em `my-family-pal.com/agent`, isolado dos microsserviços (invariante 4). Orquestra ferramentas expostas por contratos CQRS, com a identidade do usuário (Cognito). Segurança detalhada em [`seguranca-do-agente/`](seguranca-do-agente/README.md). Dados de saúde, dependentes e conversas: [privacidade-e-conformidade](../../01-sistema/privacidade-e-conformidade/README.md).

| ID | Requisito | Métrica | Meta (proposta) | Verificação | restringe | Status |
|---|---|---|---|---|---|---|
| RNF-AGENTE-SEG-001 | O agente age somente com as capacidades do usuário autenticado | Ações fora do escopo do usuário | 0; token do usuário (ou derivado com escopo reduzido) repassado aos serviços; nunca credencial de serviço ampla; ferramentas filtradas pelo papel | Testes negativos de escopo; ver `seguranca-do-agente` | RNF-SEG-008 | proposto |
| RNF-AGENTE-SEG-002 | Confirmação explícita para ações sensíveis/destrutivas | Ações sensíveis sem confirmação | 0; confirmação mostra o que será feito, com resumo gerado pelo sistema (não pelo LLM); somente por botão, válida por 5 min ou até novo pedido; lote > 5 alterações pede confirmação com lista; exclusão em massa só pela interface (PQ-040/041; detalhe em `seguranca-do-agente`) | Testes de fluxo; avaliação | RNF-SEG-008 | proposto |
| RNF-AGENTE-CUSTOS-001 | Limites de custo/tokens por turno, usuário e família | Tokens | Máximo de tokens por turno (entrada 8k / saída 1k, a calibrar); número máximo de chamadas de ferramenta por turno (ex.: 8); teto mensal por família (ver RNF-CUSTOS-006: meta US$ 1, teto US$ 3 por família/mês, PQ-038; consumo exposto no dashboard de RNF-CUSTOS-011); degradação ao atingir | Teste de limites; métrica de tokens | RNF-CUSTOS-006 | proposto |
| RNF-AGENTE-DESEMP-001 | Latência do primeiro token | p95 | <= 2,5 s p95 com streaming (inclui cold start); resposta completa simples <= 12 s p95; timeout de turno 60 s | Sintético; métrica | RNF-DESEMP-004 | proposto |
| RNF-AGENTE-OBS-001 | Auditoria de cada ação do agente | Cobertura | 100% das chamadas de ferramenta registradas: usuário, família, ferramenta, parâmetros (sem conteúdo sensível), resultado, confirmação, `trace_id`; imutável na conta de segurança | Verificação de auditoria | RNF-OBS-007 | proposto |
| RNF-AGENTE-PRIV-001 | Conversas e dados de saúde protegidos | Retenção e envio | Histórico de conversa por usuário, só ele vê e pode apagar; retenção de 90 dias (PQ-039, `RNF-PRIV-007`); provedor de LLM sem retenção/treinamento; sem dados de saúde em logs; exclusão com a conta | Revisão; testes | RNF-PRIV-007/008 | proposto |
| RNF-AGENTE-DISP-001 | Degradação sem o LLM | Comportamento | App continua funcional; mensagem clara; retentativa com backoff e circuit breaker | Fault injection | RNF-DISP-005 | proposto |
| RNF-AGENTE-ESCAL-001 | Stateless; estado da conversa em armazenamento gerenciado; suporta streaming pela borda (CloudFront) | Arquitetura | Sem afinidade de instância | Revisão | RNF-ESCAL-001 | proposto |
| RNF-AGENTE-QUAL-001 | Qualidade e segurança do assistente avaliadas continuamente | Conjunto de avaliação | Suíte em `06-qualidade` com acerto de uso de ferramentas >= 90% e 0 falhas em casos de injeção; roda a cada mudança de prompt/modelo | CI de avaliação | | proposto |
| RNF-AGENTE-I18N-001 | Responde no idioma do perfil (en-US ou pt-BR) | Idioma | Ver RNF-I18N-005 | Avaliação | RNF-I18N-005 | proposto |
| RNF-AGENTE-MANUT-001 | Estrutura hexagonal e isolamento verificáveis (mesmas camadas dos serviços, ADR-0033; não declara pacote de nenhum serviço CQRS; `domain`/`application` sem Fastify, AWS SDK ou SDK do LLM) | Violações | 0 | Teste de arquitetura Vitest no `pnpm test` do pacote, **a criar com o código** (ainda não existe código do `api-agente`) ([`09-modulos-e-camadas` §4](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras)) | RNF-MANUT-010 | proposto |

## Perguntas em aberto

- Provedor/modelo de LLM (Bedrock proposto) e limites reais de tokens por turno e por mês.
- Quais ações são "sensíveis" (lista oficial no catálogo de ferramentas)?
- Repasse do token do usuário vs. token derivado: decisão em ADR de identidade.
- Valor do teto mensal por família (ligado ao modelo de monetização).
