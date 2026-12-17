---
id: ADR-0044
status: aprovado
deriva_de: [ADR-0043, ADR-0036, 06-qualidade/estrategia-de-testes/README.md, 06-qualidade/auditorias-de-desenvolvimento/README.md, 10-revisoes-de-requisitos/01-identidade-e-familia/revisoes/2026-12-10-r03 (feedback do responsável ao ADR-0043; 01-requisitos-funcionais/01-identidade-e-familia)]
afeta: [05-design/telas, 06-qualidade, .github/PULL_REQUEST_TEMPLATE, codigo/e2e-mobile, codigo/apps/app-android, codigo/apps/app-ios, AGENTS.md]
atualizado: 2026-12-10
aprovado_em: 2026-12-10   # decisão do responsável nas perguntas em aberto do ADR-0043 (revisão r03 do módulo 01)
---

# ADR-0044 — Auditoria de desenvolvimento como portão antes do PR, evidências móveis automatizadas (testes de captura nativos e Maestro) e aderência ao design

## Contexto

- O [ADR-0043](0043-auditoria-de-desenvolvimento-por-rf.md) criou a auditoria de desenvolvimento por RF (um relatório por módulo) e deixou duas perguntas em aberto: ligar a auditoria a um portão e gerar as capturas móveis por testes em vez de navegação assistida.
- Na revisão r03 do módulo 01 (2026-12-10), o responsável aprovou o ADR-0043 e respondeu:
  1. "sim, adicionar como gate do desenvolvimento para antes de abrir um pull request, e substituir as evidências espalhadas em qualidade por esse relatório consolidado";
  2. "sim, gerar de forma automatizada; além de ter os screenshots com os testes das stacks nativas, adicione uma stack para fazer teste E2E focado em mobile; minha ferramenta de escolha é o Maestro" ([github.com/mobile-dev-inc/maestro](https://github.com/mobile-dev-inc/maestro), [docs.maestro.dev](https://docs.maestro.dev/)).
- Até aqui, as evidências estavam espalhadas: a tabela de evidências mínimas da [estratégia de testes §3.2](../../../06-qualidade/estrategia-de-testes/README.md#32-evidências-no-pr), a seção "Evidências (obrigatória)" de cada template de PR, a [ADR-0036 §7](0036-workflows-github-templates-de-pr-e-testes-locais.md#7-evidências-no-pr) e as linhas de execução dos registros de validação. As capturas de Android e iOS do módulo 01 foram feitas por navegação assistida no Mac.

## Decisão

### 1. Portão G0 — auditoria de desenvolvimento antes de abrir o PR

- Novo comando `auditoria_dev.py gate <modulo> [--base origin/main] [--rfs …] [--publicar <pasta>]`:
  - descobre os **componentes afetados** pelo diff contra a base (pastas de `codigo/`) e os **RFs tocados** (IDs citados nas linhas adicionadas, nas specs e nos registros alterados; ou `--rfs`);
  - para cada RF tocado, **bloqueia** quando: algum teste que cita o RF falhou; um componente afetado do RF não tem resultado de teste; o resultado de uma suíte é **velho** (gerado num commit anterior a uma mudança na pasta da suíte, ou com mudanças não commitadas); o registro de validação tem erro no `verificar` ou está ⚠ a revalidar; falta captura de um item do roteiro do RF numa plataforma de UI afetada, ou a captura é velha em relação ao app;
  - gera o relatório do módulo (o mesmo de `auditar`) e grava o resultado em `_local/gate.json`; sai com código 1 quando bloqueia.
- O portão não exige `completo` em todos os RFs do módulo: exige que **o que o PR toca** esteja provado. `completo` em todos os RFs do release continua sendo critério do G3 (via registros de validação).
- Posição: **G0 — antes de abrir o PR** (máquina do desenvolvedor). O G1L passa a ser "relatório da auditoria anexado e `gate` sem bloqueio no último commit".

### 2. O relatório consolidado substitui as evidências espalhadas

- A seção **Evidências** de todos os templates de PR com código passa a pedir só: o comando `gate` executado (SHA e saída) e o **relatório da auditoria publicado** (link) ou a pasta `--publicar` compactada como anexo. Capturas, vídeos, resultados de teste e relatórios de dispositivo saem do relatório, não de anexos avulsos.
- A tabela de evidências mínimas da estratégia de testes §3.2 deixa de ser uma lista de anexos e vira a lista do que o relatório tem de mostrar (as suítes e capturas configuradas na `config.json` e no `roteiro-de-captura.json` de cada módulo). Evidências que não são de um módulo (build de loja, avaliação do assistente, mudança só de infraestrutura) continuam no template correspondente.
- As linhas de execução dos registros de validação passam a apontar para o relatório da auditoria (link do relatório publicado ou do PR), não para anexos.
- Continua valendo da ADR-0036 §7: binários fora do git, só dados sintéticos, SHA testado em toda evidência.

### 3. Capturas móveis automatizadas, em duas camadas

| Camada | Android | iOS | O que prova | Onde roda |
|---|---|---|---|---|
| **Testes de captura nativos** (estado de tela) | Roborazzi sobre Robolectric (Compose na JVM), na suíte de unidade | Testes de captura com [swift-snapshot-testing](https://github.com/pointfreeco/swift-snapshot-testing) nos pacotes das features, em simulador (`xcodebuild test`) | Cada estado do roteiro, com fakes, nos tamanhos de tela (celular, foldable, tablet) e no tema escuro; determinístico | Android: CI Linux e local. iOS: local (Mac) |
| **E2E móvel com Maestro** (fluxo) | Emulador | Simulador | Os fluxos do roteiro no app de verdade (variante `dev` com adaptadores simulados), com `takeScreenshot` por item e vídeo (`startRecording`) nos itens marcados `video` | Local (Mac), como os instrumentados (ADR-0036) |

- **Convenção de nome** (as três ferramentas): `<plataforma>-<id do roteiro>-<tamanho>[-escuro].<ext>`, com plataforma `and` ou `ios` e tamanho `compact`, `medium`, `expanded` ou `large`. É o mesmo nome das capturas web do Playwright.
- **Ligação ao RF**: cada teste de captura e cada fluxo Maestro cita os RFs no nome (`[RF-IDF-FAMILIA-002] familia-admin`), como os demais testes, e o JUnit entra na auditoria.
- **Coleta**: a suíte da `config.json` ganha `capturas` (pasta, plataforma e origem). Depois de `testes --executar`, a auditoria importa as imagens e vídeos dessa pasta para `_local/midia/` e registra no manifesto com os dados do item do roteiro (tela, estado, RFs, critérios). `importar-capturas` faz o mesmo com uma pasta trazida de outra máquina.
- **Maestro** fica em `codigo/e2e-mobile/` (fluxos YAML por módulo, subfluxos compartilhados, `config.yaml`), um só fluxo para Android e iOS (`-e PLAT=and|ios`). O app alvo é a variante `dev` (`com.myfamilypal.app.dev`) com adaptadores simulados; fluxos que precisam do ambiente local recebem a URL por variável, nunca dados reais.
- A navegação assistida (`capturar-dispositivo.sh`) fica só para o que ainda não tem teste; a captura assistida aparece no relatório com origem `adb`/`simctl` e o portão aceita, mas o roteiro marca o item como pendente de automação.

### 4. Aderência ao design com limiar mínimo

Pedido do responsável (2026-12-10): o relatório mostra o protótipo do design ao lado da captura implementada e exige uma aderência mínima.

- `comparar-design.cjs` abre o protótipo aprovado (`05-design/telas/<etapa>/<modulo>/<Tela>/<Tela>.dc.html`) no estado, tamanho e tema do item do roteiro (`estado_movel` quando o app usa outro estado), captura só a tela (`.proto-screen`) e compara com cada imagem do manifesto.
- **Nota de aderência** (0 a 100%), calculada **só nas regiões com conteúdo** (janelas 8×8 com textura em alguma das imagens ou com fundo de tom diferente), depois de um desfoque leve que tolera poucos pixels de deslocamento e a renderização do texto: 50% estrutura (SSIM da luminância, com o melhor alinhamento vertical e sem as barras do sistema nos aparelhos) + 30% layout (onde cada imagem tem conteúdo e se a outra também tem ali) + 20% cor (histogramas RGB dos pixels com conteúdo). O fundo liso igual nas duas não conta, para que telas largas não pareçam aderentes (ajuste pedido pelo responsável em 2026-12-10).
- **Divergências localizadas**: blocos conectados de pelo menos 2% da tela em que só uma imagem tem conteúdo (componente **a mais** ou **faltando**) ou o fundo tem **outro tom**. Uma média sempre dilui um componente inteiro (ex.: a barra de abas aparecendo onde o protótipo não tem), então qualquer divergência localizada reprova a captura, seja qual for a nota. O mapa de diferenças marca cada uma com um retângulo.
- **Critério**: a captura passa com nota ≥ `aderencia_minima` (na `config.json` do módulo; **95%**, decisão do responsável em 2026-12-10) **e** nenhuma divergência localizada. Nova verificação por RF ("Design") e nova aba "Design × implementação" no relatório (protótipo, implementação e diferenças lado a lado, filtro "abaixo do limiar"). O `gate` bloqueia captura de RF tocado sem comparação, abaixo do limiar ou com divergência localizada.
- Baixar o limiar exige decisão do responsável; divergência aceita resolve-se atualizando o protótipo (revisão de design), não o limiar.

> **Evolução (2026-12-16, `DEC-602`):** imagens e vídeos saíram de `_local/` e ficam em `~/projects/my-family-pal-screenshots/<worktree>/<modulo>/`; `_local/midia` e `_local/design` são links para lá. Detalhes em [`06-qualidade/auditorias-de-desenvolvimento`](../../../06-qualidade/auditorias-de-desenvolvimento/README.md).

## Consequências

- Antes de abrir um PR, o desenvolvedor (ou o agente) roda as suítes do módulo, os testes de captura e os fluxos Maestro, e o `gate`. O PR traz um link em vez de vários anexos.
- O Maestro passa a ser pré-requisito da máquina de desenvolvimento móvel (CLI com Java 17+); a instalação está em `codigo/e2e-mobile/README.md`.
- Android ganha Roborazzi e Robolectric nas dependências de teste das features; iOS ganha swift-snapshot-testing como dependência de teste dos pacotes de features. As imagens não são referências versionadas: são gravadas a cada execução como evidência (comparação de regressão é pergunta em aberto).
- O G1L e as seções "Evidências" dos templates mudam; a ADR-0036 §7 continua valendo para o que não pertence a um módulo.

## Perguntas em aberto

1. Limiares por tamanho de tela (`aderencia_minima` aceita um número só por enquanto)?
2. Guardar referências das capturas nativas (fora do git, ex.: num bucket) e comparar a cada execução para detectar regressão visual?
3. Rodar os testes de captura do Android na CI (já possível) e anexar o resultado ao relatório automaticamente?
