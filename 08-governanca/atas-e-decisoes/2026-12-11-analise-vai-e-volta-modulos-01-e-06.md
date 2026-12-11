---
id: GOV-ATA-2026-12-11-VAI-E-VOLTA
status: proposto
deriva_de: [98-prompt/2026-12-11-002-analise-vai-e-volta.md, "threads do projeto: Concluir módulo 01 na web, no Android e no iOS; Auditar desenvolvimento da landing page; Implementar navegação de 00-compartilhado; Criar auditoria de desenvolvimento por RF; Organizar clone principal e worktrees; Decidir armazenamento das evidências; Colocar identidade e família no ar em dev", .claude/skills, 01-requisitos-funcionais, 05-design, 06-qualidade, 10-revisoes-de-requisitos, 11-especificacoes, "PRs 22 a 32"]
afeta: [08-governanca/backlog, .claude/skills, .claude/settings.json, AGENTS.md, 11-especificacoes/_ferramentas, 10-revisoes-de-requisitos/_ferramentas, 06-qualidade/auditorias-de-desenvolvimento]
atualizado: 2026-12-11
---

# Vai e volta na implementação dos módulos 01 e 06 — análise e propostas

Análise do que gerou retrabalho entre 2026-12-09 e 2026-12-11, quando os módulos `01-identidade-e-familia` e `06-landing-page` foram implementados nas três plataformas e passaram pelo portão G0 (aderência ≥ 95% ao protótipo aprovado). Responde a quatro perguntas do responsável: que skills acrescentar, o que ajustar nos requisitos, o que fazer nas especificações e o que mais estruturar. Nada aqui é decisão; as propostas estão no [backlog](../backlog/README.md#ep-22--fluxo-de-implementação-e-entrega) como `BKL-002` a `BKL-017`, com status `proposto`.

Como ata (formato em [`README.md`](README.md#estrutura-de-uma-ata)): **decisões do responsável:** nenhuma nesta iteração; **decisões propostas:** as seções 2.1 a 2.4, registradas no backlog como épico EP-22; **pontos de atenção:** a seção 1 (atritos A1 a A14); **próximos passos:** a seção 3. Pedido: [`98-prompt/2026-12-11-002-analise-vai-e-volta.md`](../../98-prompt/2026-12-11-002-analise-vai-e-volta.md); log da iteração 28: [`09-memoria-multi-sessao/logs/2026-12-11-28-analise-vai-e-volta.md`](../../09-memoria-multi-sessao/logs/2026-12-11-28-analise-vai-e-volta.md).

## Resumo

O vai e volta não veio do código. Veio de quatro lugares: **(a)** o protótipo aprovado não diz tudo o que o código precisa (qual protótipo vale em cada tamanho, medidas, dados de exemplo, partes nativas), então cada plataforma descobriu a mesma lacuna em separado; **(b)** requisitos mudaram depois do protótipo e a reaprovação só aconteceu quando a auditoria travou; **(c)** ferramentas e arquivos compartilhados (roteiro de captura, comparador, protótipos, catálogo) mudaram em branches paralelas e circularam por cherry-pick; **(d)** a operação (onde trabalhar, caminho do arquivo, ok para push, merge de branches empilhadas) não estava escrita, então cada thread perguntou de novo.

As oito propostas de maior retorno, em ordem:

| # | Proposta | Item | Impacto | Esforço |
|---|---|---|---|---|
| 1 | Autorização permanente para push na branch da própria thread e para servidor local, escrita no `AGENTS.md` e no `.claude/settings.json` | BKL-015 | Alto | Pequeno |
| 2 | Registro único de decisões de implementação (`DEC-NNN`), escrito no mesmo turno em que o responsável decide numa thread | BKL-017 | Alto | Pequeno |
| 3 | Skill `merge-seguro` + hook que recusa marcadores de conflito e arquivo gerado editado à mão | BKL-005 | Alto | Pequeno |
| 4 | Skill `preparar-revisao` (rodada no Mac, caminho absoluto, servidor, pacote standalone, registrar sem propagar) | BKL-004 | Alto | Pequeno |
| 5 | Protótipo que vale em cada tamanho e plataforma declarado no README da tela (front matter), e o roteiro e a spec passam a derivar dele | BKL-008 | Alto | Pequeno |
| 6 | Skill `sincronizar-prototipo`: requisito mais novo que o protótipo vira atualização única para as três plataformas, com rodada de reaprovação | BKL-003 | Alto | Médio |
| 7 | Mudança de RF que afeta tela deixa a tela "a atualizar" e entra na mesma rodada (pacote de mudança) | BKL-007 | Alto | Médio |
| 8 | Templates de spec por stack (Compose, SwiftUI, React, landing SSG, serviço Fastify), com mapeamento de props do design system, medidas e capturas esperadas | BKL-013 | Alto | Grande |

## 1. Atritos observados

Cada linha tem a evidência (thread ou commit) e a causa. A coluna "Proposta" aponta para a seção 2.

| # | Atrito | Evidência | Causa | Proposta |
|---|---|---|---|---|
| A1 | **Requisito mais novo que o protótipo aprovado.** "Personalizar navegação" (`RF-APP-NAV-010`) e o link de convite que não fica guardado já eram requisito, mas PerfilAdulto e MembroPendente ainda não mostravam. Web e Android travaram no G0 pelo mesmo motivo, em paralelo. | Thread do Android (card "Como destravar as telas...", 04:44) e do web (04:40); regra do responsável tomada na landing e repetida aqui; reaprovação r04 no PR 28 e r05 no PR 30 | A tela não sabe que o RF mudou: a aprovação da tela tem hash próprio e nada liga a mudança do RF a ela | BKL-003, BKL-007 |
| A2 | **Protótipos aprovados que divergem entre si.** FamiliaAdaptativa contra PerfilAdulto (privacidade e lista-detalhe), tom do avatar, Convite do celular contra o do web, Compartilhar com formulário simplificado atrás do diálogo | Card do web "Qual protótipo vale para Família e perfis no tablet e no web?" (03:46); Android rodada 2 (tom do avatar "vem do id"); r04 | Cada protótipo é um HTML independente. Qual deles governa em cada tamanho estava só na prosa de um README; avatar e textos são copiados em cada arquivo | BKL-008, BKL-009, BKL-011 |
| A3 | **Diferenças de plataforma no gate de 95%.** Barras do sistema, área segura, renderização de texto, folha nativa de compartilhar | iOS: medição sem corte aprovada (card 04:31); barras do Pixel chutadas em 48/20 dp e medidas depois em 54/24 (17:43); `so_evidencia` e `origem: maestro` criados no meio da rodada (19:47) | O comparador nasceu para o web; a geometria de cada aparelho não estava registrada; as partes nativas permitidas não estão no requisito nem na tela | BKL-012, BKL-016 |
| A4 | **Dados de exemplo desalinhados.** Datas de vencimento (13 × 14 de dezembro), "Sem conta (opcional)", o Maestro digitando "Teo" e o protótipo mostrando "Lia" | iOS rodada 2 (17:06) e aviso ao Android (17:05) | Protótipo, fakes, fluxos Maestro e snapshots têm cada um a sua família semente e o seu "hoje" | BKL-009 |
| A5 | **Elemento sem decisão registrada.** Avatar "G" no pé do rail no FamiliaAdaptativa (APP-P-06); texto "Convite pelo compartilhamento do celular" que não está no catálogo | Android rodada 3 (18:08); iOS rodada 1 (04:32) | O protótipo pode desenhar o que nenhum RF pede, e a aprovação da tela não pergunta "de onde vem cada elemento" | BKL-010, BKL-011 |
| A6 | **Merges empilhados e arquivos gerados.** Reaprovações ficaram fora da base até um merge posterior; o merge da `c521po` na branch do Android trouxe marcadores de conflito em 4 arquivos gerados da auditoria; o PR 28 conflitou no `estado.json` | Android (16:40, "Um erro meu"); web (15:59); histórico da `c521po`: PR 29 → 30 → 31 com "Merge c521po into revisao-ligacoes-adr" | Arquivos gerados resolvidos como texto; nenhuma checagem de "a base perdeu alguma aprovação?" depois do merge | BKL-005 |
| A7 | **Propagação de aprovações antes da confirmação.** | Observado pelo coordenador; o `README` de `10-revisoes-de-requisitos` exige confirmação, mas `registrar --propagar` aceita a flag sem prova de que o responsável disse sim | A confirmação é só uma regra de texto na skill | BKL-004 |
| A8 | **Clones e worktrees espalhados; trabalho na nuvem que deveria ser no Mac.** Código Android e iOS escrito na nuvem sem compilador e corrigido depois no Mac; rodada r04 gerada na nuvem enquanto o responsável procurava o arquivo em "5 clones"; esta própria thread abriu numa worktree do repositório solto em `~` (`/Users/jessicatitschkoski/.git`), fora do clone principal | Web (14:53, "path completo da máquina, o projeto tem 5 clones"); iOS e Android (03:46, "escritas sem compilador Swift"); memória `clone-principal-e-worktrees` | A regra "Mac primeiro, uma worktree por thread no clone principal" só existe na memória e nas instruções do projeto, não no repositório nem num script | BKL-006 |
| A9 | **Capturas e evidências em `_local/` não viajam.** O relatório publicado da nuvem mostrava "imagem fora do repositório" para Android e iOS | Web (14:44 a 14:48) | `_local/` é fora do git por decisão (ADR-0036 §7) e o armazenamento de longo prazo (ADR-0045, PR 20) ainda não foi decidido | BKL-004 (pacote standalone), EP-21 (ADR-0045) |
| A10 | **Pedidos repetidos de ok para push.** "Posso enviar o registro para o GitHub?" para a branch do PR da própria thread; servidor local bloqueado pelo modo automático | Web (15:07 e 14:55) | Não há autorização permanente escrita para o que é reversível (push na branch da thread, servidor em `localhost`) | BKL-015 |
| A11 | **Rodada de revisão sem o delta.** O "atualizado" não mostra o que mudou | Já no backlog | — | BKL-001 (existente) |
| A12 | **Arquivos compartilhados mudando em branches paralelas.** O roteiro de captura e o comparador mudaram na branch do iOS (PR 24, rascunho) e o Android precisou de cherry-picks de `02f1df6`, `93d83f89`, `0b1253bf`, `c75a81a6` para medir igual | Android (17:42 a 19:49) | Ferramenta compartilhada entregue junto com código de uma plataforma, num PR que só entra no fim | BKL-005 (regra "ferramenta primeiro") |
| A13 | **Decisões tomadas na thread e espalhadas.** "iOS segue o protótipo, não as barras do sistema", "lista-detalhe no tablet", "requisito mais novo → protótipo muda", "medir iOS sem corte", "margens 36/32 contam da borda da tela" | Threads de web, Android e iOS | Não há um registro único que as skills leiam antes de começar; o coordenador repassa a cada thread | BKL-017 |
| A14 | **A spec não diz o bastante para acertar de primeira.** Android passou de 4 para 80, 108 e 91/116 capturas ≥ 95% em quatro rodadas; iOS de 7/84 para 35/84; web de 17/78 para 66/66 em duas. A maior parte das correções foi de espaçamento, altura de linha, ancoragem e props do design system, não de plataforma | Resumos das rodadas; iOS (17:18: "a maior parte do que derrubava o iOS eram erros meus de espaçamento e altura de linha") | A spec lista os componentes do design system, mas não a variante e as props de cada elemento, nem as medidas, nem as capturas que serão comparadas | BKL-013, BKL-014 |

## 2. Propostas

### 2.1 Skills para acrescentar em `.claude/skills`

Hoje existem `auditar-requisito`, `revisar-requisito`, `validar-requisito` e (na `c521po`) `auditar-desenvolvimento`. Elas cobrem **medir** e **registrar**. Falta o que cobre **fazer** e **operar**.

| Skill | O que faz | Atritos | Item |
|---|---|---|---|
| `implementar-rf` | Recebe um RF (ou uma fila `_por-componente`) e uma plataforma. Cria a worktree no clone principal, marca a spec `em implementação`, implementa seguindo o playbook da plataforma (abaixo), roda build e testes, grava as capturas do roteiro, compara, **itera até 95% começando pelos componentes do design system**, para quando o que sobra é inerente à plataforma e lista o que depende de protótipo em vez de contornar, roda o G0 e abre ou atualiza o PR. Playbooks: `android.md` (Gradle, Roborazzi, Maestro, emulador de referência), `ios.md` (XcodeGen, `verify.sh`, snapshots, simulador de referência), `web.md` (pnpm, Playwright, `capturar-web.cjs`) | A14, A8 | BKL-002 |
| `sincronizar-prototipo` | Antes de implementar, cruza RF × tela: para cada RF aprovado **depois** da aprovação da tela que o cita, ou com cenário que a tela não mostra, atualiza o protótipo **uma vez para as três plataformas**, confere a consistência com os protótipos irmãos (mesmo avatar, mesmo texto, mesma regra de privacidade), marca para reaprovação e gera a rodada só com os itens mudados. Um único dono por protótipo durante a rodada | A1, A2, A5 | BKL-003 |
| `preparar-revisao` | Gera a rodada **no Mac**, na worktree do clone principal; sobe o servidor em `localhost`; responde com o **caminho absoluto** e a URL; oferece a versão standalone (`empacotar_standalone.py`, já na `c521po`); quando o responsável manda o `decisoes.json`, registra **sem** propagar, mostra as ações `[auto]`/`[manual]` e só propaga com o sim dele (ver BKL-004 sobre a flag) | A7, A8, A9, A11 | BKL-004 |
| `merge-seguro` | Atualiza uma branch com a base (merge, nunca rebase de branch publicada). Para arquivos **gerados** (`estado.json`, índices de specs, `aderencia-design.json`, `capturas.json`, `texts.generated.ts`, relatórios), não resolve texto: pega o lado da base e **regera** com a ferramenta dona. Depois confere: nenhum marcador de conflito; nenhuma aprovação da base sumiu do `estado.json`; os PRs já mergeados na base estão contidos na branch. Também aplica a regra "ferramenta primeiro": mudança em roteiro, comparador, protótipo ou catálogo vai num PR pequeno direto para a branch de integração, antes do código que depende dela | A6, A12 | BKL-005 |
| `iniciar-trabalho` | Ponto de entrada de toda thread que mexe no repositório: confere que está no Mac, cria `my-family-pal/.claude/worktrees/<nome>` a partir do clone principal, confere a toolchain (`python3.14`, Node e pnpm, JDK e Android SDK, Xcode, Playwright em `~/projects/.mfp-tools`), e no fim lista worktrees sem nada a enviar para limpar (com o ok do responsável) | A8 | BKL-006 |

Hooks, junto com as skills (em `.claude/settings.json` e num `pre-commit` versionado): recusar commit com `<<<<<<<`/`>>>>>>>`; recusar commit que muda arquivo gerado sem mudar a fonte (o gerador grava um cabeçalho com o hash da fonte); avisar quando a sessão abre fora do clone principal.

### 2.2 Ajustes nos requisitos e no design

| Ajuste | Como | Atritos | Item |
|---|---|---|---|
| **Impacto de RF na tela** | A tela já cita os RFs na linha "Requisitos". A ferramenta de revisão passa a guardar, na aprovação da tela, o hash de cada RF citado. Se um RF muda depois, a tela fica "a atualizar" (como as specs) e a rodada que reaprova o RF traz a tela junto, já atualizada. Assim o responsável reaprova RF e desenho uma vez, antes da implementação | A1 | BKL-007 |
| **Protótipo governante declarado** | No front matter do README da tela: `design_por_tamanho` (ex.: `expanded: FamiliaAdaptativa?state=pedro`) e `design_por_plataforma` (só para o que é nativo de propósito). O `roteiro-de-captura.json` e a spec passam a **ler** isso, em vez de cada thread decidir no roteiro | A2, A12 | BKL-008 |
| **Dados de exemplo canônicos** | Um arquivo `01-requisitos-funcionais/_artefatos/dados-de-exemplo.json` (família Marina, Guilherme, Pedro, Ana, Lia; "hoje" = 8 de dezembro; ids escolhidos para o tom de avatar do protótipo) usado pelo protótipo, pelos fakes dos apps, pelo seed do serviço, pelos fluxos Maestro e pelos snapshots. Versionado e aprovado como artefato (ART) | A4 | BKL-009 |
| **Todo elemento visível tem origem** | O protótipo marca blocos com `data-rf="RF-…"` ou `data-dec="DEC-…"`. A auditoria de requisito acusa elemento sem origem, como o avatar "G" do rail, **antes** da aprovação | A5 | BKL-010 |
| **Texto por chave** | Gherkin e protótipo citam a chave do catálogo (`add.adultNoteBody`) junto do texto; o protótipo carrega o catálogo em vez de ter o texto escrito. Texto novo no protótipo exige chave nova no catálogo na mesma rodada | A2, A5 | BKL-011 |
| **Exceções de plataforma no requisito** | Cada tela lista as partes nativas permitidas (folha de compartilhar, teclado, voltar, barras e área segura) e os cenários Gherkin que mudam por plataforma ganham tag (`@android`, `@ios`, `@web`). O roteiro marca essas capturas como `so_evidencia` a partir daí, sem decisão nova a cada rodada | A3 | BKL-012 |

### 2.3 Especificações: templates por stack

As specs de `11-especificacoes` já dizem **onde** implementar, **quais** contratos e componentes, e **quais** testes. O que faltou para acertar de primeira é o detalhe que hoje cada plataforma descobriu comparando imagens. Proposta: o `especificacao.py` passa a gerar a spec a partir de um **perfil de stack**, com seções a mais:

| Perfil | Arquivo | O que a spec ganha |
|---|---|---|
| Android | `11-especificacoes/_templates/android-compose.md` | Composable por estado de tela (`UiState` selado com um caso por `?state=`); rota no Navigation 3 e onde entra a lista-detalhe (`≥ 840 dp`); para cada elemento do protótipo, o `Mfp*` com **variante e props** (`MfpButton(variant = Outline, size = Md)`); chaves `R.string.*` geradas do catálogo; nomes dos testes Roborazzi iguais aos ids do roteiro; fluxo Maestro e o que ele digita (dados de exemplo) |
| iOS | `ios-swiftui.md` | `View` e `@Observable` por estado; `NavigationStack`/`NavigationSplitView` e o limiar de `840 pt`; modificadores e componentes `MFPDesignSystem` com props; `fullScreenCover` para o Dialog do protótipo (não `alert`); chaves geradas; snapshots e Maestro com os ids do roteiro |
| Web (`web-app`) | `web-react.md` | Remote do Module Federation e rota sob `/app`; componente `@mfp/ui` com props; breakpoints; chaves `texts.generated.ts`; capturas Playwright do roteiro |
| Landing | `landing-ssg.md` | Rota en-US e `/pt-br/`; pré-renderização; metas de SEO e CWV do RNF; capturas |
| Serviço | `servico-fastify.md` | Handler por contrato (`CMD`/`QRY`/`EVT`), validação JSON Schema, idempotência, autorização por papel, projeção e outbox; teste de contrato e de integração com o nome do RF |

Três seções comuns a todos os perfis de interface:

- **Mapa de elementos** (BKL-013): tabela gerada do protótipo, uma linha por elemento marcado (`data-rf`/`data-dec`, ver BKL-010): componente do design system, variante, props, chave do texto, dado de exemplo. É o que hoje se acerta por tentativa.
- **Medidas** (BKL-014): espaçamentos, alturas de linha, ancoragem e larguras máximas extraídos do CSS do protótipo (`proto.css`, `mfp-components.css`, tokens) por tamanho de tela, com a regra de referência (por exemplo, "36/32 pt contam da borda da tela, não somados à área segura").
- **Capturas esperadas**: para cada estado × tamanho × tema, o id do roteiro, o protótipo governante (BKL-008) e se a captura conta nota ou é só evidência (BKL-012).

### 2.4 Operação: o que mais estruturar

| Proposta | Como | Atritos | Item |
|---|---|---|---|
| **Autorização permanente do que é reversível** | Escrever no `AGENTS.md` (seção de operação) e refletir no `.claude/settings.json` (allowlist): push para `claude/*` e para a branch de um PR aberto pela thread, `git worktree add` no clone principal, `python3 -m http.server` e `pnpm local:up` em `localhost`, `gh pr create/edit` sem merge. Continua pedindo ok: merge, push na `main` ou na branch de integração sem PR, force-push, propagação de aprovações, qualquer coisa em `prod`, compra, DNS | A10 | BKL-015 |
| **Perfis de dispositivo do comparador** | Arquivo versionado `06-qualidade/auditorias-de-desenvolvimento/_ferramentas/dispositivos.json` com o aparelho de referência de cada plataforma (resolução, escala, barra de status, barra de gestos, área segura), **medidos** (`dumpsys window`, `simctl`), não derivados. O `comparar-design.cjs` só lê dali. Os valores atuais (Pixel 54/24 dp) estão na branch do PR 24 | A3 | BKL-016 |
| **Registro de decisões de implementação** | `08-governanca/atas-e-decisoes/decisoes-de-implementacao.md` com linhas `DEC-NNN` (data, decisão, onde vale, origem: link da thread). A thread que recebe a decisão escreve a linha no mesmo turno; as skills `implementar-rf`, `sincronizar-prototipo` e `auditar-desenvolvimento` leem antes de começar. Primeiras linhas: iOS segue o protótipo (TopBar, TabBar e Dialog próprios); lista-detalhe do FamiliaAdaptativa no tablet e web; requisito mais novo → protótipo muda; iOS medido sem corte; barras mascaradas no Maestro; Compartilhar é só evidência; margens de entrada contam da borda | A13 | BKL-017 |
| **Rodada de revisão com delta** | Já proposto | A11 | BKL-001 |
| **Armazenamento das evidências** | Decidir o ADR-0045 (PR 20). Até lá, `preparar-revisao` e `auditar-desenvolvimento` entregam o pacote standalone num caminho fixo do clone principal e, quando o responsável não está no Mac, como artefato | A9 | EP-21 |

Uma regra que vale para todas as threads e não precisa de item: **código de app só se escreve onde compila** (Android e iOS no Mac). A nuvem fica para documento, requisito e serviço quando o Mac não está disponível.

## 3. Ordem sugerida

1. **Já, sem código** (um PR pequeno): BKL-015 e BKL-017 (texto no `AGENTS.md`, allowlist e o registro de decisões com as linhas que já existem).
2. **Antes da próxima rodada de implementação** (módulos 00-compartilhado, 07-inicio): BKL-005, BKL-004, BKL-006, BKL-008, BKL-009 e BKL-016. São ferramentas pequenas e cortam a maior parte das perguntas operacionais.
3. **Antes de aprovar o próximo módulo de requisitos** (02 ou 03): BKL-007, BKL-003, BKL-010, BKL-011 e BKL-012, para que a aprovação já traga o protótipo coerente com o requisito.
4. **Com a primeira implementação de 02/03**: BKL-013 e BKL-014 (templates por stack), começando pelo Android, que teve mais rodadas, e BKL-002 em cima deles.

## 4. O que esta análise não cobre

- Não mede tempo nem custo de cada rodada; os números de aderência vêm das mensagens das threads.
- Não propõe baixar o limiar de 95%: as propostas atacam a causa das divergências, não a régua.
- As threads de iOS e Android ainda estavam em andamento em 2026-12-11; o resultado final do G0 delas não entra aqui.
