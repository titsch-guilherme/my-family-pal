---
id: GOV-WAYS-OF-WORKING
status: aprovado
deriva_de: [AGENTS.md, 08-governanca/decisoes-vigentes.md, ADR-0066, ADR-0067, ADR-0077, ADR-0081, DEC-663, DEC-670, DEC-671, DEC-672, DEC-673, DEC-731, DEC-732, DEC-780, DEC-791, DEC-792, DEC-1655, DEC-1696, DEC-2020, DEC-2021, DEC-2250, DEC-2251, DEC-2252, DEC-2380, DEC-2381, DEC-2382, DEC-2384, DEC-2541]
afeta: [AGENTS.md, .claude/skills, todas as pastas]
atualizado: 2026-12-28
aprovado_em: 2026-12-17   # regras confirmadas pelo responsável (DEC-672)
---

# Ways of working

Como o Guilherme (o responsável), o coordenador e as threads trabalham neste projeto, do pedido até o `prod`. Pedido dele em 2026-12-17 (`DEC-670`).

Este documento dá a visão do processo. A regra completa de cada passo fica no [`AGENTS.md`](../AGENTS.md) (seção 7), no ADR ou na decisão citada, e em caso de diferença valem eles. Só as seções 2 e 6 têm aqui a sua casa.

## 1. Quem faz o quê

| Papel | Faz | Não faz |
|---|---|---|
| **Responsável** (Guilherme) | Define prioridade, aprova requisito, protótipo e ADR, libera exceção de portão e deploy em `prod` | — |
| **Coordenador** (Claude, no chat do projeto) | Recebe os pedidos, abre as threads na nuvem ou no Mac (`DEC-792`), reparte as faixas de numeração e a vez nos recursos do Mac (`DEC-672`), mantém as filas de entrada na `main`, uma por área (`DEC-2250`), avisa uma thread do que outra mudou | Não aprova nada no lugar do responsável |
| **Thread de módulo** | Cuida de um módulo: requisitos, protótipos, código, **a jornada E2E do que implementa** (`DEC-673`) e a dívida que o portão cobra nos PRs dela | Não mexe em arquivo de outra thread sem combinar pelo coordenador (`DEC-672`) |
| **Thread de E2E** | Cuida do passivo: escreve e roda as jornadas que faltam do que foi implementado antes da `DEC-673`, fora da rodada de feedbacks, e mergeia os próprios PRs depois de aprovados | Não escreve a jornada de implementação nova (`DEC-673`); não usa mock |
| **Thread de revisão** | Revisa um PR que não escreveu, na nuvem, uma thread por PR (`DEC-792`), grava o log e mergeia o que aprovou | Não revisa o próprio trabalho nem libera exceção |

O ok vem só do responsável, numa mensagem dele. Recado de outro agente, inclusive do coordenador, não é ok (`AGENTS.md`, regra 15).

## 2. Threads, worktrees e numeração

- **Nuvem ou Mac, pelo tipo de trabalho (`DEC-792`, regra 14).** O coordenador escolhe ao abrir a thread:

  | Trabalho | Onde roda |
  |---|---|
  | Requisitos, protótipos, rodadas de revisão | Nuvem do Claude |
  | Backend, serviços, contratos, infraestrutura | Nuvem do Claude |
  | Apps React: `web-app`, backoffice, landing | Nuvem do Claude |
  | Code review, uma thread por PR, inclusive de Android e iOS | Nuvem do Claude |
  | Android e iOS: código, build, emulador, simulador, Maestro, capturas nativas | Mac, principalmente o MacBook Air |

  Na nuvem, a thread usa o clone da própria sessão e dá push antes de encerrar cada etapa, porque o contêiner é descartado. No Mac, ela usa o clone principal da máquina (seção 6). O trabalho passa de um lugar para o outro pela branch no remoto; não se cria outro clone no Mac.
- **No Mac, uma worktree por thread**, em `.claude/worktrees/<nome>`, com a skill `/iniciar-trabalho`.
- **As threads trabalham por módulo** (ADR-0081). O web abre caminho em cada capacidade; Android e iOS vêm depois (`DEC-055`, regra 22).
- **Faixa de números por thread (`DEC-672`).** Antes de criar `DEC`, ADR, PQ, DIV ou rodada, a thread pede uma faixa ao coordenador e anota a faixa na primeira linha que usar, como em "(Faixa DEC-660 a DEC-669 dos portões por capacidade.)". Confira também os PRs abertos: número repetido só aparece no merge.
- **Decisão do responsável vira `DEC` no mesmo turno** (regra 16). Antes de perguntar de novo, leia as [decisões vigentes](decisoes-vigentes.md).

## 3. Do pedido ao `prod`

| Passo | Unidade | O que precisa passar | Quem libera |
|---|---|---|---|
| 1. Requisito e protótipo | Módulo | `/auditar-requisito` e rodada de `/revisar-requisito` | Responsável |
| 2. Começar o código | Módulo | `auditoria_dev.py pre-voo` e `pronto`, com o pacote carimbado (regras 19 e 20) | O comando |
| 3. Portão de código (G0) | PR, nos RFs que ele toca | `auditoria_dev.py gate --base origin/main`, uma vez por PR. A jornada E2E do que é novo pode vir depois do merge (`DEC-673`): aqui o caso sem jornada só gera aviso (`DEC-663`). Do Maestro, ele cobra só as jornadas do que o PR muda (`DEC-2020`) | O comando |
| 4. Revisão e merge | PR | `/revisar-pr` numa thread nova, na nuvem, com o log dentro do PR (`DEC-600`, `DEC-792`). Entra na vez da fila da área dele, com a `main` trazida uma vez (`DEC-2250`) | Thread de revisão, sem pedir ok ao responsável (`DEC-601`, `DEC-791`); a ordem é do coordenador |
| 5. Dev e E2E | Merge na `main` | `deploy-dev` automático, quando muda o que vai para a AWS; depois, a jornada E2E do que entrou, escrita por quem implementou e rodada contra dev (Maestro no Mac; Playwright onde a thread roda, desde que o ambiente tenha a `MFP_E2E_TEST_KEY`). **Só então a feature conta como implementada** (`DEC-673`) | A CI, no deploy; a thread que implementou, na jornada |
| 6. Portão de qualidade | Capacidade, em todas as plataformas | `auditoria_dev.py gate <modulo>/<capacidade> --fechamento`. Exige a jornada de cada caso E2E rodada e passando contra dev (`DEC-663`) | O comando |
| 7. Prod | SHA aprovado em dev | `deploy-prod`, manual | **Só o responsável**, com um "sim" para aquele deploy |

Os dois portões estão nos [ADR-0077](../03-arquitetura/01-sistema/02-decisoes-adr/0077-portao-de-desenvolvimento-e-portao-de-qualidade.md) e [ADR-0081](../03-arquitetura/01-sistema/02-decisoes-adr/0081-portoes-por-capacidade.md). O módulo fecha quando todas as capacidades passam no portão de qualidade. PR só de documentos não passa pelo portão de código.

### Do código ao merge (`DEC-731`, `DEC-732`, `DEC-2250`, `DEC-2252`, `DEC-2380` e `DEC-2382`)

1. **PR pequeno (`DEC-732`).** Um PR por RF, ou por capacidade e plataforma, com cerca de 1.500 linhas de código de produto escrito à mão no máximo. Testes, arquivos gerados, capturas, registros e documentos não contam. Se passar disso, divida o PR ou explique na descrição por que não dá. O portão avisa.
2. **Nada empilhado (`DEC-2250`).** Cada PR parte da `main` e leva só o seu trabalho. O Android não parte da branch do web, nem o web da do serviço. O PR que depende de outro começa depois que esse outro entrou. Até lá, a thread adianta o que não depende dele.
3. **Capturas só no fim (`DEC-731`).** Durante o código, a thread compara só as telas que está mudando. Com o código pronto e os testes passando, ela faz uma rodada de capturas, só das telas que o PR tocou, e roda o portão. O portão lista as capturas que faltam ou que o próprio PR envelheceu, com o comando do web (`capturar-web.cjs --so`). Trazer a `main` não envelhece captura no portão de código.
4. **Uma fila de entrada por área (`DEC-2250`).** São três: web e serviço, Android e iPhone. PRs de áreas diferentes podem entrar em paralelo. Eles esperam um pelo outro só quando mexem nos mesmos arquivos, no catálogo de textos ou em registros de requisitos e `estado.json` em comum. PR que toca mais de uma área espera a vez em cada uma; o só de documentos ou de ferramenta entra na fila que o coordenador indicar. Com o PR aprovado ou na passada final, o coordenador põe ele na fila e avisa a vez. Só então a thread traz a `main`, **uma vez**, roda os testes das áreas tocadas e o portão de novo, sem recapturar, e a revisão mergeia com a CI do head verde. Se a CI já estava toda verde e o único conflito novo foi em arquivo gerado (inclusive histórico de aprovações, carimbo do catálogo de textos e specs), a revisão pode mergear sem CI nova, nas condições da `DEC-1655` e da `DEC-1696` (skill `/revisar-pr`, seção 7). Trazer a `main` antes disso, só com conflito que impeça a revisão ou com algo dela de que o PR precise, dito no PR.
5. **Correção pedida pela revisão** recaptura só as telas que a correção tocou.
6. **Jornada em aparelho vence só pela área que ela cobre (`DEC-2380`).** O portão de código confere, contando o que mudou depois da rodada no PR **e na `main`**:
   - mudou o fluxo, um subflow ou script por que ela passa ou um módulo das telas dela (os dos RFs que ela cobre e os das seções que ela abre): ela roda de novo;
   - mudou só outra área, ou só o que o roteiro executa na outra plataforma: ela vale;
   - mudou o código comum do app (sessão, navegação, rede): ela vale, e o portão pede só a `01/01-primeiro-acesso` naquela plataforma, mesmo que o PR não toque RF. A jornada da navegação, que não tem módulo próprio, roda de novo;
   - as suítes antigas da variante `mock` (`app-android/maestro` e `app-ios/maestro`) vencem só com o que elas usam: os roteiros, subflows e scripts delas, os adaptadores simulados e os módulos das telas delas.

   Isto vale para as jornadas que o PR deve, e quem diz quais são é o `jornadas_do_pr.py` (`DEC-2020`). Subflow ou script mudado pede uma jornada que passe por ele, e não todas: as outras só são conferidas no PR que as dever ou na rodada completa.

   Anote no PR o SHA da rodada e o head. O portão precisa achar o SHA da rodada no git (`git fetch origin <branch>`); sem ele, a jornada conta como vencida.
7. **Rodada por lote (`DEC-2382`).** Até quatro PRs aprovados da mesma área que estejam na fila ao mesmo tempo podem dividir uma rodada; ninguém espera para encher o lote. O coordenador escolhe os PRs, e uma thread do Mac monta a branch só de teste, que nunca vira PR. Publicá-la não pede ok, em nenhuma área (`DEC-2541`):
   ```sh
   git checkout -b lote/<area>-<data> origin/main
   git merge --no-ff -m "Lote de jornadas: PR <N>" origin/<branch-do-PR>   # um por PR
   git push -u origin lote/<area>-<data>                                   # o portão de cada PR precisa achar o SHA
   ```
   As jornadas rodam uma vez, na união das listas do `jornadas_do_pr.py`. Cada PR entra separado, em sequência, com essa evidência: pelo assunto `Lote de jornadas:` o portão sabe que o código dos outros PRs do lote pode ainda não ter entrado. Se uma jornada falha, o PR culpado sai, e os outros repetem só as jornadas que têm área em comum com ele; essa repetição quem cobra é o coordenador, porque o portão não sabe qual PR foi retirado. Um arquivo do PR que volte a ser igual ao da `main` depois da rodada não é acusado pelo portão: a revisão olha esse caso.
8. **Jornadas do Maestro (`DEC-2020`, `DEC-2021`).** No PR, só as que o `jornadas_do_pr.py` lista pelo diff; a validade do item 6 é de cada uma delas. As falhas de uma rodada são corrigidas juntas, antes de repetir (`DEC-2384`). A suíte inteira roda na `main` só quando o responsável a dispara, ao fechar cada módulo (`codigo/e2e-mobile/scripts/rodada-completa.sh`); nenhuma thread a agenda nem a começa sozinha. Depois dela, o coordenador lê o resumo e dá cada falha a uma thread: a do PR que mexeu no fluxo desde a última rodada que passou ou, sem um PR claro, a de E2E. A dona conserta ou reverte antes de seguir com trabalho novo.

**Exceção de portão** é só do responsável, vale para um PR e vira `DEC` (`DEC-523`, `DEC-612`). A thread primeiro resolve a dívida dos RFs que toca (`DEC-662`). Se não conseguir, o PR espera e ela manda a lista do que falta.

## 4. Requisito e protótipo

- **Só se implementa o que está em `05-design/**/3-aprovado/`.** Caso sem desenho precisa de protótipo, aprovado antes do código da tela.
- **Requisito aprovado mais novo que o protótipo:** o protótipo muda, uma vez para as três plataformas, e volta para o responsável reaprovar. O requisito não se ajusta ao desenho antigo (`DEC-003`, `/sincronizar-prototipo`). Não se pede exceção de aderência para isso.
- **Correção mecânica,** em que um artefato aprovado já decide o lado, segue a regra 21 e não pede rodada.

## 5. Testes e ambientes

- **Quem implementa escreve o próprio E2E (`DEC-673`).** Vale para tudo o que é novo e para todas as implementações da rodada de feedbacks, inclusive as que já estão em PR.
  1. O PR da feature pode entrar sem a jornada nova. A revisão registra a pendência, com a thread que implementou como dona.
  2. Depois do merge, a mesma thread escreve a jornada dos casos E2E que criou ou mudou e a roda contra dev.
  3. Só com a jornada passando a feature conta como implementada. Até lá, o relato ao responsável diz "na `main`, falta o E2E".
- **E2E é caixa preta e sem mock:** Maestro e Playwright contra dev, com contas criadas para o teste (ADR-0066, regra 24). Caso que o E2E não alcança passa para outra camada, com a aprovação do responsável (`DEC-476`, `DEC-482`).
- **Nenhum mock em dev nem em `prod`** (ADR-0067, regra 23). Dado simulado só em teste nativo, teste de componente e captura de estado.

## 6. Cada Mac é dividido

As threads de mobile rodam principalmente no MacBook Air (`DEC-792`). São duas máquinas, cada uma com 16 GB de memória, e as threads de cada uma dividem essa máquina (`DEC-792`). Em 2026-12-17 o MacBook Air travou com um segundo emulador aberto, e o trabalho de todas as threads dele parou. As regras abaixo são da `DEC-672` e valem **por máquina**, salvo a 4 e a 7.

| Máquina | Clone principal | Android | Simuladores iOS (iOS 27.2) |
|---|---|---|---|
| MacBook Pro M1 Pro | `/Users/gcastro/projects/my-family-pal` | `emulator-5554`, AVD `Medium_Phone_API_35` | iPhone 18 Pro Max `CE84BAB9-8440-4F4E-B327-DC21514112D5` e `mfp-capturas` `0A9BC475-0F06-4898-99C2-B3B4A5DCD175` |
| MacBook Air M5 | `/Users/jessicatitschkoski/projects/my-family-pal` | `emulator-5554` e o telefone Xiaomi 12T Pro (Android 14; o serial sai em `adb devices`) | iPhone 18 Pro Max `06B3C5C0-A415-4D71-A870-5671E622A809` e iPhone MFP 2 `D0A6640C-23B7-4751-B3B5-7406009759EB` |

1. **Um build do Android (Gradle) ou do iOS (Xcode) por vez em cada máquina.** Os testes que compilam o app contam como build. Peça a vez ao coordenador e devolva quando terminar. O resto, como web, serviços e documentos, pode rodar junto. **No MacBook Air, nenhum build pesado roda junto com jornada:** ele vai para a MMB ou para o intervalo entre rodadas (`DEC-2381`).
2. **Até sete aparelhos ao mesmo tempo (`DEC-2381`).** São os da tabela acima: 2 simuladores e 1 emulador em cada Mac, mais o telefone do Air. Cada aparelho roda uma jornada por vez, e o coordenador dá a vez de cada um, com prioridade para o E2E (dito pelo responsável à thread de E2E em 2026-12-13).
   - Compile o app uma vez por SHA e instale esse mesmo build em todos os aparelhos.
   - As jornadas saem de uma fila, a mais longa primeiro: `fila_de_jornadas.py`, com os aparelhos da vez (`06-qualidade/auditorias-de-desenvolvimento/README.md`). Entre os dois Macs, o coordenador diz que jornadas ficam em cada um.
   - Diga sempre qual é o aparelho: `MFP_ANDROID_DEVICE` ou `MFP_IOS_DEVICE`. Dois Maestros no mesmo aparelho derrubam o driver.
   - Se uma jornada falhar por carga sem build rodando, o Air desliga um simulador.
   - O telefone roda com `sh scripts/telefone-android.sh <serial>` na frente do comando (`codigo/e2e-mobile/README.md`, "Telefone Android"). Cada instalação pede um toque em "Instalar" na tela dele.
3. **Nunca abra um segundo emulador Android no mesmo Mac.** Nem por pouco tempo. O Gradle Managed Devices também abre um emulador: ele só roda na vez dada pelo coordenador e com o `emulator-5554` desligado.
4. **Limpe ao terminar qualquer atividade Android (`DEC-671`).** Em `codigo/apps/app-android`, veja primeiro se há daemon em uso:
   ```sh
   ./gradlew --status
   ```
   Se nenhum estiver `BUSY`, encerre:
   ```sh
   ./gradlew --stop
   ```
   O `--stop` derruba os daemons da mesma versão do Gradle em todas as worktrees. Com um `BUSY` de outra thread, não encerre: avise o coordenador, e quem terminar por último limpa.
5. **O Mac da rodada fica com a tampa aberta durante as rodadas de teste.** Fechado, ele suspende, e a rodada que atravessa a suspensão não conta.
6. **Não mexa em arquivo nem encerre processo de outra thread.** Combine pelo coordenador.
7. **Limpeza de worktrees (`DEC-780`).** Worktree parada ocupa disco: em 2026-12-18 havia 85, e a limpeza liberou 49 GiB.
   - **A própria thread** remove a sua worktree quando o trabalho dela acaba (PR mergeado ou fechado, nada sem commit, nada fora do remoto), sem pedir ok (regra 15).
   - **A limpeza geral**, das worktrees de outras threads, só roda com o ok do responsável e é feita por uma thread pedida pelo coordenador. Remove só a worktree que cumpre as **quatro condições**:
     1. não tem mudança sem commit (`git -C <worktree> status --porcelain` vazio);
     2. não tem commit fora do remoto e da `main` (`git -C <worktree> rev-list HEAD --not --remotes=origin origin/main` vazio);
     3. não está em uso por thread ativa: nenhuma sessão viva na pasta (lista de sessões do app), nenhum processo com o `cwd` nela (`lsof -a -d cwd`), e não é a worktree de uma thread que o coordenador lista como ativa;
     4. não aparece como "não apagar" numa passagem de thread em `99-temp/`.

     Na dúvida, mantenha. Antes do `git worktree remove --force`, copie os `_local/` e `relatorios-standalone/` ignorados (`git ls-files -o -i --exclude-standard --directory`) para `/Users/jessicatitschkoski/projects/my-family-pal-arquivo/worktrees-<data>/<worktree>/`, com a lista das removidas num `LEIA-ME-conteudo.txt`. No fim, rode `git worktree prune`. Branches não são apagadas.
   - **Processos órfãos** (pai `1`: `webpack`, `pnpm`, daemons do Gradle, `xcodebuild`, emulador extra além do `emulator-5554`) só são encerrados quando a pasta deles não é de thread ativa. O `adb` e o `codegraph serve` são compartilhados e ficam.
   - A thread manda ao coordenador o que removeu, o que manteve e por quê, e o espaço liberado.

## 7. Como falar com o responsável

- **Comece pelo resultado ou pela pergunta.** Diga o que passou, o que falta e, por capacidade, `X de Y` RFs completos.
- **Perguntas num lote só,** cada uma com uma recomendação (regra 19).
- **Rodada de revisão e relatório** são publicados como artefato, que também abre no celular (`DEC-672`, `DEC-792`). A thread que roda no Mac pode, em vez disso, gerar o arquivo lá e informar o caminho completo, com versão standalone quando ele vai abrir sem o servidor (`/preparar-revisao`).
- **Ele está ausente:** siga com o que pode ser desfeito, escolha a opção que parecer correta e registre para ele rever (`DEC-061`). O que está na seção 8 espera.

## 8. O que sempre espera o ok do responsável

- Aprovar requisito, protótipo, ADR ou rodada, e propagar uma rodada (`--propagar`).
- Exceção de portão.
- Deploy e qualquer mudança em `prod`; domínio e DNS.
- Merge que não seja o da thread de revisão ou o da thread de E2E, depois de aprovado.
- Push direto na `main` ou numa branch de integração, force-push (salvo a exceção da regra 15) e apagar worktree, clone ou branch de outra thread (a limpeza geral segue a regra 7 da seção 6).

A lista do que **não** pede ok está na regra 15 do `AGENTS.md`.

## 9. Como este documento muda

Regra nova entra primeiro na casa dela (`DEC`, ADR ou `AGENTS.md`) e depois aqui, no mesmo PR. Se este documento e a casa da regra divergirem, corrija este.
