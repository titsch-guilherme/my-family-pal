---
id: RNF-INDICE
status: aprovado
deriva_de: [00-visao, AGENTS.md]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-24
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---
# 02-requisitos-nao-funcionais

COMO o sistema se comporta: atributos de qualidade com métrica, meta mensurável e forma de verificação. Não contém comportamento de negócio (isso é `01-requisitos-funcionais`).

Todas as metas numéricas desta pasta são **propostas** para o baixo volume inicial do produto (poucas famílias, uso doméstico). Ficam com `status: proposto` até o responsável aprovar e devem ser revisadas quando o volume crescer.

## Estrutura

```
02-requisitos-nao-funcionais/
├── _template-atributo/        modelo para novo atributo
├── 01-sistema/                RNF compartilhados por todo o sistema
│   └── <atributo>/README.md
└── 02-por-componente/         RNF específicos de um componente
    └── <componente>/README.md
```

| Camada | Pasta | Quando usar |
|---|---|---|
| Sistema | [`01-sistema/`](01-sistema/README.md) | O requisito vale para todos (ou quase todos) os componentes e é uma decisão de produto/plataforma: LGPD/COPPA, isolamento de contas AWS, custo ocioso, i18n. |
| Componente | [`02-por-componente/`](02-por-componente/README.md) | O requisito só faz sentido para um componente ou o restringe: `minSdk 30`, Core Web Vitals da landing, MFA do backoffice, limites de tokens do agente. |

Componentes: `app-android`, `app-ios`, `web-app`, `web-admin-app`, `landing-page`, `api-agente` (inclui `seguranca-do-agente/`), `servicos-cqrs`.

## Regra de precedência

1. O RNF de sistema é o **piso**. O RNF de componente **só pode ser igual ou mais restritivo**; nunca pode afrouxar um requisito de sistema.
2. Um RNF de componente que restringe um de sistema deve citá-lo em `restringe: [RNF-...]` e explicar o motivo.
3. Se houver conflito aparente, vale o de sistema até que ele seja alterado com status `proposto` e aprovado. Não resolva só no componente.
4. Requisito sem equivalente no sistema (ex.: tamanho do app Android) é apenas do componente.
5. Dados de saúde e de dependentes: qualquer RNF que os toque aponta para [`01-sistema/privacidade-e-conformidade`](01-sistema/privacidade-e-conformidade/README.md), que prevalece.

## Convenção de IDs

| Camada | Formato | Exemplo |
|---|---|---|
| Sistema | `RNF-<ATRIBUTO>-NNN` | `RNF-DESEMP-002` |
| Componente | `RNF-<COMPONENTE>-<ATRIBUTO>-NNN` | `RNF-ANDROID-COMPAT-001` |

Códigos de atributo: `COMPAT`, `CUSTOS`, `DESEMP`, `DISP`, `ESCAL`, `I18N`, `MANUT`, `OBS`, `PRIV`, `SEG`, `USAB`; novos atributos definem o próprio código ao serem criados. No componente, use o código do atributo de sistema que ele especializa. Códigos de componente: `ANDROID`, `IOS`, `WEB`, `ADMIN`, `LANDING`, `AGENTE`, `CQRS`. Numeração sequencial por prefixo, nunca reutilizada (requisito removido vira `obsoleto`).

## Atributos de sistema

| Atributo | Prefixo | Resumo |
|---|---|---|
| [compatibilidade](01-sistema/compatibilidade/README.md) | `RNF-COMPAT` | Matriz de plataformas |
| [custos](01-sistema/custos/README.md) | `RNF-CUSTOS` | Custo ocioso ~0, orçamento (dev US$ 40, prod US$ 50), custo LLM, dashboard de custos |
| [desempenho](01-sistema/desempenho/README.md) | `RNF-DESEMP` | Latência e tempos de resposta |
| [disponibilidade-e-resiliencia](01-sistema/disponibilidade-e-resiliencia/README.md) | `RNF-DISP` | SLO, backup, degradação |
| [escalabilidade](01-sistema/escalabilidade/README.md) | `RNF-ESCAL` | Horizontal, stateless, scale-to-zero |
| [internacionalizacao](01-sistema/internacionalizacao/README.md) | `RNF-I18N` | en-US e pt-BR no lançamento, unidades configuráveis |
| [manutenibilidade](01-sistema/manutenibilidade/README.md) | `RNF-MANUT` | IaC, ambientes reprodutíveis |
| [observabilidade](01-sistema/observabilidade/README.md) | `RNF-OBS` | Logs, traces, alertas |
| [privacidade-e-conformidade](01-sistema/privacidade-e-conformidade/README.md) | `RNF-PRIV` | COPPA e leis estaduais dos EUA, LGPD, saúde, dependentes, cookies/GA4 |
| [seguranca](01-sistema/seguranca/README.md) | `RNF-SEG` | Contas, privilégio, criptografia |
| [usabilidade-e-acessibilidade](01-sistema/usabilidade-e-acessibilidade/README.md) | `RNF-USAB` | WCAG 2.2 AA, plataformas visuais |

## Como adicionar

**Novo atributo de sistema:** copie `_template-atributo` para `01-sistema/<atributo>/`, preencha o front matter, escolha um prefixo `RNF-<ATRIBUTO>`, defina métrica, meta, cenário e verificação, liste os componentes afetados, inclua o atributo na tabela acima e em `01-sistema/README.md`, e atualize a rastreabilidade em `06-qualidade`.

**Novo componente:** crie `02-por-componente/<componente>/README.md` com o mesmo modelo (tabela de RNF com coluna `restringe`), registre o código do componente aqui e em `02-por-componente/README.md`.

**Requisito de componente que restringe o sistema:** crie o ID com prefixo do componente e preencha `restringe`.

## Perguntas em aberto

Consolidadas por atributo e componente; veja a seção "Perguntas em aberto" de cada README. Transversal: a região AWS primária é `us-east-1` (PQ-067, ADR-0002), com a inferência do Bedrock só dentro dos Estados Unidos (PQ-053, `DEC-1001`); mercado primário EUA, secundário Brasil (PQ-001). Validação jurídica (PQ-050) removida como dependência (`DEC-2356`); políticas infantis das lojas (PQ-054) adiadas: ver `09-memoria-multi-sessao/decisoes-adiadas.md`. Verificação que depende de emulador/simulador/Mac é local, com evidência no PR; a CI roda só o que não depende deles (ADR-0036). Ver `03-arquitetura/01-sistema/07-infraestrutura/`.
