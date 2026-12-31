---
id: QUAL-VALIDACOES
status: proposto
deriva_de: [06-qualidade/README.md, 06-qualidade/estrategia-de-testes, 06-qualidade/rastreabilidade, 03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md, 98-prompt/2026-12-08-006-validacao-de-requisitos-implementados.md]
afeta: [06-qualidade/rastreabilidade, .github, codigo, 10-revisoes-de-requisitos]
atualizado: 2026-12-08
---

# Validações

A outra ponta da revisão de requisitos. A revisão ([`10-revisoes-de-requisitos`](../../10-revisoes-de-requisitos/README.md)) prova que o requisito está pronto para desenvolvimento. A validação prova que o **código implementado atende o requisito**. Para cada RF (ou RNF) implementado existe **um registro de validação**, versionado, que liga:

```
RF  →  critério de aceite (cada cenário Gherkin)  →  teste em codigo/  →  execução (SHA, onde, resultado)  →  evidência (run da CI ou PR)
         ↑
         base validada: a versão (hash) de cada artefato que a validação cobriu —
         história, cenários, regras de negócio, contratos, telas, componentes e fluxos
```

O registro é a **casa** dessa ligação. Ele também registra **contra qual versão** de cada artefato a prova foi feita. Assim, quando um requisito, uma tela, um componente do design system ou um fluxo muda, a validação antiga não some nem continua valendo em silêncio: ela fica marcada para revisitar ([regras abaixo](#revisitar-a-validação-quando-algo-muda)). O índice do módulo, gerado por `validacao.py indice`, reúne o status de cada RF e o link para o registro, e o PR e o run da CI guardam a prova bruta.

## Estrutura

```
06-qualidade/validacoes/
├── README.md                          este arquivo: formato, status e processo
├── _ferramentas/validacao.py          cria, confere e indexa os registros (só biblioteca padrão)
├── 01-identidade-e-familia/           mesmo nome do módulo em 01-requisitos-funcionais
│   ├── README.md                      índice GERADO: todos os RFs do módulo, status, cobertura, última execução
│   └── <capacidade>/                  mesmo nome da capacidade (ex.: convites/)
│       └── RF-IDF-CONVITE-001.md      registro de validação de um RF
├── 02-alimentacao/  03-saude-e-exercicios/  04-assistente-ia/  05-backoffice/
└── rnf/
    └── RNF-DESEMP-001.md              registro de validação de um RNF (mesmo formato)
```

Para achar a prova de um requisito, basta o ID: `RF-IDF-CONVITE-001` fica em `validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-001.md`. No sentido contrário, o teste cita o ID do RF no nome ou numa anotação, então `grep -r RF-IDF-CONVITE-001 codigo/` acha todos os testes do requisito.

## O que vai no repositório e o que fica fora

| Item | Onde fica | Por quê |
|---|---|---|
| Registro de validação: critérios, testes, execuções, resultados em texto, links | **Aqui**, versionado | É pequeno, em texto, e não tem dado pessoal. Sobrevive à expiração dos artefatos da CI. Mostra a história da validação no `git log` |
| Relatórios, capturas, vídeos, `.xcresult`, `.zip` de testes locais | Imagens e vídeos na pasta de imagens (`DEC-602`) e o resto em `_local/` da [auditoria de desenvolvimento](../auditorias-de-desenvolvimento/README.md) do módulo, publicados com o relatório consolidado e linkados no PR (ADR-0044) | ADR-0036 §7: binários incham o repositório e podem carregar dado pessoal |
| Relatórios dos testes da CI | Run do `ci-<componente>.yml` / `deploy-dev.yml` | Gerados pelo pipeline; o registro guarda o link e o resumo (passou/falhou) |
| O teste em si | `codigo/<tipo>/<componente>/...` | ADR-0030 |

O resumo da execução (`12 passou / 0 falhou`) é copiado para o registro justamente porque os artefatos do GitHub Actions expiram e o PR pode ser difícil de achar depois.

## Formato do registro

Gerado por `validacao.py novo <RF-ID>`, já com um critério por cenário Gherkin da história. Partes:

**Front matter:** `id: VAL-<RF>`, `status`, `deriva_de` (pasta das histórias), `afeta` (componentes), `rf` (ou `rnf`), **`status_teste`** e `atualizado`.

**0. Base validada** (gerada pelo script, não editar): uma linha por artefato coberto, com `Tipo | Artefato | Hash | Validado por`. `Validado por` é a execução que provou aquela versão, e `—` significa ainda não validado. As fontes e o alcance de cada tipo estão na [tabela de revisitar](#revisitar-a-validação-quando-algo-muda).

**1. Critérios de aceite → testes**

| Coluna | Conteúdo |
|---|---|
| Critério | `C<NN>` + **título exato** do cenário Gherkin (o script compara pelo título) |
| Componente | Abreviação da matriz (`and`, `ios`, `web`, `id-fam`, `agente`...). Um critério coberto em várias plataformas ganha uma linha por plataforma |
| Nível | Começa pela **camada** do caso de teste do RF: `unitário`, `mockado`, `screenshot` ou `E2E`, com o detalhe entre parênteses (ex.: `mockado (Compose + gateway em memória)`). Registros antigos (`unidade`, `componente`, `integração`, `instrumentado`) são lidos pelas palavras (`validacao.py`, `camada_do_nivel`), e `verificar` avisa quando não dá para dizer a camada. A auditoria de desenvolvimento confere que cada caso tem teste na camada declarada ([estratégia §2.9](../estrategia-de-testes/README.md#29-casos-de-teste-e-camadas)) |

Cenários do módulo 04 que dependem do modelo de linguagem **não têm linha de teste**: são observados em uso, por telemetria ([`avaliacao-do-assistente`](../avaliacao-do-assistente/README.md), ADR-0053). O registro de validação do RF cita o sinal (`SIN-IA-NN`) na observação. Quando o sistema também garante a regra, o teste determinístico tem a sua linha normalmente.
| Teste | Caminho do arquivo em `codigo/` (pode ter `::NomeDoTeste`), ou `N/A — motivo` (ex.: cenário depende de pergunta em aberto). Com o resultado `pendente`, o `N/A` não cobre o critério: o teste ainda falta |
| Onde roda | `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod` ([estratégia §3](../estrategia-de-testes/README.md#3-onde-cada-teste-roda-ci--local--dev--prod)) |
| Execução / Resultado | ID da execução mais recente que cobre o critério (`E<n>`) e `passou` / `falhou` / `pulou` |

**2. Execuções:** uma linha por rodada de testes, sem apagar as antigas: `E<n> | data | SHA | onde | resumo do resultado | registro e evidência`. Execução `Local` **precisa** apontar o relatório da auditoria de desenvolvimento (link publicado) ou o PR que o linka (ADR-0044). Execução da CI aponta o run.

**3. RNF verificados junto** (opcional).

**4. Revalidações** (escrita pelo `revalidar`): `V<n> | data | artefatos alterados (hash antes→depois) | critérios reexecutados | sem impacto (motivo) | execução`. `V1` é a validação inicial.

**5. Critérios retirados:** cenários que saíram da história. A linha sai da tabela 1 e fica aqui com a última execução e o resultado.

**6. Desvios e observações:** o que não foi coberto e por quê, com link para a pergunta ou o risco.

## Status de teste

Mesma escala de [`06-qualidade/README.md`](../README.md), regra 2:

| `status_teste` | Quando |
|---|---|
| `não iniciado` | Sem registro (padrão de todo RF) |
| `em andamento` | Registro criado, testes sendo escritos ou falhando |
| `automatizado` | **Todos** os critérios com teste (ou `N/A — motivo`) e a última execução de cada um `passou` |
| `verificado em dev` | `automatizado` + execução em `dev` (G2) passando |
| `verificado em prod` | `verificado em dev` + fumaça/sintético em `prod` passando |
| `regrediu` | Uma execução posterior falhou. Volta ao status anterior quando passar de novo |

O script recusa `automatizado` ou superior com critério sem teste, sem execução aprovada ou com a base ainda não fechada (`revalidar` da validação inicial). **⚠ revalidar (n)** não é um status: é uma marca que aparece no índice do módulo quando algum artefato da base mudou. O status continua sendo o último que foi provado, mas o registro não passa no portão G3 até ser revalidado.

## Processo: sempre que um requisito for implementado e validado

1. **Antes de codar** (o RF está pronto em `10-revisoes-de-requisitos` e a spec do componente em [`11-especificacoes`](../../11-especificacoes/README.md) está `pronta`): crie o registro. A spec lista, por componente, os mesmos critérios `C<NN>` com o teste esperado.
   ```sh
   python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-CONVITE-001 --componentes and,ios,id-fam
   ```
2. **Ao escrever cada teste**, cite o RF no nome ou na anotação (`[RF-IDF-CONVITE-001] Nome obrigatório`) e preencha `Componente`, `Nível`, `Teste` e `Onde roda` na linha do critério.
3. **Ao rodar**, acrescente uma linha `E<n>` em "Execuções" com o SHA, onde rodou, o resumo do resultado e o link (run da CI ou `PR #<n>`). Atualize `Execução` e `Resultado` dos critérios cobertos. Os anexos de teste local vão no PR, no formato do template da aplicação.
4. **Feche a base** da validação inicial com a execução que completou a cobertura (grava `V1` e o hash de cada artefato):
   ```sh
   python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py revalidar RF-IDF-CONVITE-001 --execucao E2
   ```
   Em seguida, **suba o `status_teste`** e regenere o índice do módulo, que fica fora do git (`DEC-1360`):
   ```sh
   python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py indice <modulo>
   python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py verificar <modulo>
   ```
5. **No PR:** o registro entra no mesmo PR do código. O checklist do template pede o registro, e o revisor confere `verificar` sem erros.
6. **Depois do deploy** (`deploy-dev.yml`, `deploy-prod.yml`): nova execução com o run do deploy e o status `verificado em dev` / `verificado em prod`.
7. **Se algo da base mudar** (requisito, regra, contrato, tela, componente ou fluxo), siga [Revisitar a validação](#revisitar-a-validação-quando-algo-muda).

## Revisitar a validação quando algo muda

Uma validação vale para a **versão** dos artefatos que ela cobriu. O hash é o mesmo da revisão de requisitos: ignora o front matter e o nome da pasta de etapa. Por isso, mover uma tela de `2-em-revisao` para `3-aprovado` não invalida nada, e mudar o conteúdo dela invalida.

### O que cada mudança obriga a revisitar

| Artefato alterado (tipo na base) | De onde vem a ligação com o RF | Critérios a reexecutar ou justificar |
|---|---|---|
| Texto da história, título do RF (`RF`) | Seção `### RF-…` em `historias-de-usuario` | Todos |
| Cenário Gherkin alterado (`Cenário`) | Bloco `gherkin` da história | Só o critério desse cenário |
| Cenário novo | Idem | Criar o critério na tabela 1, testar e executar |
| Cenário removido | Idem | Nenhum teste: o critério vai para "Critérios retirados" com a última prova. O teste em `codigo/` é removido ou adaptado no mesmo PR |
| Regra de negócio (`RN`) | Coluna "Requisitos" de `regras-de-negocio` | Todos |
| Schema de contrato (`Contrato`) | Coluna "Contratos" da matriz → `codigo/contratos/**/<Nome>.v<n>.json` | Todos (e o teste de contrato do serviço) |
| Tela (`Tela`) | Linha "Requisitos" da tela em `05-design/telas/<etapa>/` | Critérios de interface (componente `and`, `ios`, `web`, `admin`, `land`) |
| Componente do design system (`Componente`) | `componentes:` das telas do RF | Critérios de interface |
| Fluxo (`Fluxo`) | Linha "Requisitos" do fluxo em `05-design/fluxos/<etapa>/` | Critérios de interface |
| Nova tela, fluxo, regra ou contrato ligado ao RF | Idem | Como "alterado": a base passa a incluir o artefato |
| Meta do RNF (`RNF`) | Linha do RNF em `02-requisitos-nao-funcionais` | O critério da meta |

"Justificar" significa declarar o critério como **sem impacto, com motivo** (ex.: `C04: o aviso não usa o botão alterado`). A justificativa fica gravada na rodada e é revisada no PR como qualquer outra prova.

### Regras

1. **Nada é apagado.** Execuções antigas ficam na tabela 2. Cada rodada `V<n>` diz o que mudou (hash antes→depois), o que foi reexecutado, o que não teve impacto e qual execução prova. Critério retirado vai para a tabela 5. O `git log` do registro completa o histórico.
2. **Quem muda avisa.** O PR que altera história, regra, contrato, tela, componente ou fluxo roda `validacao.py impacto` e cola a saída na descrição do PR (template `docs` e os de aplicação). Não é preciso editar o registro nesse PR: a marca **⚠ revalidar** aparece sozinha, porque o hash mudou.
3. **Quem implementa revalida.** O PR de código que acompanha a mudança reexecuta os critérios afetados, acrescenta a execução, atualiza `Execução`/`Resultado` na tabela 1 e fecha a rodada:
   ```sh
   python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py revalidar RF-IDF-CONVITE-001 --execucao E3 \
       --reexecutados C01,C02,C03,C05 --sem-impacto "C04: o aviso não usa o botão alterado"
   ```
   **Uma plataforma por vez (ADR-0081).** Com `--componentes web` (ou `sau`, `and,ios`...), a rodada fecha só esses componentes: confere as linhas deles na tabela 1 e deixa os outros na coluna **Falta revalidar** da tabela 0, que só existe enquanto falta alguém. Artefato que muda de novo volta a faltar em todos. Tela, componente e fluxo só faltam nos componentes de interface. A validação inicial é sempre de todos.

   O script recusa a rodada se algum critério afetado não estiver reexecutado (com execução `E3` ou posterior aprovada) nem justificado, ou se houver cenário novo sem critério.
4. **Mudança sem código** (ex.: só texto de tela, sem efeito no app) também fecha a rodada: reexecute os testes afetados, mesmo que nada no código tenha mudado, e registre a execução. Se nenhum teste puder ser afetado, justifique todos os critérios.
5. **Enquanto estiver ⚠ revalidar**, o RF não passa no portão **G3** (`verificar --estrito`). No PR (CI `ci-docs` e `gate`), bloqueia quando o próprio PR muda o RF: a seção da história, uma regra de negócio que cita o RF ou o registro (`verificar --estrito-no-pr origin/main`, DEC-933). Se o PR traz código escrito à mão, com ou sem contrato, bloqueia só o que falta nos componentes que ele muda; o que falta nos outros é aviso, e cada app entra no próprio PR (DEC-2661). O PR só de documentos ou só de contrato continua cobrado por inteiro; README e arquivo gerado dentro de um componente não contam como código dele. Mudança só de tela, componente ou fluxo continua aviso no PR de documentos. No portão de código, bloqueia também o PR cujo código cita o RF, só nos componentes que ele muda (DEC-662).
6. **Falha na reexecução** → `status_teste: regrediu` até passar de novo. A falha fica registrada na tabela 2.
7. **RF obsoleto:** o registro fica, com `status: obsoleto` e o motivo em "Desvios". Ele não é apagado junto com o requisito, porque é a prova do que existiu.
8. **Aprovação e validação caem juntas.** O hash que marca ⚠ revalidar aqui é o mesmo que invalida a aprovação do item em `10-revisoes-de-requisitos` ([item aprovado que muda](../../10-revisoes-de-requisitos/README.md#item-aprovado-que-muda-a-aprovação-é-invalidada)): o RF volta para `proposto` (`reabrir --propagar`), passa por nova rodada de revisão e só então é revalidado. Reaprovar não revalida, e revalidar não reaprova: são dois registros, um em `10-revisoes-de-requisitos/<modulo>/estado.json` e outro aqui.

## O que o `verificar` confere

- Todo cenário Gherkin da história tem critério no registro, e nenhum critério sobra.
- O registro está na pasta do módulo e da capacidade do RF, com o nome igual ao ID.
- O arquivo de teste existe, e há aviso se ele não cita o ID do RF.
- Cada critério aponta uma execução que existe. Toda execução tem SHA e registro, e a local aponta o PR.
- `status_teste` é coerente com a cobertura e com a base (`automatizado` ou acima exige base fechada).
- Artefatos da base que mudaram, com os critérios afetados. É aviso por padrão e erro com `--estrito`, usado no G3 e no release.
- Nenhum RF tem status `implementado` sem registro.

`impacto` mostra o mesmo em Markdown, pronto para a descrição do PR. Sai com código 1 se houver erro, para poder entrar como passo do `ci-docs`. A decisão de ligar isso fica com o coordenador.

## Ligações

- Estratégia (o que testar, onde roda, portões G1–G6): [`estrategia-de-testes`](../estrategia-de-testes/README.md). O portão **G3** exige os RFs da entrega com registro.
- Evidência no PR: [ADR-0036 §7](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md#7-evidências-no-pr) e os [templates de PR](../../.github/PULL_REQUEST_TEMPLATE/).
- Prontidão antes de implementar: [`10-revisoes-de-requisitos`](../../10-revisoes-de-requisitos/README.md). O script reaproveita o coletor de lá para ler RFs e cenários.
- Skill para agentes: [`/validar-requisito`](../../.claude/skills/validar-requisito/SKILL.md).
