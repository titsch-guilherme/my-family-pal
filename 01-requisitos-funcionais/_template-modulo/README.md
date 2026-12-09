---
id: MOD-XXX                     # MOD-<SIGLA>, ex.: MOD-ALI
status: rascunho                # rascunho | proposto | aprovado | implementado | obsoleto
deriva_de: [00-visao/proposta-de-valor, 00-visao/roadmap]
afeta: []                       # componentes: app-android, app-ios, web-app, api-agente, servico-<dominio>...
atualizado: AAAA-MM-DD
---

# _template-modulo

Modelo para novos módulos de `01-requisitos-funcionais`. Copie a pasta, renomeie para `NN-nome-do-modulo` (próximo número livre), escolha uma **sigla** de 2 a 4 letras para o módulo (ex.: `IDF`, `ALI`, `SAU`, `IA`) e substitua o conteúdo abaixo da linha "Modelo do README do módulo".

## Estrutura

```
NN-nome-do-modulo/
├── README.md                          visão do módulo, atores, capacidades, perguntas em aberto
└── capacidades/
    └── <nome-da-capacidade>/          uma pasta por capacidade (copie _template-capacidade)
        ├── README.md                  resumo e índice de requisitos (RF) da capacidade
        ├── historias-de-usuario/      RF: história + critérios de aceite (Gherkin)
        ├── regras-de-negocio/         RN: regras, validações, cálculos, estados
        ├── fluxos/                    FL: caminho feliz, alternativos e de erro
        └── uso-via-assistente/        ferramentas, confirmação e permissões (obrigatório, AI Native)
```

## Identificadores

| Artefato | Formato | Exemplo | Onde vive |
|---|---|---|---|
| Módulo | `MOD-<SIGLA>` | `MOD-IDF` | `README.md` do módulo |
| Capacidade | `CAP-<SIGLA>-<CAP>` | `CAP-IDF-CONVITE` | `README.md` da capacidade |
| Requisito funcional | `RF-<SIGLA>-<CAP>-NNN` | `RF-IDF-CONVITE-002` | `historias-de-usuario/` |
| Regra de negócio | `RN-<SIGLA>-<CAP>-NNN` | `RN-IDF-CONVITE-004` | `regras-de-negocio/` |
| Fluxo | `FL-<SIGLA>-<CAP>-NN` | `FL-IDF-CONVITE-01` | `fluxos/` |
| Ferramenta do assistente | `snake_case` em inglês | `create_invite` | `uso-via-assistente/` e catálogo em `04-assistente-ia` |

`<CAP>` é uma palavra curta em maiúsculas que identifica a capacidade (ex.: `AUTH`, `CONVITE`). IDs nunca são reutilizados: requisito removido fica com `status: obsoleto`.

## Regras do módulo

- Requisitos descrevem **comportamento**, não tecnologia. Escolhas técnicas vão para `03-arquitetura` (linke, não copie).
- **URLs, rotas, slugs e âncoras em inglês (HARD):** um requisito que cita um endereço usa o slug em inglês (ex.: `https://{domínio do ambiente}/features/#nutrition`); pt-BR é um idioma de apresentação, servido sob `/pt-br/` com os mesmos slugs, e en-US é o idioma primário (`RNF-I18N-010`). Cenários não fixam o ambiente: use `{domínio do ambiente}` (prod e dev se comportam igual).
- Metas de desempenho, segurança e privacidade vão para `02-requisitos-nao-funcionais`; aqui só se aponta para elas.
- Quando faltar informação, **não invente**: escreva a proposta como *sugestão* e registre em "Perguntas em aberto" do README do módulo.
- Requisito derivado de sugestão ainda não confirmada leva a marca **[sugestão <SIGLA>-P-NN]** (sigla do módulo + número da pergunta em aberto, ex.: `IDF-P-03`).
- Dados de saúde ou de dependentes: aponte para `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
- Toda capacidade nova ou alterada atualiza o catálogo em `01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas`.

---

## Modelo do README do módulo

~~~markdown
---
id: MOD-<SIGLA>
status: rascunho
deriva_de: [00-visao/proposta-de-valor, 00-visao/roadmap]
afeta: [<componentes>]
atualizado: AAAA-MM-DD
---

# NN-nome-do-modulo

## Visão do módulo
Objetivo em 2 a 4 frases: que problema da família resolve e qual resultado entrega.

## Escopo
| Entra | Não entra (nesta fase) |
|---|---|

## Atores
| Ator | Quem é | O que faz neste módulo |
|---|---|---|

## Capacidades
| Capacidade | Resumo | Requisitos |
|---|---|---|
| [nome](capacidades/nome/README.md) | ... | `RF-<SIGLA>-<CAP>-001` a `-0NN` |

## Estados e termos do módulo
Estados de entidades relevantes (ex.: Pendente, Ativo) e termos que devem ir para `00-visao/glossario`.

## Dependências
Outros módulos, RNF e documentos de arquitetura de que o módulo depende.

## Dados sensíveis
Que dados de saúde ou de dependentes o módulo trata e o link para `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Perguntas em aberto
| # | Pergunta | Sugestão registrada | Afeta |
|---|---|---|---|
| <SIGLA>-P-01 | ... | ... | `RF-...` |
~~~
