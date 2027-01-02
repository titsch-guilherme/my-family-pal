---
id: QUAL-AUDITORIAS-DEV
status: proposto
deriva_de: [06-qualidade/README.md, 06-qualidade/validacoes/README.md, 03-arquitetura/01-sistema/02-decisoes-adr/0043-auditoria-de-desenvolvimento-por-rf.md, 03-arquitetura/01-sistema/02-decisoes-adr/0044-gate-de-auditoria-e-evidencias-moveis-automatizadas.md, 03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md]
afeta: [06-qualidade/validacoes, 11-especificacoes, .claude/skills/auditar-desenvolvimento, .github/PULL_REQUEST_TEMPLATE, codigo/e2e-mobile]
atualizado: 2026-12-23
---

# Auditorias de desenvolvimento

A contraparte da [auditoria de requisitos](../../10-revisoes-de-requisitos/README.md). Aquela mostra se um RF está pronto para desenvolvimento; esta mostra, **num único relatório por módulo**, se o desenvolvimento de cada RF está **completo** e com que prova: requisito, specs, registro de validação, testes executados e capturas de cada tela em cada plataforma. Decisão: [ADR-0043](../../03-arquitetura/01-sistema/02-decisoes-adr/0043-auditoria-de-desenvolvimento-por-rf.md). Skill: `/auditar-desenvolvimento`.

**Dois portões, por capacidade ([ADR-0081](../../03-arquitetura/01-sistema/02-decisoes-adr/0081-portoes-por-capacidade.md), `DEC-660` a `DEC-662`).** Capacidade é a pasta `01-requisitos-funcionais/<modulo>/capacidades/<capacidade>/`, escrita `03/execucao-de-treino`. A auditoria de requisito, o `pre-voo`, o `pronto` e o pacote carimbado continuam por módulo.

| Portão | Comando | Cobra |
|---|---|---|
| De código (G0) | `gate --base origin/main`, **uma vez por PR** | Os RFs que o código do PR toca, nos componentes que ele muda |
| De qualidade | `gate 03/execucao-de-treino --fechamento` (ou `gate 03 --fechamento`, todas as do módulo) | A capacidade inteira, em todas as plataformas, E2E incluído |

O relatório que o portão gera é **a** evidência do PR (substitui capturas, vídeos e relatórios de teste avulsos).

**G0 verde no PR não é capacidade completa.** O portão de código imprime, por capacidade, `X de Y RFs completos` e `faltam N itens para fechar`. Origem: [revisão crítica do EP-22](../../08-governanca/atas-e-decisoes/2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md) (o G0 passou com 35 RFs parciais e 43 cenários sem teste no Android).

## Estrutura

```
06-qualidade/auditorias-de-desenvolvimento/
├── README.md                       este arquivo
├── .gitignore                      ignora */_local/
├── _ferramentas/
│   ├── auditar-prototipo.cjs       testa o gabarito antes do código: cada tela × estado × tamanho (Playwright; sobe o próprio servidor)
│   ├── estrutura-prototipo.cjs     extrai o que cada tela desenha por estado e tamanho (da árvore de trabalho ou de um commit)
│   ├── consistencia_prototipo.py   compara a estrutura com a base: mudança parcial × escopo do RF e da capacidade
│   ├── auditoria_dev.py            pronto [--carimbar] | pacote | pre-voo | testes | capturas | registrar-captura | importar-capturas | ligar | specs | auditar | gate [--fechamento] (só biblioteca padrão)
│   ├── comparar-design.cjs         aderência de cada captura ao protótipo aprovado (Playwright)
│   ├── servir-repositorio.cjs      servidor de arquivos dos protótipos, usado por auditar-prototipo e comparar-design
│   ├── capturar-web.cjs            capturas do web-app com Playwright, pelo roteiro; recusa servidor que não é desta worktree
│   └── capturar-dispositivo.sh     captura assistida (adb, simctl): só para o que ainda não tem teste
└── 01-identidade-e-familia/        mesmo nome do módulo em 01-requisitos-funcionais
    ├── README.md                   histórico GERADO das auditorias
    ├── config.json                 suítes do módulo (comando, pasta, requisitos da máquina, pasta de capturas), aderencia_minima, telas_por_plataforma e adiamentos
    ├── roteiro-de-captura.json     o que capturar: tela, estado, RFs, critérios, rota e passos no web, como chegar nos apps
    ├── auditoria-prototipo.json    GERADO por auditar-prototipo.cjs: achados por tela e textos fora do catálogo
    ├── consistencia-prototipo.json GERADO por `auditoria_dev.py consistencia`: achados e a tabela por tamanho de cada tela
    ├── prontidao.json              GERADO por `pronto`: o que falta para o código começar
    ├── pacote.json                 GERADO por `pronto --carimbar`: hash de cada input e as mudanças classificadas depois
    ├── aderencia-design.json       GERADO: nota de aderência de cada captura ao protótipo
    ├── capturas.json               manifesto GERADO do que foi capturado (arquivo, plataforma, tamanho, commit, dados)
    ├── historico.json              GERADO
    ├── AAAA-MM-DD-auditoria-dev.html   relatório (GERADO; não edite)
    ├── AAAA-MM-DD-auditoria-dev.json   os mesmos dados, para outras ferramentas
    └── _local/                     FORA DO GIT: testes/ (JUnit XML), fechamento-<capacidade>.json e os links midia/ e design/ para a pasta de imagens
```

**Pasta de imagens ([`DEC-602`](../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md)).** Todas as imagens e vídeos da auditoria ficam fora do repositório, ao lado do clone principal:

```
~/projects/my-family-pal-screenshots/
└── <worktree>/                     nome da pasta da worktree (no clone principal, my-family-pal)
    └── <modulo>/
        ├── midia/                  capturas e vídeos
        └── design/                 protótipos e mapas de diferença da aderência
```

- As ferramentas criam a pasta e gravam nela sozinhas. `_local/midia` e `_local/design` viram links para ela, e é por eles que o relatório abre as imagens. Imagens que já estavam em `_local/` são movidas na primeira execução; se o nome existe nos dois lugares, fica a mais nova.
- `auditoria_dev.py pasta-imagens <modulo> [midia|design]` imprime o caminho. `MFP_AUDIT_IMAGES` troca a pasta raiz.
- Há uma subpasta por worktree para que duas threads no mesmo módulo não sobrescrevam as capturas uma da outra. Apagar a worktree não apaga as imagens; a limpeza da pasta é manual, com o ok do responsável.

## Processo

Na raiz do repositório (Python 3.9+; no macOS, `python3.14 -I ...` também serve):

0. **Pré-voo, antes de implementar** (só leitura; uma vez por módulo e plataforma):
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py pre-voo 01 [--estrito]
   ```
   Lista, num lote numerado: tela do RF sem item no roteiro numa plataforma; RF que cita uma tela cujo README não cita o RF; dependência de outro módulo; e, para conferir, textos entre aspas dos cenários que não estão no catálogo (pt-BR) ou em nenhum protótipo do módulo. Os itens "Para decidir" vão ao responsável de uma vez só; cada resposta vira `DEC-NNN` e, se for o caso, uma entrada em `telas_por_plataforma` ou `adiamentos`. `--estrito` sai com erro se houver item para decidir.
1. **Testes e capturas automatizadas.** Rode as suítes do módulo que a máquina suporta. No Linux/CI: serviço, web e Android na JVM (com as capturas Roborazzi); no Mac, também iOS (`swift test` e capturas swift-snapshot-testing) e os fluxos **Maestro** em emulador e simulador ([`codigo/e2e-mobile`](../../codigo/e2e-mobile/README.md)).
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes 01 --executar [--componentes app-android,app-ios]
   ```
   O comando termina com erro (saída 1) se alguma suíte desta execução falhou, com teste falhando ou com o comando dela saindo com erro. Ele roda e grava todas antes, então os resultados estão lá mesmo assim. Suíte pulada por falta de ferramenta na máquina não conta como falha: quem a cobra é o portão. Com `--jornadas`, conta, e a lista com jornada que não roda na plataforma pedida é recusada inteira, também com saída 1.
   Suítes com `capturas` na `config.json` têm as imagens e vídeos importados pelo nome `<plataforma>-<id do roteiro>-<tamanho>[-escuro]` (testes nativos ganham o sufixo `-nativo`). XML e capturas de outra máquina entram copiando para `_local/testes/` e com `importar-capturas 01 --pasta <dir> --plataforma and|ios --origem maestro`.
   **Só as jornadas do que mudou (`DEC-2020`).** `jornadas_do_pr.py` lê o diff e lista, por plataforma, as jornadas do Maestro ligadas aos RFs que o PR toca, as que ele muda e uma jornada curta para cada subflow mudado, com o tempo estimado e o comando pronto:
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/jornadas_do_pr.py [--base origin/main] [--rfs RF-...]
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes 02 --executar --componentes app-android --jornadas 02-receitas-da-familia,03-diario-alimentar
   ```
   Com `--jornadas`, o resultado das pedidas entra no lugar do antigo e o das outras fica, cada uma com o SHA da própria rodada. A suíte em que falta alguma jornada aparece como `resultado parcial` e não vale pela suíte inteira. O portão de código cobra só as jornadas dessa lista; a suíte inteira roda na `main` quando o responsável a dispara, ao fechar cada módulo (`DEC-2021`, [`rodada-completa.sh`](../../codigo/e2e-mobile/README.md)).
   **Vários aparelhos ao mesmo tempo (`DEC-2381`).** `fila_de_jornadas.py` reparte as jornadas do PR entre os aparelhos de um Mac: cada um que fica livre pega a próxima, a mais longa primeiro. O app `dev` do SHA já tem de estar instalado em todos:
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/fila_de_jornadas.py --ios <UDID> --ios <UDID> --android emulator-5554 [--telefone <serial>] [--jornadas 03/47,07/02 | --todas [--modulo 03]] [--mostrar]
   ```
   O resultado de cada jornada entra no `_local/testes` do módulo quando ela termina, e o resumo fica em `_local/fila/resumo.md`. Jornada que falha não se repete. Aparelho que se perde, ou em que a jornada nem começa, sai da fila, e os outros da plataforma ficam com o resto. Parar com Ctrl-C ou `kill` encerra os Maestros da fila e mantém os resultados anteriores. Outra fila no mesmo aparelho ou na mesma worktree não começa. Com a fila rodando, o `testes --executar` das jornadas recusa começar nesta worktree, e a fila recusa se ele estiver rodando: os dois gravam no mesmo arquivo. O resultado leva o SHA do começo da fila. `--mostrar` só diz a ordem e o tempo previsto. A sonda do teclado do iPhone roda antes de cada jornada, e não uma vez por módulo.
   **Simulador perdido (`DEC-2387`):** se o Maestro perde o simulador do iPhone no meio da rodada ("Device became unreachable"), o `auditoria_dev.py testes` reinicia esse simulador, volta a deixar o teclado de software na tela e roda, uma única vez, a jornada que caiu e as que não começaram. Pede `MFP_IOS_DEVICE` com o UDID. Jornada que falha por outro motivo não é repetida, e as duas tentativas ficam no registro.
   **Teclado do simulador:** com `MFP_IOS_DEVICE`, o `auditoria_dev.py testes` desliga uma vez, antes da rodada, a preferência que esconde o teclado de software do iPhone (`AutomaticMinimizationEnabled`). Isso não garante o teclado na tela: ele some quando o Maestro digita e volta de 1,2 a 2,0 s depois, com a preferência ligada ou desligada (medida de 2026-12-28, no `codigo/e2e-mobile/README.md`, "Teclado do simulador iOS"). O que protege a jornada é esperar o teclado voltar antes do próximo toque (`subflows/esperar-teclado.yaml`).
2. **Capturas web.** Com o web-app de pé (`pnpm local:up --profile memory --only web-app`, dados simulados; ou o perfil `full` com o seed):
   ```sh
   node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/capturar-web.cjs 01 [--so id1,id2] [--tema escuro]
   ```
   **Prova de origem:** a captura é carimbada com o commit da worktree onde o script roda, então o servidor tem de ser dela. Antes de capturar, o script acha o processo que escuta cada porta local que vai abrir (a base e os passos `ir` com endereço completo, como a landing) e recusa se a pasta de trabalho dele não está dentro desta worktree. `--conferir-servidor sim` só confere. `--servidor-externo "<motivo>"` aceita um servidor que não dá para conferir (contêiner, túnel) e grava o motivo nos dados da captura; não serve para servidor de outra worktree. Nos apps, a origem ainda depende de instalar o build desta worktree antes dos fluxos (BKL-028).
3. **Aderência ao design.** Compara cada captura com o protótipo aprovado da mesma tela, estado, tamanho e tema:
   ```sh
   node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/comparar-design.cjs 01 [--plataforma and] [--so id1,id2]
   ```
   A nota considera **só as regiões com conteúdo** (o fundo liso igual nas duas imagens é ignorado, senão telas largas pareceriam aderentes), depois de um desfoque leve que tolera poucos pixels de deslocamento: 50% estrutura (SSIM da luminância) + 30% layout (onde há conteúdo em cada imagem) + 20% cor. A captura passa com nota ≥ `aderencia_minima` (na `config.json`; 95% no módulo 01, decisão do responsável) **e** sem **divergência localizada**: bloco de pelo menos 2% da tela com componente a mais, faltando ou fundo de outro tom (a média diluiria um componente inteiro, como uma barra de abas que não deveria estar lá).
4. **Portão e relatório.**
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py gate [--base origin/main] [--capacidades 01/convites] [--rfs RF-...] --publicar /tmp/auditoria-dev
   ```
   **RFs tocados:** os citados nas linhas que o PR acrescenta ou remove em `codigo/`. Não contam arquivo gerado (cabeçalho que diz isso), README, jornada de ponta a ponta nem nada fora de `codigo/`. O que o código não cita entra com `--rfs`. `--capacidades` repete a linha `Capacidades:` do PR: só acrescenta, e capacidade declarada sem RF achado pede o `--rfs`. Código de produto sem RF e sem declaração bloqueia; para design system e base comum, `--capacidades compartilhado`. Teste com o RF no nome do arquivo e fora dos tocados gera aviso.

   **Componentes que o PR muda:** os que têm código escrito à mão no PR. README e arquivo gerado em que o PR só acrescenta linhas (ex.: o texto novo do catálogo, que regera o arquivo dos três apps) não põem um componente na conta, nem as suítes, jornadas e capturas dele. Gerado com linha mudada ou apagada, ou apagado inteiro, conta; onde o PR também escreve à mão, tudo conta. O PR só de documentos ou de contrato e o que muda um pacote de vários componentes seguem cobrados por inteiro (`DEC-2941`, a partir da `DEC-2661`).

   **Bloqueia, nos RFs tocados e nos componentes que o PR muda:** registro com erro ou ⚠ revalidar naquele componente; cenário ou caso sem teste passando na camada declarada; falta de captura do roteiro, captura de antes da última mudança no módulo da tela ou na base comum (shell, núcleo, `@mfp/ui`; mudança só em outro módulo de cliente não conta, e tela sem módulo próprio olha o app inteiro; conta só o que **o próprio PR** mudou depois da captura, e não o que veio ao trazer a `main`, `DEC-731`), ou aderência abaixo do limiar; item do pacote e entrada da `config.json` que citem o RF ou uma tela dele. Caso E2E sem jornada que passou contra dev só avisa, com o nome do caso e o que falta; a thread do PR escreve a jornada depois do merge (`DEC-663`).

   **Bloqueia sempre:** teste falhando, ou suíte cujo comando terminou com erro (saída diferente de zero, mesmo com todos os testes do resultado passando), num componente que o PR muda, em qualquer módulo; item do pacote ou `config.json` que o próprio PR muda. Suíte sem resultado ou velha: todas as dos componentes mudados nos módulos dos RFs tocados, menos a das jornadas no módulo que ainda não tem nenhuma (`DEC-662`); nos outros módulos, cada arquivo mudado precisa de um resultado atual de uma suíte que rode os testes da área dele, seja de que módulo for. A área vem do comando da suíte: no Android, as tarefas do Gradle (`:feature:foods:testDebugUnitTest`; sem módulo, roda tudo); nas capturas do iOS, `MFP_SNAPSHOT_PACKAGES`. **Jornadas do Maestro contra dev (`DEC-2020`):** só as que o `jornadas_do_pr.py` escolhe. O resultado de cada uma vale até mudar, no PR ou na `main`, a jornada, um subflow ou script por que ela passa (o `rodar.sh` e o `config.yaml` são de todas) ou um módulo das telas dela: o dos RFs que ela cobre, os que citam esses RFs no código e os das seções que ela abre (`SECOES`, no `auditoria_dev.py`; seção nova do app entra ali). Se só o código comum do app mudou, ela vale, e o portão pede a `01/01-primeiro-acesso` (`DEC-2380`); o PR que muda código comum deve essa jornada mesmo sem tocar RF. A jornada de RF sem módulo próprio vence com o código comum. Teste, variante `mock`, script e documento não contam, nem a mudança do roteiro que a plataforma não executa (comentário, bloco `when: platform` ou etiqueta da outra), nem separar um trecho por plataforma, na que continua a executar o mesmo. Na rodada de um lote (`DEC-2382`), não contam como mudança o código dos outros PRs do lote nem o que eles mudam no app `mock` (`DEC-2768`). A mudança que o PR levou ao lote e desfaz depois da rodada conta: o resultado vence (`DIV-2903`). As suítes antigas da variante `mock` do Maestro também vencem só com os arquivos por que passam, os adaptadores simulados do app e os módulos das telas delas. Jornada mudada do Playwright pede a suíte E2E daquele módulo. A do Playwright só é cobrada nesse caso: ela abre o web publicado em dev, que ainda não tem o PR.

   **Avisa (`DEC-732`, `DEC-2250`):** mais de cerca de 1.500 linhas de código de produto escrito à mão (sem testes nem gerados), a base trazida mais de uma vez e merge de branch que ainda não está na base (PR empilhado).

   **Capturas a refazer (`DEC-731`):** o `gate.json` traz `capturas_a_refazer` (`<modulo>/<plataforma>` → ids do roteiro) e a saída imprime o comando do web, `capturar-web.cjs <modulo> --so <ids>`. São só as que faltam ou que o PR envelheceu; o resto continua valendo.

   Grava `_local/gate.json` nesta pasta (um por PR) e gera o relatório (como `auditar`) de cada módulo tocado. A pasta de `--publicar` (`index.html`, `midia/`, `design/`, ou uma subpasta por módulo) é publicada e linkada no PR, na seção "Evidências".

   Para levar o relatório a outra máquina num só arquivo (capturas e protótipos embutidos, abre sem servidor e sem internet): `python3 -I 10-revisoes-de-requisitos/_ferramentas/empacotar_standalone.py 06-qualidade/auditorias-de-desenvolvimento/<modulo>/<data>-auditoria-dev.html <saida.html>`.

Captura assistida (`capturar-dispositivo.sh 01 and|ios <id> [--video 12]`) fica só para o que ainda não tem teste; o `gate` aceita, com aviso.

5. **Ligar cenário e teste, sem digitar.** Cada cenário precisa de uma linha no registro **em cada componente do RF**. O que falta e o que os testes executados já provam:
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py ligar 01 [--aplicar --evidencia "PR <repo>#<n>"]
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py specs 01 [--aplicar]
   ```
   `ligar` casa o teste pelo nome: o ID do RF e o `Cnn` do cenário (`[RF-IDF-CONVITE-009] C01 …`), executado e passando naquele componente. Com `--aplicar`, escreve a linha na tabela 1 do registro e a execução (data, SHA da suíte, onde rodou) na tabela 2. Cenário sem teste com `Cnn` fica listado: escreva o teste ou registre `N/A — motivo`. `specs` lista as specs que o registro já prova e, com `--aplicar`, marca `implementada` (só com o código na base).
6. **Rodar o E2E depois do merge (`DEC-663`).** Com a mudança em dev, a jornada escrita e a matriz apontando para ela:
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes 03 --executar --componentes web-app/e2e
   ```
   As suítes `e2e` não precisam de entrada na `config.json`: a ferramenta as cria para o módulo que tem jornada em `codigo/e2e-web/journeys/<modulo>` ou `codigo/e2e-mobile/flows/<modulo>` (`app-android/e2e` e `app-ios/e2e`). A do web pede `MFP_E2E_TEST_KEY` no ambiente; sem ela, é pulada. A jornada do web abre o app publicado, e não a worktree: o `testes` grava o SHA do último `deploy-dev` bem-sucedido (`gh` autenticado), e a tela é comparada com ele. Rodada antes de a mudança estar em dev não prova a tela nova. Caso da landing envelhece com `codigo/apps/landing-page`, e o do backoffice, com `codigo/apps/web-admin-app` (`DEC-1010`). Os fluxos antigos na variante `mock` não provam caso E2E.
7. **Fechar a capacidade (portão de qualidade).**
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py gate 03/execucao-de-treino --fechamento
   ```
   Cobra a capacidade inteira, qualquer que seja o diff. Passa só com cada RF `completo` ou `adiado (DEC-NNN)`. Com só o módulo (`gate 03 --fechamento`), confere todas; o módulo fecha quando todas passam. O resultado fica em `<modulo>/_local/fechamento-<capacidade>.json`, e o relatório do módulo mostra quantos itens faltam em cada capacidade.

## Quando um RF tem o desenvolvimento completo

Todas as verificações abaixo ok (verde). Amarelo é parcial, vermelho é falta, cinza não se aplica.

| Verificação | Fonte | Ok quando |
|---|---|---|
| Requisito | `revisao_requisitos.py` (auditoria) | Sem falha na prontidão do RF |
| Specs | `11-especificacoes/<modulo>/<cap>/<RF>/<componente>.md` | Todas `implementada` |
| Registro | `06-qualidade/validacoes/<modulo>/<cap>/<RF>.md` | `validacao.py verificar` sem erro nem aviso |
| Critérios | Tabela 1 do registro | Cada cenário tem linha **em cada componente do RF**, com teste e resultado `passou` (ou `N/A — motivo`). Cenário sem linha num componente conta como falta (`ligar` propõe a linha) |
| Status | `status_teste` do registro | `automatizado` ou acima |
| Base | Seção 0 do registro | Fechada (`revalidar`) e sem mudança depois (sem ⚠ revalidar) |
| Testes | `_local/testes/*.xml` desta auditoria | Testes que citam o ID do RF no nome rodaram em cada componente do RF e passaram |
| Capturas | `capturas.json` | Cada tela do RF (linha "Requisitos" da tela) capturada em cada plataforma de interface do RF em que a tela existe (`telas_por_plataforma`) |
| Design | `aderencia-design.json` | Cada captura do RF comparada ao protótipo, com aderência ≥ `aderencia_minima` e sem divergência localizada |
| Casos de teste | Tabela **Casos de teste** do RF ([estratégia §2.9](../estrategia-de-testes/README.md#29-casos-de-teste-e-camadas)) | Cada caso × componente tem teste **na camada declarada**: unitário e mockado por linha do registro no cenário e componente, com `Nível` dessa camada e `passou`; screenshot por captura do roteiro na plataforma que cita o cenário (`criterios`) ou linha de nível screenshot; E2E pela jornada que a linha `coberto` da matriz `cobertura-e2e.json` aponta, **rodada e passando contra dev** depois da última mudança nela e na tela, ou por linha de nível E2E com a jornada e a execução em dev (`DEC-663`). Antes da aprovação dos casos na revisão, só informa (cinza); depois, conta no veredito e o G0 bloqueia caso sem teste nos componentes afetados (`DEC-263`), menos o de E2E, que só bloqueia o portão de qualidade (`DEC-662`, `DEC-663`) |

Veredito: `completo` (tudo ok), `adiado (DEC-NNN)` (tudo ok menos as verificações que o responsável adiou), `não iniciado` (sem registro e sem teste executado) ou `parcial`. O adiado não conta como completo nem como parcial e não bloqueia o gate.

## Antes do código: o pacote de implementação (`DEC-053` a `DEC-056`)

O G0 compara o app com o protótipo. Se o protótipo tem defeito, as três plataformas o descobrem uma de cada vez, cada uma com uma rodada de reaprovação. Por isso o código de um módulo só começa com o pacote fechado (`AGENTS.md`, seção 7, regras 20 a 22):

```sh
node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditar-prototipo.cjs <modulo>
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py consistencia <modulo>      # mudança parcial × escopo do RF e da capacidade
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py pronto <modulo>              # sai com 1 se falta algo
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py pronto <modulo> --carimbar   # grava pacote.json
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py pacote <modulo>              # durante o código: algum input mudou sem classe?
```

| Seção do `pronto` | O que cobra | Onde se resolve |
|---|---|---|
| Requisitos | RFs prontos; nenhuma tela ou fluxo anterior a uma mudança do RF; nenhuma aprovação invalidada | `/revisar-requisito`, `/sincronizar-prototipo` |
| Protótipos | `auditoria-prototipo.json` sem bloqueio, feita sobre os protótipos atuais e nos quatro tamanhos | protótipo; achado aceito vai em `auditoria_prototipo.aceitos` com `DEC` |
| Textos | nenhum texto visível fora do catálogo; `catalogo_destinos` declarado | catálogo de textos ou dados de exemplo |
| Matriz | cada cenário de RF com tela citado em `criterios` de um item do roteiro (ou em `cenarios_sem_estado`); cada estado do protótipo com item (ou em `estados_sem_captura`) | `roteiro-de-captura.json`, `config.json` |
| Dados | `_artefatos/dados-de-exemplo/<modulo>.json` com uma resposta por consulta, válida contra `codigo/contratos` | arquivo de dados; se o contrato não tem o campo que a tela mostra, é divergência |
| Specs | geradas e verificadas | `especificacao.py gerar` |
| Configuração | suítes, roteiro, `contrato` e a tabela `nativos` | `config.json` |
| Divergências | nenhuma linha `aberta` ou `decidida` do módulo | `08-governanca/backlog/divergencias/` |

## Regras

1. A auditoria **não altera** registros, specs, requisitos nem designs. Ela aponta a fonte a corrigir (ex.: registro a revalidar → `/validar-requisito`).
2. Imagens, vídeos e XML **nunca** entram no git (ADR-0036 §7); imagens e vídeos ficam na pasta de imagens (`DEC-602`). O manifesto e o roteiro sim: eles dizem o que foi capturado, de qual commit e com quais dados.
3. **Dados sempre sintéticos**: adaptadores simulados ou o seed do ambiente local. Nunca capture conta real, e-mail real ou dados de `dev`/`prod` com pessoas reais.
4. Um teste só conta para o RF se cita o ID no nome (`[RF-IDF-CONVITE-001] C01 ...`), a mesma regra de [`validacoes`](../validacoes/README.md).
5. Uma auditoria por dia por módulo: rodar de novo no mesmo dia substitui o relatório do dia.
6. Item novo no roteiro: use o nome da tela de `05-design/telas` e o estado do protótipo (`estado_movel` quando o app usa outro estado, ex.: compartilhamento nativo), e ligue aos RFs e critérios que ele prova.
   Tela de outro módulo que mostra um RF deste: o item e a captura ficam no módulo da tela, com o ID do RF em `rfs` (ex.: Preferências, do 01, cita `RF-SAU-TREINO-019`). A auditoria e o portão do módulo do RF leem a captura de lá, com o limiar e as exceções de lá (`DEC-2340`).
   Quando uma plataforma precisa de outro estado do protótipo, use `design_por_plataforma` (`{"ios": {"estado": "…-ios"}}`; chaves `web`, `and` ou `android`, `ios`) e só para o que o sistema impõe (folha de compartilhar nativa, teclado, voltar) ou o que o produto decidiu diferente por plataforma; o resto segue o protótipo único. Precedência: `design_por_tamanho` > `design_por_plataforma` > `estado_movel`/`estado`. A entrada pode ter `origem` (ex.: `"maestro"`) para valer só para esse tipo de captura. A captura que abre o teclado (passo `teclado`) deixa o campo com foco, e o protótipo recebe o mesmo foco na comparação.
   `rolar_ate` (um texto da tela) no item: o que o estado mostra fica abaixo da primeira dobra. A captura e o protótipo param com esse texto no meio da altura da tela. O web faz isso sozinho; no Android e no iPhone, o teste de captura rola até o mesmo texto. O `comparar-design.cjs` avisa quando dois estados têm a mesma imagem do protótipo: a nota deles não prova o que muda.
   `so_evidencia` (lista de plataformas) no item: ali a captura só prova o fluxo, sem nota de aderência e sem bloquear o gate (ex.: a folha de compartilhar do sistema nos apps, decisão de 2026-12-11).
   A aderência compara só **capturas de estado** (Roborazzi, swift-snapshot-testing, `capturar-web.cjs`): o que um fluxo de ponta a ponta capturou (origem `maestro` ou `playwright-e2e`) prova a execução e fica fora da comparação (ADR-0066, `DEC-225`). Enquanto um estado ainda não tem captura de estado numa plataforma, a captura do fluxo mock antigo do Maestro continua comparada e o `gate` avisa; ela sai quando a captura de estado entra.
   Capturas do aparelho (Maestro): o comparador lê o aparelho pela resolução da captura (tabela `APARELHOS` do `comparar-design.cjs`: largura lógica e barras do sistema em pt/dp) e compara só a área do app: a captura perde as barras do sistema e o protótipo abre na área do app (largura lógica × altura sem as barras). A moldura do protótipo é a área do app, e as margens das telas de entrada (36/32) contam da área segura, abaixo da barra de status e acima do indicador de início ou dos gestos (decisão do responsável em 2026-12-11). O modo fica em `barras` (`cortadas`) no `aderencia-design.json`. Aparelho fora da tabela: corte em frações, como antes. Crie o fluxo Maestro com o mesmo `id` em `codigo/e2e-mobile/flows/<modulo>/` e, se for estado de tela, o teste de captura nativo com o mesmo nome.
7. O limiar de aderência só baixa com decisão do responsável registrada na `config.json` (e no histórico do PR); diferença aceita no design se resolve atualizando o protótipo, não o limiar.
8. **O que não se cobra, só com decisão.** Duas chaves da `config.json` mudam o que a auditoria cobra, e as duas só valem se a `DEC` citada está no [registro de decisões](../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md) (sem ela, o gate bloqueia):
   ```json
   "telas_por_plataforma": [{"tela": "ConviteWeb", "plataformas": ["web"], "decisao": "DEC-019", "motivo": "..."}],
   "adiamentos": [{"rf": "RF-IDF-MEMBRO-005", "telas": ["InicioDependente"], "verificacoes": ["visual", "design"],
                   "decisao": "DEC-020", "gatilho": "início do módulo 07-inicio", "motivo": "..."}]
   ```
   `telas_por_plataforma`: a tela só existe nessas plataformas (`web`, `and`, `ios`); nas outras a captura não é cobrada. `adiamentos`: essas verificações do RF (e, em `visual` e `design`, só essas telas) ficam adiadas até o gatilho; o RF sai como `adiado (DEC-NNN)`. Ao chegar o gatilho, apague a entrada.

   **Decisão que vale só numa plataforma declara o componente.** Em `casos`, `criterios`, `base`, `design` e `visual`, `"componentes": ["app-ios"]` limita o adiamento a esses componentes; em `design` e `visual`, às plataformas deles (`app-ios` → iOS) e às `telas` da entrada; em `casos` e `criterios`, `"casos": ["C03"]` limita também aos casos (cenários). Em `casos`, `"camadas": ["e2e"]` adia só o teste dessa camada: a jornada espera, e o teste de tela do mesmo caso continua cobrado. O que o adiamento não cobre continua cobrado: uma base a revalidar no Android, ou uma captura do web abaixo do limiar, segue bloqueando mesmo com um adiamento só do iPhone. Mudança da base que não diz em quais componentes falta revalidar não é coberta por adiamento limitado.
   ```json
   {"rf": "RF-APP-NAV-005", "telas": ["NavegacaoPrincipal"], "verificacoes": ["base", "design"], "componentes": ["app-ios"],
    "decisao": "DEC-800", "gatilho": "...", "motivo": "..."}
   ```
   No `gate` do PR, só o adiamento limitado deixa de bloquear, e só no que cobre (a base, os cenários e as capturas dessa plataforma viram aviso com a decisão); o adiamento sem `componentes` vale para o relatório e o veredito do RF, mas não tira bloqueio de base nem de aderência no portão. `componentes` numa verificação do RF inteiro (`requisito`, `specs`, `registro`, `status_teste`, `execucao`) ou com nome desconhecido é erro de config, e o gate bloqueia.
9. **Captura só vale com origem provada** (regra 2 do processo): servidor de outra worktree, build antigo no emulador ou captura copiada de outra branch não provam o commit carimbado.
