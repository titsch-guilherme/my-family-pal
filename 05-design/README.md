---
id: DESIGN-README
status: proposto
deriva_de: [AGENTS.md, 00-visao, 01-requisitos-funcionais, 02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-08
---

# 05-design

Experiência e interface do My Family Pal (`my-family-pal.com`): design system, telas, fluxos, marca e design conversacional do assistente.

Nível 4 da hierarquia (apoio transversal): o design **dá forma** aos requisitos de `01`/`02` e às decisões de `03`; não cria regra de negócio. Se uma tela exigir comportamento novo, registre-o primeiro no requisito correspondente.

## O que pode ser implementado

**Só o que está numa pasta `3-aprovado/`.** Componentes, telas e fluxos são aprovados em momentos diferentes, cada um na sua pasta de etapa:

| Etapa (pasta) | Quer dizer | `status` no front matter |
|---|---|---|
| `1-rascunho/` | Em elaboração; ainda não está pronto para revisão | `rascunho` |
| `2-em-revisao/` | Pronto e aguardando a revisão do responsável | `proposto` |
| `3-aprovado/` | Revisado e aprovado: **pronto para implementar** | `aprovado` (ou `implementado`) |

Situação em 2026-12-08: **nada aprovado.** 24 componentes, 11 telas e 4 fluxos (identidade e família) estão em revisão. Em rascunho: 4 componentes, 7 telas e 3 fluxos do site comercial ([`telas/landing-page.md`](telas/landing-page.md)). Em 2026-12-09 entraram em rascunho 5 componentes, 4 telas e 2 fluxos de treinos ([`telas/saude-e-exercicios.md`](telas/saude-e-exercicios.md)). Lista sempre atual:

```sh
python3 -I 05-design/_ferramentas/design_status.py listar
```

## Estrutura

```
05-design/
├── README.md                          este arquivo: ciclo de aprovação e mapa
├── design-system/
│   ├── README.md                      paleta, regras de cor, contraste, tipografia
│   ├── tokens/                        tokens.json (fonte única, DTCG) e tokens.css (--mfp-*)
│   ├── adaptatividade.md, plataformas.md, internacionalizacao.md, referencia-visual.html, referencias/
│   └── componentes/
│       ├── README.md                  índice de componentes
│       ├── mfp-components.css         classes mfp-* (o código importa daqui; não muda de lugar)
│       ├── 1-rascunho/<Componente>/
│       ├── 2-em-revisao/<Componente>/ README.md + preview.html
│       └── 3-aprovado/<Componente>/
├── telas/
│   ├── README.md                      como abrir; índice de módulos
│   ├── <modulo>.md                    índice do módulo: telas, rastreabilidade, pontos a confirmar
│   ├── _compartilhado/                runtime e moldura dos protótipos (não é design)
│   ├── 1-rascunho/<modulo>/<Tela>/
│   ├── 2-em-revisao/<modulo>/<Tela>/  <Tela>.dc.html + README.md (estados, requisitos, componentes)
│   └── 3-aprovado/<modulo>/<Tela>/
├── fluxos/
│   ├── README.md                      índice de fluxos e perguntas em aberto
│   ├── mapa-<modulo>.html             mapa navegável das telas do módulo
│   ├── 1-rascunho/<modulo>/<NN-fluxo>/
│   ├── 2-em-revisao/<modulo>/<NN-fluxo>/ README.md (sequência, desvios, telas grandes)
│   └── 3-aprovado/<modulo>/<NN-fluxo>/
├── marca/                             nome, domínio, tom de voz, capa e símbolo provisório
├── conversa-com-assistente/           princípios de UX conversacional do assistente
├── _ferramentas/design_status.py      lista, verifica e move itens entre etapas
└── _arquivo/                          histórico; não é revisado nem implementado
    ├── 0-prototipo-inicial/           10 telas da primeira iteração (cores antigas)
    └── backup-claude-artifacts/       cópia dos artefatos do Claude de 2026-12-07
```

| Pasta | Recebe | Não recebe |
|---|---|---|
| [`design-system/`](design-system/README.md) | Tokens, componentes, padrões de layout e de plataforma | Telas específicas de um fluxo |
| [`telas/`](telas/README.md) | Uma tela por pasta: protótipo navegável, estados, requisitos e componentes usados | Sequência entre telas (fica em `fluxos/`); regras de negócio (ficam em `01`) |
| [`fluxos/`](fluxos/README.md) | Jornada completa: sequência de telas, desvios, erros, telas grandes | Desenho de tela (fica em `telas/`); regras de negócio |
| [`marca/`](marca/README.md) | Nome, domínio, logotipo, ícone, tom de voz | Cores e tipografia de interface (ficam no design system) |
| [`conversa-com-assistente/`](conversa-com-assistente/README.md) | Princípios, estados e redação da conversa | Catálogo de ferramentas e regras de confirmação (ficam em `01-requisitos-funcionais/04-assistente-ia`) |
| [`_arquivo/`](_arquivo/README.md) | Versões antigas e cópias de segurança | Edições; nada daqui é implementado |

## Ciclo de aprovação

```
componentes ──aprovados──▶ telas ──aprovadas──▶ fluxos
  1-rascunho → 2-em-revisao → 3-aprovado   (cada item no seu tempo)
```

1. **Componente** pode ser aprovado sozinho.
2. **Tela** só pode ser aprovada quando todos os componentes do seu `componentes: [...]` estiverem em `3-aprovado/`.
3. **Fluxo** só pode ser aprovado quando todas as telas do seu `telas: [...]` estiverem em `3-aprovado/`.
4. **Mudou depois de aprovado, volta para `2-em-revisao/`.** O script avisa quais telas e fluxos aprovados dependem do item. Se a aprovação veio de uma rodada de revisão, a auditoria já deixa de contar o item como aprovado. `revisao_requisitos.py reabrir <modulo> --propagar` faz o `mover … em-revisao` e registra a invalidação ([`10-revisoes-de-requisitos`](../10-revisoes-de-requisitos/README.md#item-aprovado-que-muda-a-aprovação-é-invalidada)).
5. **Mudou algo já implementado e validado?** Os registros de [`06-qualidade/validacoes`](../06-qualidade/validacoes/README.md) guardam o hash de cada tela, componente e fluxo que provaram. Mudar o **conteúdo** de um deles marca **⚠ revalidar** nos RFs que dependem dele: os da tela, das telas que usam o componente e do fluxo. Mudar só a **etapa** (`design_status.py mover`) não marca nada. No PR da mudança, rode `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py impacto` e cole a saída. Os critérios de interface desses RFs são reexecutados no PR de código, com `validacao.py revalidar`.

Para mudar a etapa, use o script (a partir da raiz do repositório). Ele faz `git mv`, atualiza `status`, `atualizado` e `aprovado_em` e corrige os links que apontam para o item em todo o repositório (menos nos registros históricos de `09-memoria-multi-sessao/logs`, `98-prompt` e atas):

```sh
python3 -I 05-design/_ferramentas/design_status.py mover componente Button aprovado
python3 -I 05-design/_ferramentas/design_status.py mover tela identidade-e-familia/Login aprovado
python3 -I 05-design/_ferramentas/design_status.py mover fluxo identidade-e-familia/01-entrada aprovado
python3 -I 05-design/_ferramentas/design_status.py verificar   # pasta × front matter × dependências
```

Os **fundamentos** (tokens, regras de cor, adaptatividade, plataformas, internacionalização, marca e conversa) não ficam em pasta de etapa: o `status` de cada documento diz se foi aprovado. Hoje todos estão como `rascunho` ou `proposto`.

## Como o design acompanha as etapas

| Etapa (ver `AGENTS.md`) | Artefato de design |
|---|---|
| Requisitos (`01`) | Tela em `telas/` e fluxo em `fluxos/`, citando os `RF-*` |
| Arquitetura (`03`) | ADRs de design system (ADR-0025 a ADR-0029) |
| Componentes (`04` / `codigo/`) | Só componentes, telas e fluxos de `3-aprovado/` |
| Qualidade (`06`) | Checklist de adaptatividade e contraste ([`design-system/adaptatividade.md`](design-system/adaptatividade.md#8-checklist-de-verificação-por-tela)) |

## Cores

A paleta, os tokens, as regras de uso e a tabela de contraste estão em [`design-system/README.md`](design-system/README.md).
