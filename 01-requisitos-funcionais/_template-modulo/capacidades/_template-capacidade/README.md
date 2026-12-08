---
id: CAP-XXX-CAP                 # CAP-<SIGLA>-<CAP>
status: rascunho
deriva_de: [01-requisitos-funcionais/NN-modulo]
afeta: []
atualizado: AAAA-MM-DD
---

# _template-capacidade

Modelo de capacidade. Copie para `capacidades/<nome-da-capacidade>/` e preencha. Uma capacidade agrupa requisitos que entregam um resultado coeso ao usuário (ex.: "convites"). As subpastas trazem cada uma o seu próprio modelo.

| Subpasta | Conteúdo | Prefixo |
|---|---|---|
| `historias-de-usuario/` | Requisitos funcionais: história + critérios de aceite | `RF-` |
| `regras-de-negocio/` | Regras, validações, estados e cálculos | `RN-` |
| `fluxos/` | Caminho feliz, alternativos e de erro | `FL-` |
| `uso-via-assistente/` | Ferramentas, confirmação e permissões (obrigatório) | — |

---

## Modelo do README da capacidade

~~~markdown
---
id: CAP-<SIGLA>-<CAP>
status: rascunho
deriva_de: [01-requisitos-funcionais/NN-modulo]
afeta: [<componentes>]
atualizado: AAAA-MM-DD
---

# <nome-da-capacidade>

## Resumo
O que a capacidade entrega, em 2 a 3 frases.

## Atores
Quais atores do módulo usam a capacidade.

## Requisitos
| ID | Título | Origem | Status |
|---|---|---|---|
| RF-<SIGLA>-<CAP>-001 | ... | pedido / protótipo / [sugestão <SIGLA>-P-NN] | rascunho |

## Documentos
- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações
- Design: `05-design/...`
- RNF: `02-requisitos-nao-funcionais/...`
- Arquitetura: `03-arquitetura/...`
- Validação: `06-qualidade/validacoes/NN-modulo/<capacidade>/` (um registro por RF implementado; mudança em RF, regra, contrato, tela, componente ou fluxo já validado → `validacao.py impacto` e revalidação, ver `01-requisitos-funcionais/README.md`)
~~~
