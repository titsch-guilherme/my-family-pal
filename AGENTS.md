# AGENTS.md — myfamilypal

Guia para pessoas e agentes de IA que trabalham neste repositório. Leia este arquivo antes de criar ou alterar qualquer coisa.

## 1. O que é o projeto

**My Family Pal**: hub de gestão do dia a dia da família, com módulos que crescem ao longo do tempo (iniciais: alimentação e saúde/exercícios). É **AI Native**: todas as funcionalidades podem ser usadas pelo assistente. Autenticação por conta Google; membros entram em uma família por convite (e-mail, SMS ou WhatsApp).

### Invariantes (não mudam sem um ADR aprovado)

1. **Apps nativos:** Android em Kotlin, iOS em Swift.
2. **Backoffice:** `web-admin-app` em React.
3. **CQRS:** os microsserviços separam commands (escrita) e queries (leitura).
4. **`api-agente` é isolada** dos microsserviços, com autenticação e segurança próprias. Ela só chega aos serviços por contratos CQRS publicados.
5. **AI Native:** toda capacidade funcional nova precisa ter o campo "uso via assistente" preenchido.

## 2. Hierarquia (do macro ao micro)

Quanto menor o número do nível, maior a autoridade. Em caso de conflito, **o nível superior vence**.

| Nível | Pasta | Responde | Autoridade |
|---|---|---|---|
| 0 | `00-visao` | Por que existe, para quem | Define a intenção; guia todo o resto |
| 1 | `01-requisitos-funcionais` e `02-requisitos-nao-funcionais` | O que faz e com que qualidade | Fonte da verdade sobre comportamento esperado |
| 2 | `03-arquitetura` | Como será construído (decisões) | Restringe os componentes |
| 3 | `04-componentes` | Como cada parte é implementada | Implementa o que os níveis acima definem |
| 4 | `05-design`, `06-qualidade`, `07-devops` | Como se apresenta, se verifica e se entrega | Apoio transversal; deriva dos níveis 0 a 3 |
| — | `08-governanca` | Como o projeto é conduzido | Registro; não define comportamento do produto |

Regras de hierarquia:

- **Nunca edite um nível para contradizer um superior.** Se a implementação exige mudar algo acima, altere o nível superior primeiro (ou registre um ADR) e só então desça a mudança.
- Dentro de `01`, a ordem é módulo → capacidade → funcionalidade. Dentro de `04`, componente → docs/src/tests.
- Requisitos funcionais (RF) e não funcionais (RNF) têm o mesmo nível; RNF restringe como o RF é atendido.

## 3. Mapa de pastas

```
myfamilypal/
├── AGENTS.md                      este arquivo
├── README.md                      apresentação e convenções de estrutura
├── 00-visao/                      proposta de valor, glossário, personas, roadmap
├── 01-requisitos-funcionais/      módulo > capacidade > funcionalidade
│   ├── _template-modulo/
│   ├── 01-identidade-e-familia/
│   ├── 02-alimentacao/
│   ├── 03-saude-e-exercicios/
│   ├── 04-assistente-ia/
│   └── 05-backoffice/
├── 02-requisitos-nao-funcionais/  um atributo de qualidade por pasta
├── 03-arquitetura/                contexto, ADRs, CQRS/eventos, dados, segurança, integrações, infra
├── 04-componentes/
│   ├── app-android/  app-ios/  web-app/  web-admin-app/
│   ├── api-agente/                isolada
│   └── servicos-cqrs/             _contratos-compartilhados + um serviço por domínio
├── 05-design/                     design system, fluxos, protótipos, conversa com assistente, marca
├── 06-qualidade/                  estratégia de testes, avaliação do assistente, rastreabilidade
├── 07-devops/                     ci-cd, ambientes, infra como código, operação
└── 08-governanca/                 riscos, backlog, atas e decisões, pesquisas
```

### Para que serve cada pasta e o que ela recebe

| Pasta | Recebe | Não recebe |
|---|---|---|
| `00-visao` | Intenção, personas, jornadas, termos do domínio, fases | Detalhe de funcionalidade ou tecnologia |
| `01-requisitos-funcionais` | Histórias, regras de negócio, fluxos e uso via assistente por capacidade | Escolhas de tecnologia; metas de desempenho |
| `02-requisitos-nao-funcionais` | Atributos com métrica, meta e forma de verificação | Comportamento de negócio |
| `03-arquitetura` | Decisões estruturais, contratos, modelo de dados, fronteiras de confiança | Código; requisitos de negócio |
| `04-componentes` | Docs, código e testes de cada componente | Decisões que afetam mais de um componente (vão para `03`) |
| `05-design` | Tokens, wireframes, protótipos, marca | Regras de negócio |
| `06-qualidade` | Estratégia, conjuntos de avaliação, matriz de rastreabilidade | Testes de um componente específico (ficam no `tests/` dele) |
| `07-devops` | Pipelines, ambientes, infra, runbooks globais | Runbook de um único componente (fica em `docs/runbook`) |
| `08-governanca` | Riscos, backlog, atas, pesquisas | Qualquer requisito vigente |

## 4. Como o conteúdo progride entre pastas

O fluxo normal desce na hierarquia. Cada transição tem um critério de passagem: só avance quando ele for atendido.

```
00-visao
   ↓  (necessidade validada, persona e jornada descritas)
01/02 requisitos  (RF + RNF)
   ↓  (critérios de aceite escritos; RNF com métrica; uso via assistente definido)
03-arquitetura  (ADRs, contratos CQRS, dados, segurança)
   ↓  (decisão aprovada; contrato de command/query/evento publicado)
04-componentes  (docs locais → src → tests)
   ↓  (testes passando; critérios de aceite cobertos)
06-qualidade  (rastreabilidade atualizada) → 07-devops (entrega)
```

`05-design` acompanha as etapas 01 a 04. `08-governanca` registra o que aconteceu em qualquer etapa.

### Critérios de passagem

| De → Para | Critério para avançar | Artefato gerado no destino |
|---|---|---|
| Visão → Requisitos | Problema, persona e jornada definidos | Módulo/capacidade em `01`; atributos em `02` |
| Requisitos → Arquitetura | Histórias com critério de aceite; RNF com métrica; campo "uso via assistente" preenchido | ADR, contrato de command/query/evento, atualização do modelo de dados |
| Arquitetura → Componentes | ADR com status `aprovado`; contrato publicado em `servicos-cqrs/_contratos-compartilhados` | Requisitos locais em `docs/requisitos` do componente, depois código e testes |
| Componentes → Qualidade | Testes cobrem os critérios de aceite | Linha na matriz de `06-qualidade/rastreabilidade` |
| Qualidade → DevOps | Rastreabilidade completa e RNF verificados | Pipeline/ambiente atualizado |

### Fluxo de retorno (feedback para cima)

Quando a implementação revela algo que os níveis superiores não previam:

1. Registre o achado em `08-governanca/atas-e-decisoes` ou `riscos`.
2. Proponha a mudança no nível correto (requisito, ADR ou visão), com status `proposto`.
3. Após aprovação, desça a mudança pelo fluxo normal.
4. Nunca resolva só no código e deixe a documentação superior desatualizada.

## 5. Receitas por tipo de mudança

**Nova funcionalidade**
1. Localize o módulo em `01`. Se não existir, copie `_template-modulo` com o próximo número.
2. Crie ou atualize a capacidade (histórias, regras, fluxos, **uso via assistente**).
3. Verifique se há RNF afetado em `02`; crie ou ajuste.
4. Se exigir novo contrato, abra ADR e contrato em `03` e `servicos-cqrs/_contratos-compartilhados`.
5. Atualize o catálogo de ferramentas do assistente em `01-requisitos-funcionais/04-assistente-ia`.
6. Implemente nos componentes afetados e atualize a rastreabilidade.

**Novo requisito não funcional:** copie `_template-atributo`, defina métrica e meta, liste componentes afetados e atualize `06-qualidade`.

**Nova decisão arquitetural:** crie `03-arquitetura/02-decisoes-adr/NNNN-titulo.md` (status `proposto`), liste impactos nos componentes e só então altere `04`.

**Novo componente:** copie `04-componentes/_template-componente`, referencie os requisitos de origem, registre no mapa deste arquivo e em `03-arquitetura/01-contexto-e-visao-geral`.

**Novo microsserviço:** copie `servicos-cqrs/_template-servico`, publique seus contratos em `_contratos-compartilhados`, ligue-o a um módulo de `01` e exponha ao `api-agente` apenas via contrato.

**Remover algo:** marque o documento como `obsoleto` com data e motivo, remova as referências na rastreabilidade e só então apague a pasta.

## 6. Convenções

### Identificadores

| Tipo | Formato | Exemplo |
|---|---|---|
| Requisito funcional | `RF-<modulo>-<capacidade>-NNN` | `RF-ALI-CARDAPIO-001` |
| Requisito não funcional | `RNF-<atributo>-NNN` | `RNF-DESEMPENHO-002` |
| Decisão de arquitetura | `ADR-NNNN` | `ADR-0007` |
| Contrato | `CMD-`, `QRY-`, `EVT-` + nome | `CMD-CriarReceita` |

### Cabeçalho mínimo dos documentos (front matter)

```yaml
---
id: RF-ALI-CARDAPIO-001
status: rascunho        # rascunho | proposto | aprovado | implementado | obsoleto
deriva_de: [00-visao/proposta-de-valor]
afeta: [servico-alimentacao, api-agente, app-android]
atualizado: 2026-12-06
---
```

### Regras gerais

- Cada pasta tem um `README.md`. Mantenha-o curto e fiel ao conteúdo.
- Linke em vez de copiar: uma informação tem **uma casa**; as outras pastas apontam para ela.
- Prefixos numéricos indicam ordem relevante; pastas iniciadas por `_` são modelos ou itens compartilhados.
- Escreva a documentação em português; identificadores, nomes de código e contratos em inglês ou no padrão da linguagem do componente.
- Dados de saúde são sensíveis: qualquer documento que os trate deve apontar para `02-requisitos-nao-funcionais/privacidade-e-conformidade`.

## 7. Regras para agentes de IA

1. **Orientação primeiro:** leia este arquivo, o `README.md` da pasta de destino e os documentos listados em `deriva_de`.
2. **Escreva no nível certo:** use a tabela da seção 3. Se o conteúdo não cabe em nenhuma pasta, pergunte antes de criar uma nova.
3. **Respeite a hierarquia:** não altere um nível superior para justificar uma mudança inferior sem registrar a proposta e obter aprovação.
4. **Não invente requisitos:** se algo estiver ausente ou ambíguo, registre como pergunta em `08-governanca` e pergunte ao responsável.
5. **Preserve as invariantes** da seção 1. Mudar uma delas exige ADR aprovado.
6. **Mantenha a rastreabilidade:** toda entrega deve citar o RF/RNF de origem e atualizar `06-qualidade/rastreabilidade`.
7. **Segurança do agente:** o `api-agente` nunca acessa dados diretamente. Só usa as ferramentas expostas pelos contratos CQRS, e ações destrutivas ou sensíveis exigem confirmação do usuário (ver `01-requisitos-funcionais/04-assistente-ia`).
8. **Mudanças pequenas e revisáveis:** uma mudança lógica por vez, com o que mudou e por quê.
9. **Sem segredos no repositório:** credenciais, tokens e dados reais de usuários nunca entram nos arquivos.

## 8. Checklist antes de concluir qualquer tarefa

- [ ] O conteúdo está na pasta correta e no nível correto da hierarquia?
- [ ] Os documentos têm front matter com `id`, `status`, `deriva_de` e `afeta`?
- [ ] Os níveis superiores continuam consistentes com o que foi feito?
- [ ] "Uso via assistente" preenchido para toda capacidade nova ou alterada?
- [ ] RNF afetados revisados?
- [ ] Rastreabilidade e READMEs atualizados?
- [ ] Nenhuma invariante violada?

<!-- CODEGRAPH_START -->
## CodeGraph

In repositories indexed by CodeGraph (a `.codegraph/` directory exists at the repo root), reach for it BEFORE grep/find or reading files when you need to understand or locate code:

- **MCP tool** (when available): `codegraph_explore` answers most code questions in one call — the relevant symbols' verbatim source plus the call paths between them, including dynamic-dispatch hops grep can't follow. Name a file or symbol in the query to read its current line-numbered source. If it's listed but deferred, load it by name via tool search.
- **Shell** (always works): `codegraph explore "<symbol names or question>"` prints the same output.

If there is no `.codegraph/` directory, skip CodeGraph entirely — indexing is the user's decision.
<!-- CODEGRAPH_END -->
