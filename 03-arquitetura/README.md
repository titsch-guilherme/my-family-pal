---
id: ARQ-README
status: rascunho
deriva_de: [AGENTS.md, 00-visao/proposta-de-valor, 01-requisitos-funcionais, 02-requisitos-nao-funcionais]
afeta: [04-componentes]
atualizado: 2026-12-06
---

# 03-arquitetura

Decisões estruturais do My Family Pal: como o sistema é dividido, como as partes conversam, onde ficam os dados e onde passam as fronteiras de confiança.

Esta pasta responde **"como será construído?"**. Ela traduz os requisitos (`01` e `02`) em decisões que restringem os componentes (`04`).

## Posição na hierarquia

| | |
|---|---|
| Nível | 2 (abaixo dos requisitos, acima dos componentes) |
| Deriva de | `00-visao`, `01-requisitos-funcionais`, `02-requisitos-nao-funcionais` |
| Restringe | `04-componentes` |
| Regra de conflito | Requisitos prevalecem sobre a arquitetura. Os componentes devem seguir a arquitetura. |

Se uma decisão daqui exigir mudar um requisito, proponha a mudança no nível 1 primeiro (ver "Fluxo de retorno" no `AGENTS.md`).

## O que entra e o que não entra

| Entra | Não entra |
|---|---|
| Decisões estruturais e seus motivos (ADRs) | Código ou detalhes internos de um único componente (vão em `04-componentes/<componente>/docs`) |
| Contratos entre componentes (commands, queries, eventos) | Requisitos de negócio (vão em `01`) |
| Modelo de dados e estratégia de persistência | Metas de qualidade (vão em `02`) |
| Fronteiras de confiança e fluxos de autenticação | Pipelines e provisionamento (vão em `07-devops`) |
| Integrações com sistemas externos | Wireframes e design visual (vão em `05-design`) |

## Estrutura

| Pasta | Conteúdo | Artefatos esperados |
|---|---|---|
| `01-contexto-e-visao-geral` | O sistema visto de fora e de dentro | Diagrama de contexto (C4 nível 1), diagrama de containers (C4 nível 2), descrição dos componentes e suas responsabilidades |
| `02-decisoes-adr` | Registro das decisões e seus motivos | Um arquivo por decisão: `NNNN-titulo.md` |
| `03-cqrs-e-eventos` | Como commands, queries e eventos funcionam | Catálogo de commands, queries e eventos; regras de versionamento e consistência |
| `04-dados` | Modelo e persistência | Modelo conceitual, dicionário de dados, dono de cada dado, estratégia de armazenamento por serviço |
| `05-seguranca-e-autenticacao` | Quem confia em quem | Fronteiras de confiança, fluxo de login Google, autenticação e autorização da `api-agente` e dos microsserviços, tratamento de dados de saúde |
| `06-integracoes` | Sistemas externos | Google (login), canais de convite (e-mail, SMS, WhatsApp), base de alimentos e códigos de barras, provedor de LLM |
| `07-infraestrutura` | Onde roda | Topologia, redes, ambientes, estimativa de custos |

## Princípios arquiteturais (derivados das invariantes)

1. **CQRS nos microsserviços:** escrita (commands) e leitura (queries) são separadas.
2. **`api-agente` isolada:** autenticação e segurança próprias. Chega aos serviços apenas por contratos CQRS publicados e nunca acessa dados diretamente.
3. **AI Native:** toda capacidade exposta por um command ou query deve poder virar uma ferramenta do assistente.
4. **Contrato primeiro:** nenhum componente consome outro sem um contrato publicado em `04-componentes/servicos-cqrs/_contratos-compartilhados`.
5. **Clientes nativos e web equivalentes:** apps Android (Kotlin) e iOS (Swift) e o `web-app` consomem a mesma superfície de API.
6. **Backoffice separado:** o `web-admin-app` (React) tem seu próprio perfil de acesso e não compartilha credenciais com os clientes.

## Como o conteúdo entra e sai daqui

**Entrada (de `01` e `02`)**
- Capacidades com histórias, critérios de aceite e campo "uso via assistente" preenchido.
- RNF com métrica definida (desempenho, segurança, privacidade, custos).

**Saída (para `04`)**
- ADR com status `aprovado`.
- Contrato de command, query ou evento publicado.
- Modelo de dados e fronteiras de confiança atualizados.

**Critério para liberar um componente a implementar:** decisão aprovada, contrato publicado e requisitos locais referenciados em `docs/requisitos` do componente.

## Como registrar uma decisão (ADR)

Crie `02-decisoes-adr/NNNN-titulo.md` (numeração sequencial, nunca reutilizada):

```markdown
---
id: ADR-NNNN
status: proposto        # proposto | aprovado | substituido | obsoleto
deriva_de: [RF-..., RNF-...]
afeta: [componentes]
atualizado: AAAA-MM-DD
---

# ADR-NNNN — Título

## Contexto
O problema e as forças em jogo (requisitos e restrições envolvidos).

## Decisão
O que foi decidido, em uma ou duas frases.

## Alternativas consideradas
Opção, prós e contras, motivo de não escolher.

## Consequências
O que fica mais fácil, o que fica mais difícil, o que precisa mudar nos componentes.
```

Uma decisão aprovada não é editada: se mudar, crie um novo ADR e marque o anterior como `substituido`.

## Decisões iniciais a tomar

Pontos já identificados que precisam de ADR. Nada aqui está decidido.

| Tema | Pergunta | Onde registrar |
|---|---|---|
| Comunicação entre serviços | Como commands e eventos trafegam (mensageria, HTTP, outro)? | `03-cqrs-e-eventos` |
| Persistência | Event sourcing ou estado atual? Um banco por serviço? | `04-dados` |
| Consistência | Como as projeções de leitura são atualizadas e qual atraso é aceitável? | `03-cqrs-e-eventos` |
| Autenticação da `api-agente` | Como o usuário autenticado via Google é propagado até os serviços? | `05-seguranca-e-autenticacao` |
| Escopo do agente | Quais ferramentas o agente enxerga e como as ações sensíveis são confirmadas? | `05-seguranca-e-autenticacao` |
| Dados de saúde | Classificação, criptografia, retenção e consentimento | `05-seguranca-e-autenticacao` |
| Provedor de LLM | Qual provedor, como isolar custos e dados enviados? | `06-integracoes` |
| Base de alimentos | Qual fonte, como sincronizar e como buscar por código de barras? | `06-integracoes` |
| Convites | Qual provedor de e-mail, SMS e WhatsApp? | `06-integracoes` |
| Hospedagem | Qual provedor de nuvem e topologia inicial? | `07-infraestrutura` |

## Manutenção

- Toda mudança aqui deve atualizar `06-qualidade/rastreabilidade` quando alterar o vínculo entre requisito e componente.
- Ao criar ou remover um componente, atualize `01-contexto-e-visao-geral` e o mapa do `AGENTS.md`.
- Revise esta lista de decisões a cada nova fase do roadmap (`00-visao/roadmap`).