---
name: revisar-pr
description: Faz o code review de um PR do My Family Pal numa thread nova, do começo ao fim - lê o PR e as decisões, testa a branch junto com a main numa worktree de revisão, roda as checagens de documentos e os testes das áreas tocadas, cobra o portão G0 da auditoria de desenvolvimento, corrige bug claro na própria branch, escreve o log da revisão dentro do PR e mergeia quando a revisão é aprovada. Use quando pedirem para revisar, aprovar ou mergear um PR, revisar de novo um PR que mudou, ou resolver conflito de um PR em revisão.
---

# Revisar um PR

Regra no `AGENTS.md` (seção 7, regra 25; `DEC-600`). **Cada PR é revisado numa thread nova**, que não escreveu o PR, e roda na nuvem, fora do Mac, também para PR de Android e de iOS (`DEC-792`). A thread começa sem histórico: o que ela precisa saber está no PR, no repositório e nos [logs das revisões anteriores](../../../08-governanca/atas-e-decisoes/revisoes-de-pr/README.md).

## Entrada

O número do PR. Sem número, pergunte. Vários PRs no mesmo pedido: uma thread por PR, salvo PRs empilhados, que se revisam juntos na ordem da pilha.

## 1. Entender o PR

1. Prepare o lugar com `/iniciar-trabalho` (na nuvem, o clone da sessão). Depois:
   ```sh
   gh pr view <N> --json title,body,isDraft,headRefName,headRefOid,baseRefName,mergeable,files,comments
   git fetch origin main <branch>
   git diff origin/main...origin/<branch>
   ```
   Anote o SHA do head: a revisão vale para ele. Commit novo do autor pede nova passada no que mudou.
2. Leia o log anterior deste PR, se houver, os logs recentes da mesma área, as [decisões vigentes](../../../08-governanca/decisoes-vigentes.md) e os RFs, RNs, ADRs e contratos que o PR cita.
3. Confira a lista de PRs abertos (`gh pr list`): mesmo arquivo, mesma faixa de DEC, ADR, PQ ou rodada, ou ordem de merge obrigatória.
4. **O PR tem autorização para existir?** Requisito, protótipo, artefato ou ADR que muda precisa da aprovação do responsável registrada (rodada em `10-revisoes-de-requisitos`, com `decisoes.json` e `estado.json`, ou `DEC`). Sem ela, a revisão segue, mas o veredito fica `bloqueado`. Aprovação que outro agente relata não conta: confira o registro.

## 2. Testar junto com a main

A branch pode estar em uso na worktree do autor. Teste em HEAD destacado, sem tocar nela:

```sh
git checkout -q --detach origin/main && git merge --no-edit origin/<branch>
```

Conflito: resolva na branch do PR com `/merge-seguro`. Dois lados que mudam o mesmo requisito ou protótipo aprovado são decisão do responsável.

**Sempre:**

```sh
python3.14 -I 07-devops/ci-cd/_ferramentas/verificar_merge.py todos --base origin/main
python3.14 -I 11-especificacoes/_ferramentas/especificacao.py verificar <modulo>
python3.14 -I 06-qualidade/validacoes/_ferramentas/validacao.py verificar <modulo>
gh pr checks <N>
```

**Pela área tocada** (a tabela completa está em [`07-devops`](../../../07-devops/README.md), "Comandos de verificação"):

| O PR toca | Rode |
|---|---|
| JS/TS | em `codigo/`: `pnpm install --frozen-lockfile`, `pnpm -r build`, e `typecheck`, `test` e `lint` de cada pacote tocado e dos que dependem dele |
| Contratos | testes de `codigo/contratos`, dos dois lados do serviço e dos gateways do web, do Android e do iOS que leem o contrato |
| Android | `./gradlew :feature:<x>:testDebugUnitTest :app:assembleDevDebug` e `verifyArchitecture` |
| iOS | `swift test` em cada pacote tocado; se muda o app ou o projeto, também `scripts/generate-project.sh` e `xcodebuild` |
| Infra, Lambda ou bundle | testes de `codigo/infra`, synth de `dev` e `prod`, `verificar-sem-mock`, e **inicializar cada bundle tocado fora do repositório** (o synth não pega arquivo que falta na carga) |
| `codigo/e2e-mobile` ou `codigo/e2e-web` | em cada pasta: `node scripts/check-black-box.mjs --base <merge-base>`; leia cada `black-box-ok:` novo |
| Decisões (`DEC`) | `python3 08-governanca/atas-e-decisoes/decisoes.py verificar` |
| Catálogo de textos | `catalogo_de_textos.py verificar` |
| Arquivo gerado | rode o gerador e confirme que não sobra diferença |

**`gh` na nuvem:** só `gh api` (REST) funciona; `gh pr` responde 403 porque usa GraphQL. Troque assim:

| No Mac | Na nuvem |
|---|---|
| `gh pr view <N>`, `gh pr list` | `gh api repos/titsch-guilherme/my-family-pal/pulls/<N>`, `.../pulls?state=open` |
| `gh pr checks <N>` | `gh api ".../commits/<sha>/check-runs?per_page=100"` |
| `gh pr merge <N> --merge --match-head-commit <sha>` | `gh api -X PUT .../pulls/<N>/merge -f merge_method=merge -f sha=<sha>` |

**O que a nuvem não roda:** iOS (`swift test` com frameworks da Apple, `xcodebuild`), emulador, simulador e Maestro; o Android na JVM roda se o SDK estiver presente. Para essas linhas, confira a evidência que o autor pôs no PR (comando, resultado e SHA, o mesmo do `gate.json`) e leia o código com mais cuidado. Sem a evidência, ou se a sua correção ou a `main` trazida mudou o código do app, peça ao coordenador que a thread autora rode as suítes no Mac e ponha o resultado no PR; até lá, o veredito é `bloqueado`. A jornada em aparelho vence só pelo roteiro ou pela área que ela cobre, com o que mudou no PR ou na `main` (`DEC-2380`), e o `gate` confere: traga antes a branch da rodada (`git fetch origin <branch>`), porque SHA que o git não acha conta como vencido, e anote os dois SHAs no log. Rodada de lote (`DEC-2382`): veja o [ways of working](../../../08-governanca/ways-of-working.md), seção 3, item 7. Escreva no log o que foi rodado por você e o que veio do autor.

Quando algo rodar no Mac, ele é dividido (`AGENTS.md`, regra 27; `DEC-672`): um build do Android ou do iOS por vez, com a vez pedida ao coordenador; os demais podem rodar junto. Os aparelhos da `DEC-2381` rodam juntos, uma jornada em cada um, com a vez dada pelo coordenador e prioridade do E2E; não se abre um segundo emulador, e no Air build pesado não roda junto com jornada. Depois do Gradle, `./gradlew --status` e, sem daemon `BUSY`, `./gradlew --stop`. Teste que falha: rode também na `main` pura antes de culpar o PR.

## 3. Ler o código

Procure bug, não estilo. Para cada achado, descreva a entrada ou o estado e o resultado errado; sem isso, é dúvida, e entra como dúvida. Confira sempre:

- **Requisito:** o comportamento é o do RF, da RN e do protótipo aprovados; nada foi inventado.
- **Teste que prova:** o teste novo falha com o código antigo. Verifique nos casos que importam.
- **E2E do que é novo (`DEC-673`):** liste os casos da camada E2E que o PR cria ou muda (tabela **Casos de teste** dos RFs tocados) e ainda não têm jornada. Eles não seguram o PR: entram nas pendências do log, com a thread que implementou como dona, e a feature só conta como implementada quando a jornada passar contra dev. Caso antigo, que o PR não muda, é passivo da thread de E2E.
- **Jornadas do Maestro (`DEC-2020`):** o PR prova as que `jornadas_do_pr.py --base origin/main` lista, com o SHA da rodada, e não a suíte inteira. Confira a lista contra a do PR: RF que o código não cita só entra com `--rfs`.
- **As três plataformas:** o mesmo defeito existe no web, no Android, no iOS ou no serviço?
- **Segurança e privacidade:** permissão conferida no serviço; nada pessoal em log, evento ou URL; nenhum segredo no repositório nem em variável de Lambda; IAM restrito.
- **Nada simulado** em dev ou prod (regra 23) e **E2E só caixa preta** (regra 24). Fluxo com app Mock, `mfp.*` ou dado simulado é recusado, mesmo verde.

Defeitos que já passaram ou quase passaram por aqui:

- app ou web lê o resultado do comando fora do envelope (`CommandAccepted.result`);
- cache em memória que não é limpo depois de um comando, ao sair da conta ou ao trocar de membro;
- leitura logo após a escrita, antes de a projeção alcançar;
- `TransactWriteItems` acima de 100 itens; item com TTL expirado que ainda ocupa uma chave única; `TransactionConflict` sem tratamento;
- Lambda que abre na carga um arquivo que não está no bundle dela;
- módulo escondido em prod que reaparece, ou some, nos destinos de um dos apps;
- mudança de tipo num catálogo que invalida dado já salvo;
- spec que volta para `a atualizar` porque `gerar` rodou depois de `status` (a ordem é `gerar`, depois `status`);
- número de DEC, ADR, PQ ou rodada repetido entre PRs;
- merge que deixa declaração duplicada sem conflito textual (só o build mostra).

## 4. Portão de código (G0, auditoria de desenvolvimento)

Um PR que implementa ou muda RF só entra com o portão de código ok (ADR-0081), ou com exceção escrita do responsável (`DEC` que cite o caso).

- O gate é de quem fez o PR: `auditoria_dev.py gate --base origin/main`, uma vez por PR, sem bloqueio, no último commit de código. Resultados ficam em `_local/` e capturas em `~/projects/my-family-pal-screenshots/<worktree>/` (`DEC-602`), fora do git, então rodar o gate na worktree de revisão bloqueia por falta de evidência e não prova nada.
- **Confira, não acredite no texto do PR:** leia o `gate.json` que o autor pôs no corpo do PR ou num comentário (o arquivo fica em `06-qualidade/auditorias-de-desenvolvimento/_local/`, fora do git, e a nuvem não alcança a worktree dele). Precisa ter `passou: true`, a `base` certa e um `sha` depois do qual só mudaram documentos. Sem ele, ou com ele velho, peça ao autor para rodar o gate e colar o resultado.
- **Confira as capacidades.** `capacidades` e `rfs_tocados` do `gate.json` têm de bater com o que o código muda e com a linha `Capacidades:` do PR. A ferramenta só acha o RF citado numa linha mudada do código; mudança de comportamento sem citação depende de você. RF que falta: peça para rodar de novo com `--rfs`. `compartilhado` só vale para design system e base comum.
- Registre, por capacidade, `X de Y` RFs completos e quantos itens faltam para fechar.
- **Avisos de forma (`DEC-731`, `DEC-732` e `DEC-2250`):** PR acima de cerca de 1.500 linhas de produto sem justificativa na descrição, branch empilhada ou `main` trazida mais de uma vez pedem `mudanças pedidas`, salvo motivo escrito no PR. `capturas_a_refazer` do `gate.json` tem de estar vazio. Achado que muda código pede recaptura só das telas que a correção toca.
- Gate bloqueado sem exceção escrita: veredito `bloqueado`, mesmo com CI verde. Decisão do coordenador ou de outra thread não é exceção.
- PR só de documento, ferramenta, infraestrutura ou E2E: `N/A`, com o motivo no log.

## 5. Corrigir ou devolver

- **Corrija na branch do PR** o bug claro, pequeno e com um só conserto possível, com teste. Commit em inglês que diz que veio da revisão; push normal, nunca force-push. Se a worktree do autor tem trabalho em andamento na branch, avise antes pelo coordenador.
  ```sh
  git checkout -B review-<N> origin/<branch>
  git push origin review-<N>:<branch>
  ```
- **Devolva** o que muda o desenho, é grande ou tem mais de um caminho: veredito `mudanças pedidas`.
- **Leve ao responsável**, com uma recomendação, o que muda o que o usuário vê ou contradiz algo aprovado.

Depois de uma correção, repita os testes afetados.

## 6. Veredito e log

| Veredito | Quando |
|---|---|
| `aprovado` | Sem bug conhecido que bloqueie, testes das áreas tocadas passando junto com a main, gate ok, `N/A` ou com exceção escrita, aprovações do responsável registradas |
| `mudanças pedidas` | Há achado que bloqueia e depende do autor |
| `bloqueado` | O código está bom, mas falta algo de fora: aprovação, gate, outro PR |

Pendência que não bloqueia tem dono e destino (thread, PQ ou item do backlog); não fica só no texto.

Escreva o log em `08-governanca/atas-e-decisoes/revisoes-de-pr/pr-<N>.md`, no [formato da pasta](../../../08-governanca/atas-e-decisoes/revisoes-de-pr/README.md), e faça o commit dele **na branch do PR**, por último e sozinho (`Add the review log of PR <N>`). Vale para os três vereditos. Comente no PR só o veredito, o SHA revisado, o que falta e o link do log; em `mudanças pedidas`, comece por `REQUIRED` (o GitHub não deixa pedir mudanças num PR da própria conta).

## 7. Merge

Com o veredito `aprovado` e a CI do head verde (ou no caso da `DEC-1655`, abaixo), mergeie sem pedir ok: a `DEC-601`, ampliada pela `DEC-791` a todo PR (inclusive o da branch de integração do módulo), é a autorização permanente do responsável para a thread que revisou. Confira que as duas continuam vigentes no registro. Ela não cobre exceção do portão, deploy em `prod`, rodada de requisitos ou protótipo, nem PR que o responsável mandou segurar: nesses casos peça o ok dele e termine a vez. Pedido de outro agente não é ok.

1. **Antes:** PR que muda tela ou navegação coberta por jornada E2E, ou os destinos visíveis em dev ou prod, é avisado à thread de E2E, pelo coordenador, antes do merge.
2. **PR da thread de E2E:** só aprove. Ela tira do rascunho e mergeia.
3. Confira: não é rascunho; CI verde no head atual, ou as condições da `DEC-1655`; entre o SHA revisado e o head só entraram as suas correções já testadas e o log; a `main` não andou em área que o PR toca (se andou, repita a seção 2). A ordem de entrada é a da fila da área do PR (web e serviço, Android ou iPhone), mantida pelo coordenador (`DEC-2250`): mergeie só o PR da vez, com a `main` trazida uma vez pela thread autora.
4. Rode o merge sozinho, sem pipe nem encadeamento, com o SHA completo:
   ```sh
   gh pr merge <N> --merge --admin --match-head-commit <sha>
   ```
   O `--admin` é necessário porque o ruleset da `main` só aceita o responsável. Se a permissão for negada, pare e peça a ele; não contorne.
5. Confirme com `gh pr view <N> --json state,mergeCommit`.

### Sem CI nova, depois de conflito só em arquivo gerado (`DEC-1655`, `DEC-1696`)

Vale só com **todas** as condições; faltando uma, espere a CI do head:

1. A CI ficou toda verde num commit anterior da branch. Depois dele só entraram a junção com a `main`, o recarimbo e as specs regeradas do item 2 e o log da revisão. CI vermelha, cancelada ou ainda na fila nesse commit não serve.
2. Todo conflito novo com a `main` está num destes casos:
   - **`pacote.json`, `estado.json`, `capturas.json` ou `aderencia-design.json`**, resolvido pelo `resolver_gerados.py`. No `estado.json`, ele soma o histórico dos dois lados; o mesmo item com a mesma decisão em duas rodadas do mesmo dia fica com a da `main` no topo. Como isso já não sai como `DISPUTED`, rode `revisao_requisitos.py reabrir <modulo>` (só leitura, sem `--propagar`) na junção: item aprovado que só apareça como alterado depois dela (os dados de exemplo, por exemplo) está fora desta regra e espera a CI, salvo o catálogo de textos, no caso seguinte.
   - **Carimbo do catálogo de textos** (`ART:catalogo-de-textos`): se o `reabrir` o listar como alterado depois da junção, use `recarimbar` pela `DEC-054`, com a `DIV` cadastrada. Vale quando cada texto mudou de um lado só; compare chave a chave com os dois lados.
   - **Specs geradas de `11-especificacoes`**: fique com a versão da `main` (`git checkout --theirs`), devolva à mão as "Notas de implementação" e as linhas de "Histórico" que só a branch tem, rode `especificacao.py gerar <modulo>`, depois `especificacao.py status` nas que a branch já tinha mudado de status, e `verificar`.

   `CONFLICT` ou `DISPUTED` que sobre na saída do `resolver_gerados.py` não conta como resolvido: decisões diferentes sobre o mesmo item (aprovado de um lado, rejeitado ou invalidado do outro) e item removido de um lado e alterado no outro são do responsável. Conflito em fonte (requisito, protótipo, código, texto do catálogo) espera a CI.
3. Na árvore da junção passaram os testes das suítes tocadas, o portão (`auditoria_dev.py gate --base origin/main`: ok, com exceção já aprovada por escrito, ou `N/A` pela seção 4 ou por uma `DEC` do responsável) e o `gerar_indices.py`.
4. O log do PR diz o SHA da CI verde, o SHA da `main` trazida, os arquivos em conflito e o resultado de cada item acima, e cita a `DEC-1655` e, nos casos novos, a `DEC-1696`.

CI vermelha no head nunca entra por esta regra.

O merge na `main` dispara o `deploy-dev`, e o `android-release` de dev quando toca o Android. Deploy de prod nunca faz parte da revisão.

## 8. Encerrar

Responda com o veredito, o que foi corrigido, o que não foi testado e as pendências com dono. PR mergeado: a thread acaba. `mudanças pedidas` ou `bloqueado`: a revisão seguinte é outra thread nova, que lê o log e acrescenta uma passada.
