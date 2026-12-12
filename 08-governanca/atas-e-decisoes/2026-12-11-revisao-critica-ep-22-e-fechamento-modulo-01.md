---
id: GOV-ATA-2026-12-11-REVISAO-EP-22
status: proposto
deriva_de: [08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md, "PRs 26, 33 e 34", "threads: Reduzir vai e volta na implementação; Concluir módulo 01 no Android"]
afeta: [08-governanca/backlog, .claude/skills, .claude/settings.json, 06-qualidade/auditorias-de-desenvolvimento/_ferramentas, 06-qualidade/validacoes/_ferramentas, 07-devops/ci-cd]
atualizado: 2026-12-11
---

# Revisão crítica do EP-22 e fechamento da auditoria do módulo 01

Revisão pedida pelo responsável em 2026-12-11. Cobre o que os PRs 33 e 34 entregaram, o que a rodada final do módulo 01 (PR 26) mostrou que ainda falta, e os últimos ajustes para a auditoria do módulo 01 chegar a 44 de 44. Nada aqui é decisão: são propostas. Li o estado do repositório na ponta da branch do PR 26 (`5d6599fd`) e na `main` (`a1da84ff`). Não alterei nenhuma branch.

> **Situação (2026-12-11):** o responsável aceitou todas as recomendações e as sugestões de decisão (`DEC-021` no [registro de decisões](decisoes-de-implementacao.md)). As recomendações R1 a R10 viraram BKL-018 a BKL-028 no [backlog](../backlog/README.md) e foram implementadas na [iteração 31](../../09-memoria-multi-sessao/logs/2026-12-11-31-travas-da-auditoria.md). As três decisões da seção 4 ficaram com a thread do módulo 01: `DEC-019` (ConviteWeb), `DEC-020` (InicioDependente) e a rodada r09 do RF-IDF-CONVITE-011. O texto abaixo é o da revisão, como foi entregue.

## Resumo

O EP-22 acertou o diagnóstico e resolveu bem a parte operacional: push sem pedir ok, registro de decisões, confirmação obrigatória para propagar e checagem de merge. Essas quatro coisas funcionaram na rodada do módulo 01.

O limite da solução é que **quase tudo é texto para o agente ler** (regras e skills), e pouco é trava que a ferramenta impõe. Os quatro problemas da rodada final do módulo 01 passaram por cima do EP-22 porque nenhum deles tinha trava:

1. As capturas web vieram do servidor de outra worktree, e a ferramenta carimbou nelas o commit errado.
2. O G0 passou com 35 RFs parciais, e parte disso não era papelada: **43 cenários não tinham teste no Android**.
3. Três divergências entre requisito e protótipo (ConviteWeb, InicioDependente e o texto do convite indisponível) só apareceram no fim, uma por vez.
4. A branch de integração está 114 commits à frente da `main`, e o PR 26 tem 100 commits e 436 arquivos.

A recomendação central é **mover as checagens para antes do código** (um "pré-voo" do módulo) e **transformar regra em trava** onde o custo é pequeno. As cinco primeiras recomendações da seção 3 fazem isso.

## 1. O que funciona

| Entrega | Evidência de que funcionou |
|---|---|
| Regras 14 a 17 do `AGENTS.md` e allowlist de push | Na rodada do módulo 01 não houve pedido de ok para push nem para servidor local |
| Registro de decisões (`DEC-NNN`) | 18 decisões registradas no dia. A DEC-018 é o melhor exemplo: a exceção virou configuração verificável (`excecoes_aderencia`), que cai sozinha se o protótipo mudar ou a nota baixar |
| `--confirmado-por` obrigatório para propagar | É trava de ferramenta, não regra de texto |
| `verificar_merge.py` e `/merge-seguro` | Sete merges de frentes paralelas (`val-01-*`, `web-*`) entraram na branch do PR 26 sem marcador de conflito nem aprovação perdida |
| Aviso de RF mais novo que a tela (BKL-007) | Achou um caso real no módulo 03 (ExecucaoTreino) antes de qualquer código |
| Dados de exemplo únicos (BKL-009) | Usados na correção do web (data fixa, persona, "Lia") |
| Hook de pre-commit | Está ligado no clone principal (`core.hooksPath=.githooks`) |

## 2. Lacunas

### L1. Capturas sem prova de origem

`capturar-web.cjs` abre `http://localhost:3000/app` e grava em cada captura o commit da worktree **onde o script roda** (`sha_atual()`), não o do servidor que respondeu. Se o servidor na porta 3000 é de outra worktree, a captura sai com código velho e carimbo novo. O gate usa esse carimbo para decidir se a captura é atual, então ele pode dar falso bloqueio ou falso verde.

Foi o que aconteceu: o gate acusou 148 itens no web, três frentes paralelas de correção foram abertas, e a conclusão foi que o web não precisava de mudança de código. Não conferi se o mesmo vale para o APK instalado no emulador e o app no simulador, mas o risco é igual.

### L2. G0 verde não quer dizer módulo completo

O `gate` só olha os RFs tocados pelo diff e só bloqueia falha. O "completo" do relatório exige nove verificações em ok. Dois efeitos:

- O PR 26 saiu do rascunho com 9 de 44 completos. Fechar o resto levou uma rodada inteira.
- O gate exige só que **algum** teste do componente cite o RF, não um teste por cenário. Por isso passou com 43 cenários sem teste no Android (commit `1f3722bb`) e outros no iOS e no web.

Além disso, três das verificações são trabalho mecânico feito à mão no fim: marcar 97 specs como implementadas, ligar cada cenário ao teste, e descobrir que o roteiro não pedia captura de uma tela que o RF cita.

### L3. Divergências descobertas no fim, uma por vez

As três decisões que hoje seguram o módulo 01 eram detectáveis por leitura, antes de qualquer código:

- **ConviteWeb:** o README da tela diz `afeta: [app-android, app-ios, web-app]`, mas a tela é uma página da landing. A auditoria cruza componentes do RF com telas do RF e cobra captura no Android e no iOS.
- **InicioDependente:** está no módulo 01, mas três dos cinco estados mostram metas, cardápio e treinos, que são dos módulos 02, 03 e 07.
- **Texto do convite indisponível:** o RF-IDF-CONVITE-011 cita o ConviteWeb como origem e pede "Ir para o início do app". O protótipo do ConviteWeb diz "Conhecer o My Family Pal". O README do ConviteWeb nem cita o RF-011, e o texto da landing está fixo em `invite-fallback/.../texts.ts`, fora do catálogo.

Não existe checagem de texto entre Gherkin, catálogo e protótipo. O BKL-011 resolveria, mas foi adiado porque muda protótipos aprovados. Uma checagem só de leitura não muda nada aprovado e pode entrar já. Num teste rápido, dos 165 textos citados nos cenários do módulo 01, cerca de 29 não batem literalmente com o catálogo nem com os protótipos. A maioria é ruído da minha busca, mas alguns pedem triagem ("Recusar", "Recebeu um convite? Abra o link que a pessoa enviou.").

### L4. Regras de onde trabalhar ainda sem trava

O `verificar_ambiente.sh` só roda se a skill `/iniciar-trabalho` for chamada. Esta própria revisão abriu numa worktree do repositório solto em `/Users/jessicatitschkoski` (remoto `myfamilypal.git`, diferente do `my-family-pal`), o mesmo atrito A8 da análise. Um bloqueio da sessão impediu gravar este arquivo na worktree do clone principal, e por isso ele está na worktree da sessão. Esse repositório na pasta pessoal também é lento: um `git status` nele passou de 2 minutos e abriu um aviso de permissão do macOS.

O hook recusa só marcador de conflito. A recusa de "arquivo gerado editado à mão", prevista na análise, não foi feita. E `.github/workflows` só tem README: nenhuma checagem roda no GitHub, todas dependem de o agente lembrar.

### L5. Integração longa demais

- A integração (`c521po`) está 114 commits à frente da `main`. A branch do PR 26 soma mais 110. O diff até a `main` tem 1.269 arquivos.
- O PR 26 se chama "Android e iOS", mas hoje traz também web, landing, um evento novo no serviço (`EVT-UserTermsAccepted`) e ferramentas da auditoria. Não dá para revisar por leitura; o relatório da auditoria é a única revisão possível.
- O EP-22 ficou dividido: as skills estão na `main` (PR 33) e as ferramentas que elas citam, na integração (PR 34).
- A regra "ferramenta primeiro" existe, mas roteiro, comparador e suporte a exceções continuaram entrando junto com código de plataforma.

### L6. O registro de decisões vai ficar difícil de ler

Foram 18 linhas num dia, numa tabela só, com células longas e uma decisão parcialmente substituída (DEC-006c). Toda skill manda ler o registro inteiro antes de começar. Em dois módulos isso deixa de acontecer na prática. O front matter também diz `status: proposto` para um registro que já vale.

### L7. Pontos menores

- A DEC-018 aceita duas capturas a 76% e 79% em que a fileira de botões do diálogo quebra por 0,8 dp no Robolectric. Vale conferir a mesma tela no emulador antes de tratar como só métrica de fonte.
- No RF-IDF-MEMBRO-005, os 12 critérios constam como "teste passando", inclusive "ela vê o cardápio, metas e treinos", embora os módulos 02 e 03 não existam. Vale conferir o que esses testes afirmam de fato.
- Há 12 worktrees no clone principal, várias de branches já mergeadas.

## 3. Recomendações priorizadas

| # | Recomendação | Ataca | Impacto | Esforço |
|---|---|---|---|---|
| R1 | **Prova de origem das capturas.** O web-app local publica o commit e a pasta de onde foi servido; `capturar-web.cjs` recusa capturar se não for a worktree atual. Mesma ideia para APK e app do simulador. Porta por worktree | L1 | Alto | Pequeno |
| R2 | **Cobertura por cenário dentro do G0** e um `gate --fechamento` por módulo, que exige todos os RFs completos ou adiados com DEC. O gate sempre imprime "X de Y completos e o que falta" | L2 | Alto | Pequeno |
| R3 | **Pré-voo do módulo, antes do código.** Um comando só de leitura que confere: roteiro cobre cada tela de cada RF em cada plataforma; textos do Gherkin batem com catálogo e protótipo; tela mais velha que o RF; tela com conteúdo de outro módulo; tela cobrada em plataforma onde não existe. A saída é **um lote único de decisões** para o responsável | L3 | Alto | Médio |
| R4 | **Papelada automática.** Ligar cenário e teste pela convenção de nome que os testes já seguem (`[RF-ID] cenário`); derivar o status da spec do código e dos testes, em vez de marcar à mão | L2 | Alto | Médio |
| R5 | **Integração curta.** Módulo que passa no fechamento vai para a `main` na mesma semana; ferramenta compartilhada vai em PR próprio direto para a `main`; um PR por plataforma, com teto de tamanho | L5 | Alto | Processo |
| R6 | **Trava de início de sessão.** Hook `SessionStart` no `.claude/settings.json` que roda o `verificar_ambiente.sh` e avisa quando a sessão abre fora do clone principal. Decidir se o repositório solto em `/Users/jessicatitschkoski` pode ser aposentado | L4 | Médio | Pequeno |
| R7 | **CI mínima no GitHub.** Um workflow só de documentos: marcadores de conflito, `especificacao.py verificar`, `validacao.py verificar`, `catalogo_de_textos.py verificar` | L4 | Médio | Pequeno |
| R8 | **Tela por plataforma e adiamentos na configuração da auditoria**, com DEC, no mesmo molde das exceções de aderência. Não muda nada aprovado. O relatório mostra "completo com adiamento (DEC-NNN)" | L3 | Médio | Pequeno |
| R9 | **Decisões dentro da spec.** O gerador de specs inclui em cada spec as DECs que valem para aquela tela e plataforma. O registro ganha coluna de escopo e `status: aprovado` | L6 | Médio | Pequeno |
| R10 | **Concluir os pendentes do EP-22** na próxima reaprovação: BKL-008, 010 e 011; depois do PR 26: BKL-012 e 016. Atualizar `/implementar-rf` e `/auditar-desenvolvimento` com R1 a R4 | — | Médio | Médio |

Ordem sugerida: R1 e R2 antes de qualquer nova captura; R3, R4 e R8 antes de começar o próximo módulo; R5 a R7 junto com a ida do módulo 01 para a `main`.

## 4. Últimos ajustes para fechar a auditoria do módulo 01

Estado lido: 42 de 44 completos, 116 de 116 cenários com teste, G0 passou em `ceb5d6ce`. Depois disso entraram o evento `EVT-UserTermsAccepted` e a revalidação de AUTH-003, 004 e 011 (`5d6599fd`). A thread do Android segue com esse trabalho; a lista abaixo é o que falta decidir e conferir.

**Decisões do responsável (três, podem ir num lote só):**

1. **RF-IDF-CONVITE-004, ConviteWeb no Android e no iOS.** Recomendo aceitar a captura web com celular simulado. A tela é a página da landing; não existe versão nativa dela. Registrar como DEC e corrigir o mapeamento (a tela pertence à landing), para a auditoria parar de cobrar.
2. **RF-IDF-MEMBRO-005, InicioDependente.** Recomendo registrar um adiamento com DEC e gatilho "início do módulo 07", em vez de deixar o RF parcial sem prazo. O módulo 01 prova as regras de permissão e, se os apps já mostram, captura os estados `familia` e `semPermissao`. Os estados `inicio`, `salvo` e `editarMeta` ficam para os módulos 02, 03 e 07. Entra também em `09-memoria-multi-sessao/decisoes-adiadas.md`.
3. **Texto do convite indisponível.** Recomendo manter "Conhecer o My Family Pal" na página web e ajustar o requisito: quem abre o link sem o app não tem "início do app" para onde ir. O RF-011 ganha um cenário por superfície (no app, "Ir para o início do app"; na página web, "Conhecer o My Family Pal"), o texto entra no catálogo e o README do ConviteWeb passa a citar o RF-011. Isso muda um RF aprovado, então pede uma mini rodada de reaprovação e a revalidação do RF-011. A alternativa (mudar o protótipo e a landing para o texto do RF) custa o mesmo: reaprovar o ConviteWeb e recapturar.

**Depois das decisões:**

4. Registrar as DECs e, se a opção 3 mudar o RF, colar a saída de `validacao.py impacto` no PR e fechar com `revalidar`.
5. Conferir se ainda há reaprovação pendente das DEC-006d, DEC-007 e DEC-016 (o registro ainda diz "reaprovação pendente").
6. Rodar as quatro suítes e o gate no commit final, já com o evento novo do serviço, e conferir que o contrato `EVT-UserTermsAccepted` está no catálogo de `03-arquitetura` e em `codigo/contratos`.
7. Regerar as specs do módulo 01 (`especificacao.py gerar`), que o PR 34 deixou para depois dos PRs 24 e 26.
8. Atualizar o título e a descrição do PR 26, o relatório publicado, o log da iteração e o `RESUMO.md`.
9. Com o ok do responsável: merge do PR 26 na integração, PR da integração para a `main` com o gate rodado sobre o resultado, e limpeza das worktrees e branches locais já mergeadas.

## 5. O que esta revisão não cobre

- Não rodei testes, capturas nem o gate. As contagens vêm do JSON da auditoria versionado e das threads.
- Não medi o tempo de cada rodada.
- Não avaliei a qualidade do código dos apps nem dos testes novos.
