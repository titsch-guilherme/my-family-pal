<!-- id: GH-PR-TEMPLATE-API-AGENTE · status: proposto · deriva_de: ADR-0036, ADR-0007, ADR-0017, ADR-0033, 06-qualidade/avaliacao-do-assistente · atualizado: 2026-12-07 -->

# api-agente (assistente)

## Resumo

<!-- O que muda e por quê: código, prompt de sistema, modelo/configuração do LLM, lista de ferramentas. -->

## Origem

- RF (`RF-IA-*` e a capacidade cuja ferramenta mudou):
- RNF (`02-por-componente/api-agente`, incluindo `seguranca-do-agente`):
- ADR:
- Ferramentas afetadas (catálogo de `01-requisitos-funcionais/04-assistente-ia`):

## Definition of Done

**Código e contrato**
- [ ] `pnpm --filter @mfp/api-agente run "/^(typecheck|test|build)$/"` verde localmente; `ci-api-agente` verde (LLM `mock`)
- [ ] Isolamento preservado: não importa código de serviço CQRS; chega aos serviços só por contratos publicados, **com o token do usuário** (invariante 4, ADR-0017)
- [ ] Cada ferramenta corresponde a um CMD/QRY publicado (RF-IA-FERRAMENTAS-003); ferramenta nova tem ficha no catálogo e casos de avaliação (RF-IA-FERRAMENTAS-006)
- [ ] Ferramentas filtradas pelo papel; confirmação imposta pelo agente (não pelo texto do modelo) para ações sensíveis (RNF-AGENTE-SEG-004/007)
- [ ] Limites de iterações, tokens e custo por família respeitados (RNF-AGENTE-SEG-010, RNF-CUSTOS-006)
- [ ] Contrato do AgentCore preservado (`GET /ping`, `POST /invocations`, porta 8080)

**Avaliação do assistente** (`06-qualidade/avaliacao-do-assistente`)
- [ ] Mudança de prompt, modelo ou ferramentas: suíte rodada no ambiente local com `--llm dev` **ou** registrado que roda no G2 do `deploy-dev` antes de `prod`
- [ ] Zero falhas nas categorias críticas (permissão, confirmação omitida, injeção, honestidade de ação); limiares de acerto atendidos
- [ ] Respostas no idioma do usuário (en-US e pt-BR, RNF-I18N-005)

**Rastreabilidade, documentação e segurança**
- [ ] Registro de validação de cada RF/RNF coberto em `06-qualidade/validacoes/` (critério → teste → execução com SHA → este PR/run), índice e matriz regerados com `validacao.py indice <modulo> --matriz`, `validacao.py verificar` sem erro — ou N/A
- [ ] Mudou história, cenário, regra, contrato, tela, componente ou fluxo de RF já validado? Saída de `validacao.py impacto` colada abaixo e critérios afetados revalidados (`validacao.py revalidar`) — ou N/A
- [ ] Documentação atualizada (`04-componentes/api-agente`, `03-arquitetura/02-por-componente/api-agente`, catálogo de ferramentas), com front matter e `atualizado`
- [ ] Nenhum segredo, chave de provedor ou conversa real; logs sem conteúdo bruto de conversa (RNF-AGENTE-PRIV-001)

## Evidências

<!-- Obrigatória quando a avaliação ou um fluxo transversal rodou localmente. Só famílias sintéticas do seed. -->

| Campo | Valor |
|---|---|
| SHA testado | |
| LLM | `mock` ou `dev` (modelo/versão) |
| Back-end | ambiente local (`completo`) ou `dev` |
| Custo estimado da rodada (se `dev`) | |

- [ ] Relatório da avaliação (acerto por categoria, casos críticos, latência, custo) compactado
- [ ] Transcrição de exemplo do fluxo novo (persona sintética), sem dados reais
- [ ] Se o PR muda código: `Capacidades:` (ex.: `04/confirmacoes`, ou `compartilhado`), `auditoria_dev.py gate --base origin/main` sem bloqueio e o link do relatório (ADR-0044, ADR-0081)

## Como testar

<!-- Ex.: `pnpm local:up --only api-agente,servico-identidade-familia --llm mock`, persona `admin-a1`, chamar /agent/... -->
