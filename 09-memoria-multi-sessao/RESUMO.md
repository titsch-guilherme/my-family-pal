---
id: MEM-RESUMO
status: ativo
deriva_de: [09-memoria-multi-sessao/logs]
afeta: []
atualizado: 2026-12-07
---

# Resumo do estado do projeto

Leitura obrigatória no início de cada sessão (ver `09-memoria-multi-sessao/README.md`). Este resumo aponta para as fontes; em caso de conflito, valem os documentos de `00`–`08`.

## Onde estamos

- **Fase:** documentação e desenho, antes da Fase 0 (fundação) do roadmap (`00-visao/roadmap`). Nenhum código escrito ainda (`codigo/` só tem a estrutura).
- **Documentos:** visão, RF (identidade/família e assistente detalhados; alimentação, saúde e backoffice em primeiro rascunho), RNF, arquitetura de sistema e por componente, design system com componentes e protótipo 1 com tokens.
- **Status:** tudo em `rascunho` ou `proposto`. Nenhum ADR aprovado.

## Decisões vigentes do responsável

| Tema | Decisão | Desde |
|---|---|---|
| Produto | Hub centralizador das atividades administrativas da casa; AI Native | it. 01, ampliado na 05 |
| Clientes | Android Kotlin (minSdk 30), iOS Swift (iOS 26), web-app React, backoffice React, landing React | it. 02 e 05 |
| Back-end | Microsserviços CQRS + `api-agente` isolada, que age com as capacidades do usuário | it. 02 e 05 |
| Entrada | Login Google (via Cognito); convite por link no share nativo do OS; menor como perfil gerenciado | it. 04 e 05 |
| Domínio | `my-family-pal.com`: `/` landing, `/app`, `/api`, `/agent`, `admin.`; dev em `dev.my-family-pal.com` | it. 05 |
| Nuvem | AWS multi-conta, serverless, custo ~0 sem uso | it. 05 |
| Repositório | Docs em `00`–`09`; código em `codigo/` | it. 05 |

## Propostas aguardando aprovação

ADRs 0001–0030 (índice em `03-arquitetura/01-sistema/02-decisoes-adr/README.md`). Principais: Lambda + HTTP API (0006), AgentCore com PoC (0007), CDK TypeScript (0008), `sa-east-1` (0002), Cognito por ambiente com pool separado para o backoffice (0015), assistente com o token do usuário (0017), DynamoDB por serviço (0020), Bedrock (0024), paleta sem cor dinâmica (0027), código em `codigo/` (0030). Próximo número livre: **ADR-0031**.

## Pendências abertas

- **Perguntas ao responsável:** `08-governanca/backlog/perguntas-em-aberto.md`: 143 perguntas (PQ-001 a PQ-143), as 10 mais urgentes no topo; as `encaminhadas` já têm resposta proposta em RNF/ADR e fecham quando ela for aprovada.
- **Contratos:** catálogo CQRS completo só para identidade e família; faltam os de alimentação, saúde e da API do backoffice.
- **Riscos:** `08-governanca/riscos/README.md` (críticos: Diretriz 4.8 da App Store; convite sem app instalado).
- **Pesquisas:** PoC do AgentCore, base de alimentos, validação de hipóteses (`08-governanca/pesquisas`).
- **Design:** visão do menor com conta vinculada; telas de alimentação e saúde com o novo design system; protótipo do backoffice.
- **Diagrama draw.io:** conferir layout no diagrams.net.

## Índice de iterações

| # | Data | Tema | Log | Status |
|---|---|---|---|---|
| 01 | 2026-12-06 | Ideia do produto e protótipo inicial | [log](logs/2026-12-06-01-ideia-e-prototipo-inicial.md) | ativo |
| 02 | 2026-12-06 | Estrutura de pastas, AGENTS.md, visão inicial | [log](logs/2026-12-06-02-estrutura-de-pastas.md) | ativo |
| 03 | 2026-12-07 | Design system: paleta sálvia/rosé | [log](logs/2026-12-07-03-design-system-paleta.md) | ativo |
| 04 | 2026-12-07 | Protótipo de autenticação, convite e aceite | [log](logs/2026-12-07-04-auth-e-convite.md) | ativo |
| 05 | 2026-12-07 | Revisão geral: visão, domínio, AWS, design system, estrutura | [log](logs/2026-12-07-05-revisao-geral-visao-infra-design.md) | ativo |
