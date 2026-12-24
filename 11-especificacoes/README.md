---
id: ESP
status: proposto
deriva_de: [AGENTS.md, 01-requisitos-funcionais, 10-revisoes-de-requisitos, 05-design, 03-arquitetura/01-sistema/09-modulos-e-camadas, 06-qualidade/validacoes, 98-prompt/2026-12-08-008-specs-de-implementacao.md]
afeta: [codigo, 04-componentes, 06-qualidade/validacoes]
atualizado: 2026-12-23
---

# Especificações de implementação

A ponte entre o requisito aprovado e o código. A revisão ([`10-revisoes-de-requisitos`](../10-revisoes-de-requisitos/README.md)) prova que um RF está pronto para desenvolvimento. A validação ([`06-qualidade/validacoes`](../06-qualidade/validacoes/README.md)) prova que o código atende o RF. Entre as duas, cada RF ganha **uma spec por componente que o implementa**. A spec diz a quem implementa tudo o que precisa saber, sem caçar documentos, e permite que cada componente avance **sozinho e em paralelo**.

```
01 RF aprovado ──► 10 revisão (pronto) ──► 11 spec por componente ──► codigo/ ──► 06 validação
                                              │
                                              ├─ história e cenários (critérios de aceite)
                                              ├─ regras de negócio
                                              ├─ contratos e schemas (a costura entre componentes)
                                              ├─ telas, estados, tamanhos, componentes do design system, fluxos
                                              ├─ RNF, ADRs, decisões adiadas, perguntas
                                              ├─ onde fica o código (módulo, camadas, caminho) e como se verifica
                                              └─ registro de validação e teste esperado por critério
```

## Estrutura

```
11-especificacoes/
├── README.md                               este arquivo: formato, status e processo
├── _ferramentas/especificacao.py           gera, confere e muda o status das specs (só biblioteca padrão)
├── _ferramentas/mapa_de_tela.py           mapa da tela por stack e medidas do protótipo (usado pelo gerador)
├── _ferramentas/stacks.json               template por stack: nome dos componentes, onde procurar, capturas
├── 00-design-system/
│   ├── README.md                           índice GERADO: componente × plataforma
│   └── <Componente>/<plataforma>.md        ex.: Button/app-android.md, Button/app-ios.md, Button/web-app.md
└── 01-identidade-e-familia/                mesmo nome do módulo em 01-requisitos-funcionais
    ├── README.md                           índice GERADO: matriz RF × componente com status e prontidão
    ├── config.json                         ajustes do gerador (ordem, módulo de domínio por RF, pré-requisitos)
    ├── _por-componente/<componente>.md     fila GERADA de cada componente (design system primeiro, depois os RFs)
    └── <capacidade>/<RF-ID>/
        ├── README.md                       visão GERADA do RF: specs, contratos, ordem e paralelismo, design
        └── <componente>.md                 a spec: servico-identidade-familia, app-android, app-ios, web-app,
                                            landing-page (web-admin-app no backoffice; api-agente só no módulo 04)
```

Para achar a spec de um RF em um componente, basta o ID e o nome: `RF-IDF-CONVITE-001` no Android fica em `01-identidade-e-familia/convites/RF-IDF-CONVITE-001/app-android.md`. O mesmo caminho de módulo e capacidade é usado em `06-qualidade/validacoes`.

## De onde vem cada coisa

O gerador não inventa nada: lê o mesmo inventário da revisão de requisitos (`revisao_requisitos.py coletar`) e a mesma base da validação (`validacao.py`).

| Na spec | Fonte (casa do artefato) |
|---|---|
| Quais componentes implementam o RF | Coluna "Componentes" da [matriz de rastreabilidade](../06-qualidade/rastreabilidade/README.md) (`apps` = Android, iOS e web), exceto `api-agente` fora do módulo dele (ver abaixo) |
| Contratos | Coluna "Contratos" da matriz, schemas em `codigo/contratos/`, catálogo em `03-arquitetura/01-sistema/03-cqrs-e-eventos` |
| Telas, estados, tamanhos, componentes do design system, fluxos | `05-design/telas/<etapa>/<modulo>/` e `05-design/fluxos/<etapa>/<modulo>/` cuja linha "Requisitos" cita o RF. Tela aprovada de outro módulo que cita o RF também entra: se o módulo do RF não tem tela para ele, é a tela da spec; se tem, vira só um link |
| Regras, cenários, história | `01-requisitos-funcionais/<modulo>/capacidades/<capacidade>/` |
| RNF e ADRs | Colunas "RNF" e "ADR" da matriz |
| Aprovação | `10-revisoes-de-requisitos/<modulo>/estado.json` (com o hash: aprovação invalidada não conta) |
| Módulo de domínio e caminho no código | [`09-modulos-e-camadas`](../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md) §2 e §5, com ajustes em `config.json` |

Se a matriz ou a ligação de uma tela estiver errada, corrija na casa do artefato e rode `gerar` de novo. Não edite as seções geradas.

## Formato da spec

**Front matter:** `id` (`ESP-<RF>-<componente>`), `status` (manual), `prontidao` (gerado), `responsavel` (manual), `rf`, `componente`, `deriva_de`, `afeta`, `base` (hash da base) e `atualizado`.

### O assistente tem requisitos e cronograma próprios

A `api-agente` só ganha specs a partir dos RFs do módulo [`04-assistente-ia`](../01-requisitos-funcionais/04-assistente-ia/README.md) (`RF-IA-*`), decisão do responsável em 2026-12-08. A implementação do assistente não acompanha a das funcionalidades na interface: um RF de identidade e família fica pronto sem a ferramenta do assistente correspondente. O `uso-via-assistente` de cada capacidade continua sendo a entrada do catálogo de ferramentas (`RF-IA-FERRAMENTAS-*`), que gera as specs da `api-agente` quando o módulo 04 for aprovado. A regra está em `MODULO_DEDICADO` no script.

**Seções geradas** (entre `<!-- gerado:inicio -->` e `<!-- gerado:fim -->`, reescritas a cada `gerar`):

1. **Pronta para implementar?** RF aprovado e sem mudança desde a aprovação, auditoria do RF sem falha, telas, componentes e fluxos em `3-aprovado` (componentes de interface), schemas publicados, pré-requisitos do componente e perguntas ligadas. ⛔ bloqueia, ⚠️ avisa.
2. **Onde implementar:** módulo, camadas e caminho em `codigo/`, regras de arquitetura, arquitetura e ficha do componente.
3. **Contratos:** o papel de cada contrato neste componente (envia, consulta, trata, publica), com schema e catálogo.
4. **Interface** (apps e landing): telas com estados, tamanhos e protótipo, componentes do design system com a spec de cada um na plataforma, fluxos. **Ferramentas do assistente** (só nas specs da `api-agente`, módulo 04): ferramenta, permissão e confirmação.
5. **Regras de negócio** do RF.
6. **Qualidade exigida:** RNF, ADRs e decisões adiadas a conferir.
7. **Critérios de aceite → testes:** um critério por cenário Gherkin (mesmo `C<NN>` e título do registro de validação), com uma sugestão de cobertura, o nível e o arquivo de teste esperado, o comando de verificação, o registro de validação e o template de PR (Definition of Done).
8. **Base desta spec:** o hash de cada artefato de que a spec deriva.

**Seções preservadas:** "Notas de implementação" (decisões locais, desvios, links de PR) e "Histórico" (criação, mudanças de status, mudanças da base).

As specs de design system (`00-design-system/<Componente>/<plataforma>.md`) seguem o mesmo formato, com o alvo na plataforma (`Mfp<Componente>` em `:core:designsystem`, `MFPDesignSystem`, `@mfp/ui`), quem depende (telas e RFs) e a verificação.

## Mapa da tela por stack e medidas do protótipo

Origem: atrito A14 da [análise de 2026-12-11](../08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md), itens BKL-013 e BKL-014. A seção "Interface" das specs de `app-android`, `app-ios`, `web-app` e `landing-page` traz, gerado:

- **Mapa da tela para a stack:** cada bloco do design system que o protótipo aprovado usa (`mfp-<bloco>`), as variantes usadas, o nome do componente na stack e se ele já existe no código. Bloco que "falta" é feito no design system da plataforma antes da tela. O nome por stack vem de [`_ferramentas/stacks.json`](_ferramentas/stacks.json) (Compose, SwiftUI, React), que é o template por stack: mude ali, não nas specs.
- **Medidas próprias das telas:** as regras do `<style>` do protótipo (margens, gaps, tamanhos que não são do design system).
- **Capturas esperadas:** as capturas do roteiro do módulo (`06-qualidade/auditorias-de-desenvolvimento/<modulo>/roteiro-de-captura.json`) que citam o RF na plataforma, com o nome do arquivo, o protótipo que vale em cada tamanho e o que é só evidência.

A spec de cada componente em `00-design-system` ganha **Medidas do protótipo**: as regras do bloco, das variantes e das partes no CSS do design system, com os tokens resolvidos. Os controles do protótipo (`proto-dock`) ficam de fora. As medidas saem do CSS, não de uma renderização: valores que dependem de variável local (`var(--_size)`) aparecem como estão.

## Status

| `status` | Sigla | Quem muda | Quando |
|---|---|---|---|
| `a fazer` | AF | gerador | Spec criada |
| `em implementação` | EI | quem implementa (`status`) | Alguém pegou a spec. Use `--responsavel` |
| `implementada` | OK | quem implementa (`status`) | Código no `main`, os critérios do componente com teste no registro de validação e a jornada de cada caso E2E passando contra dev (`DEC-663`) |
| `a atualizar` | AT | gerador | A base mudou depois de a spec estar em implementação ou implementada: o código precisa acompanhar (e a validação fica **⚠ revalidar** pelo mesmo hash) |
| `obsoleta` | OB | quem remove | RF ou componente saiu. A spec fica com o motivo nas notas |

`prontidao` (`pronta` ou `bloqueada`) é sempre calculada. `verificar` dá erro para spec `em implementação` ou `implementada` que deixou de estar pronta (por exemplo, o RF mudou e perdeu a aprovação).

## Processo

1. **O módulo fica pronto** em `10-revisoes-de-requisitos` (RFs aprovados): gere as specs.
   ```sh
   python3 -I 11-especificacoes/_ferramentas/especificacao.py gerar 01-identidade-e-familia
   ```
2. **Cada componente pega a sua fila** (`_por-componente/<componente>.md`): primeiro os pré-requisitos e as specs de design system da plataforma, depois os RFs na ordem sugerida. Ao começar uma spec:
   ```sh
   python3 -I 11-especificacoes/_ferramentas/especificacao.py status RF-IDF-CONVITE-001 app-android "em implementação" --responsavel "<quem>"
   ```
3. **Implemente seguindo a spec.** Os apps usam o fake do contrato e não esperam o serviço. Os testes citam o RF no nome (`[RF-IDF-CONVITE-001] Nome obrigatório`).
4. **Valide** no mesmo PR: crie o registro do RF se ainda não existir (`validacao.py novo <RF> --componentes ...`, com todos os componentes da spec do RF), preencha as linhas do seu componente e a execução (`/validar-requisito`).
5. **Feche** com `status ... implementada`, rode `gerar <modulo>` para atualizar filas e índice, e `verificar`.
6. **Quando algo da base muda** (história, cenário, regra, contrato, tela, componente, fluxo, ferramenta), `verificar` mostra a spec como desatualizada. O PR da mudança roda `gerar`: a spec é reescrita, a mudança entra no histórico e as specs em andamento ou implementadas passam para `a atualizar`. Se a mudança invalidou a aprovação do RF, a spec fica `bloqueada` até a próxima rodada de revisão.

## Trabalho em paralelo

- **A unidade de trabalho é a spec** (um RF em um componente). Duas sessões nunca pegam a mesma spec: o `responsavel` e o status `em implementação` vão no primeiro commit do PR.
- **O contrato é a costura.** Os schemas já estão em `codigo/contratos`. Os clientes implementam contra o fake (`adapters/outbound`) e o serviço implementa o handler, ao mesmo tempo. Só o teste de integração ou E2E do RF espera o serviço `implementada` (ambiente local, ADR-0035).
- **O design system vem antes das telas na mesma plataforma**, mas os componentes podem ser feitos em paralelo entre si. Uma tela pode usar um stub temporário, registrado nas notas da spec.
- **Plataformas não se esperam:** Android, iOS e web têm módulos próprios (R3 de `09-modulos-e-camadas`), então specs do mesmo RF em plataformas diferentes não tocam os mesmos arquivos.
- **Arquivos compartilhados:** o registro de validação do RF e os índices gerados. No registro, cada componente edita só as próprias linhas; num conflito, mantenha as duas linhas e renumere as execuções `E<n>`. Índices e filas não precisam de merge manual: rode `gerar` de novo.

## Verificação

```sh
python3 -I 11-especificacoes/_ferramentas/especificacao.py verificar [<modulo>|todos] [--estrito]
```

Dá erro para spec faltando, status inválido e spec em andamento ou implementada que não está pronta. Dá aviso para spec desatualizada (erro com `--estrito`) e para spec que sobrou sem RF ou componente.
