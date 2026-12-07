---
id: GOV-ATA-2026-12-07-REV
status: rascunho
deriva_de: [99-temp/brief-iteracao-7.md, 08-governanca/atas-e-decisoes/2026-12-07-iteracao-06.md, 08-governanca/backlog/perguntas-em-aberto.md]
afeta: [00-visao, 01-requisitos-funcionais, 02-requisitos-nao-funcionais, 03-arquitetura, 04-componentes, 05-design, 06-qualidade, 07-devops, 08-governanca, codigo]
atualizado: 2026-12-07
---

# Ata da iteração 07: revisão do responsável (2026-12-07)

O responsável revisou a documentação das iterações 05 e 06 (ADRs, itens de visão a memória e perguntas em aberto) e registrou decisões item a item. Esta ata guarda essas decisões; a iteração 07 as propagou para os documentos. A iteração 07 **não** revisou os ADRs 0031 a 0034 (iteração 06), que seguem aguardando revisão. Segue a [ata da iteração 06](2026-12-07-iteracao-06.md).

## 1. Decisões do responsável

### 1.1 Aprovados

| Item | Decisão |
|---|---|
| ADRs | **0001, 0003 a 0023 e 0025 a 0030 aprovados.** **ADR-0002 aprovado com mudança: região primária `us-east-1`** (substitui `sa-east-1`) |
| Itens da documentação | Visão, domínio, landing, infra/ambientes, Cognito/assistente (arquitetura), observabilidade, compute, adaptatividade, design system, protótipo 1, estrutura de arquitetura, código em `codigo/`, arquitetura macro, memória e governança |
| Ressalva (versões mobile e RNF) | Testes com **emulador/simulador rodam só localmente**; a CI roda apenas testes que **não dependem de Mac nem de emulador/simulador** |
| Observabilidade | Adicionar **Google Analytics 4 (GA4)** aos frontends web (landing, web-app, web-admin-app), **com consentimento** |

### 1.2 Mudanças pedidas

| # | Mudança | Onde está registrada |
|---|---|---|
| M-1 | **Região primária AWS = `us-east-1`** (o responsável mora nos EUA); o edge já é `us-east-1`; Bedrock/inferência na região primária por enquanto (PQ-053) | ADR-0002 e propagação; PQ-067, PQ-053 |
| M-2 | Testes com dispositivo (emulador/simulador) não rodam na CI; as **evidências** (logs, screenshots, vídeos, relatórios) são **anexadas ao PR** | ADR-0036 |
| M-3 | **Template de PR por aplicação** (Definition of Done), seguido em todos os PRs | ADR-0036 |
| M-4 | **MCP do Xcode** como estratégia de teste local de iOS (`claude mcp add --transport stdio xcode -- xcrun mcpbridge`) | ADR-0036 |
| M-5 | Estratégia para **subir todo o ambiente localmente**, para mudanças transversais sem depender do `dev` | ADR-0035; `codigo/ambiente-local/` |
| M-6 | **Estrutura de `.github/workflows`** definida e propagada a todas as áreas | ADR-0036 |

### 1.3 Respostas às perguntas

29 perguntas respondidas (texto completo em [`perguntas-em-aberto.md`](../backlog/perguntas-em-aberto.md)):

| PQ | Decisão |
|---|---|
| PQ-001 | Famílias com crianças que precisam de gestão mais ativa; EUA mercado primário, Brasil secundário |
| PQ-020 a PQ-026 | Aceitas as propostas: convite de 7 dias e uso único; página `/invite/{token}` com recuperação do convite após a instalação; "Criar sua família" sem criação automática; uma família por conta; só administradores convidam e adicionam menores; administradores responsáveis por todos os menores; menor com conta com permissões restritas |
| PQ-028, PQ-144 | Adultos veem **e editam** todas as informações uns dos outros (inclusive medidas); menores com os responsáveis |
| PQ-030 | Aceita, com acréscimo: itens **"Sair da família"** e **"Excluir conta"** no perfil; excluir a conta exclui também os dados do usuário na família |
| PQ-038 | Aceita a recomendação (US$ 1/família/mês, teto US$ 3) e **dashboard de monitoramento de custos** (backoffice ou app de infra) |
| PQ-039 a PQ-041 | Aceitas: histórico por usuário, 90 dias; confirmação só por botão, válida por 5 min; lote > 5 pede confirmação com lista e exclusão em massa só pela interface |
| PQ-048 | Aceita: a PoC do AgentCore decide o lock-in |
| PQ-051 | Definir **termos de uso e política de privacidade**; **aviso** ao marcar que o novo membro é menor de idade |
| PQ-053 | Inferência na região primária por enquanto |
| PQ-059 | Backlog separado: e-mail e senha, vincular conta Google a usuário existente, criar senha para usuário autenticado via Google |
| PQ-060, PQ-061 | Cognito managed login aceitável; plano Essentials |
| PQ-067 | `us-east-1` |
| PQ-068, PQ-069 | Orçamento `dev` US$ 20/mês e `prod` US$ 50/mês; aceitar custos fixos inevitáveis |
| PQ-073 | `dev`: só contas Google convidadas, com possibilidade de WAF/allowlist |
| PQ-078, PQ-106 | TypeScript/Node.js (ADR-0016); AWS CDK (ADR-0008) |
| PQ-145 | Copiar/replicar refeição ou cardápio anterior: feature "replicar/duplicar" no backlog |
| PQ-147 | Multi-idioma (i18n) desde o início com controle de unidade de medida; catálogo de alimentos dos EUA inicialmente |

### 1.4 Adiados (registrados em `09-memoria-multi-sessao/decisoes-adiadas.md`)

| Item | Retomada |
|---|---|
| **ADR-0024** (provedor de LLM) | Ao implementar o assistente; o ADR segue `proposto` com a nota "Decisão adiada (2026-12-07)" |
| **Módulos de RF 01 a 05** | Revisar cada módulo perto da implementação; seguem `rascunho`, com as decisões acima aplicadas |
| **PQ-046** (laço de agente próprio × framework) | Junto da PoC do AgentCore |
| **PQ-050** (validação jurídica LGPD/menores) | Antes do lançamento; ver RISCO-002 e RISCO-003 |
| **PQ-054** (políticas infantis das lojas) | Antes da submissão às lojas; ver RISCO-013 |
| **PQ-063** (administradores e IdP do backoffice) | Ao implementar o backoffice |

## 2. Decisões propostas (aguardando aprovação)

| Item | Estado |
|---|---|
| **ADR-0035** — ambiente local completo | proposto (novo) |
| **ADR-0036** — estrutura de `.github/workflows`, templates de PR e testes de dispositivo locais com evidência no PR | proposto (novo) |
| ADR-0031 a ADR-0034 (iteração 06) | proposto; **aguardam revisão** (não revisados nesta rodada) |
| ADR-0024 | proposto; decisão adiada |

## 3. Pontos de atenção

- **Riscos novos ou ajustados** ([`riscos`](../riscos/README.md)): Diretriz 4.8 com mitigação planejada (e-mail e senha) mas risco aberto; transferência internacional (LGPD) e COPPA com a região `us-east-1`; políticas infantis das lojas adiadas; regressão por testes de dispositivo fora da CI.
- **Mudança de mercado:** EUA como mercado primário traz COPPA e leis estaduais, catálogo dos EUA e unidades imperiais desde o início; a validação jurídica (PQ-050) foi adiada.
- **Itens novos no backlog:** e-mail e senha, dashboard de custos, replicar refeição/cardápio, termos e aviso de menor, excluir conta e sair da família, i18n e unidades, catálogo dos EUA, ambiente local, workflows e templates de PR, GA4 com consentimento, restrição de `dev`, Budgets ([`backlog`](../backlog/README.md)).
- **Perguntas:** lista das 10 mais urgentes refeita no registro; perguntas novas da iteração 07 a partir de PQ-198.

## 4. Próximos passos

1. Revisar os ADRs 0031 a 0034, 0035 e 0036.
2. Implementar a base de CI/CD e o ambiente local (ADR-0035 e ADR-0036) antes do primeiro deploy.
3. Verificar `nodejs26.x` em `us-east-1` (PQ-148).
4. Responder as 10 perguntas mais urgentes restantes.
5. Retomar os adiados nos gatilhos da seção 1.4.
6. Próximo número livre de ADR: **ADR-0037**.

## Adendo — respostas do responsável a perguntas novas (2026-12-07)

| PQ | Decisão |
|---|---|
| PQ-204 | Se o **único administrador** ou o **único adulto ativo** exclui a conta, **a família deixa de existir** (excluída com perfis de menores, convites e dados; os outros adultos perdem o acesso). Aplicado em `RN-IDF-AUTH-010` e `RF-IDF-AUTH-010` |
| PQ-199 | Aceito: o custo ocioso estimado de `prod` cabe nos US$ 50/mês |
| PQ-212 | Aceito: US$ 50/mês cobre o piloto; rever antes do lançamento público ou ao chegar a ~25 famílias ativas |
| PQ-215 | Adiada ("nada foi criado ainda"): destino do conteúdo compartilhado na exclusão de conta — `09-memoria-multi-sessao/decisoes-adiadas.md` ADI-011 |

