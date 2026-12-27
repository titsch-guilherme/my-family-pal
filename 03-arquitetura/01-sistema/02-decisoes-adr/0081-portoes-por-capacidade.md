---
id: ADR-0081
status: aprovado
deriva_de: [ADR-0077, ADR-0044, DEC-472, DEC-660, DEC-661, DEC-662, DEC-663, DEC-2020, DEC-2021, DEC-2252, DEC-2380, DEC-2382, 06-qualidade/auditorias-de-desenvolvimento/README.md]
afeta: [06-qualidade/auditorias-de-desenvolvimento, 06-qualidade/validacoes, 06-qualidade/estrategia-de-testes, .github/PULL_REQUEST_TEMPLATE, .claude/skills, AGENTS.md]
atualizado: 2026-12-27
---

# ADR-0081 — Portões de código e de qualidade por capacidade

Pedido do responsável em 2026-12-17: "vamos ajustar os gates para aplicar por capacidade, as threads continuam trabalhando por modulo, mas as validaçoes de qualidade e de codigo ficam por capacidade, a auditoria de requisito ainda trabalha em nivel de modulo".

Esta ADR complementa a [ADR-0077](0077-portao-de-desenvolvimento-e-portao-de-qualidade.md): os dois portões continuam, e muda a unidade que cada um mede.

O responsável aprovou em 2026-12-17 (13:52 UTC, "Aprovado"), com as duas recomendações da proposta: só os RFs que o PR toca bloqueiam o PR, e o caso E2E que falta só bloqueia o portão de qualidade (`DEC-660` a `DEC-662`). No mesmo dia, às 21:42 UTC, ele completou a regra do E2E: "o PR entra, a thread implementa o E2E e depois a feature e considerada implementada" (`DEC-663`, itens 4 e 5).

## Contexto

O `gate` roda por módulo e considera tocado todo RF citado numa linha nova do diff. Uma citação em spec gerada, relatório ou README vale o mesmo que uma mudança no código. Como a dívida do RF tocado bloqueia (`DEC-481`), PRs com poucas mudanças herdam módulos inteiros. Em 2026-12-17, quatro PRs precisaram de exceção:

| PR | O que muda | Por que bloqueou | Exceção |
|---|---|---|---|
| 244, busca de exercícios | Código de 2 RFs | Os relatórios gerados citam os 47 RFs do módulo 03: 968 bloqueios, 19 deles nos 2 RFs | `DEC-484` |
| 262, documentos da etapa B | Requisitos, protótipos, textos e specs | Specs geradas citam RFs de sete módulos | `DEC-640` |
| 263, serviço da etapa B | Serviço de saúde | 22 RFs "a revalidar", cuja prova depende também do web, do Android e do iPhone | `DEC-567` |
| 264, web da etapa B | Execução de treino no web | 58 itens. A exceção aceita 42: 21 "a revalidar", 12 sem E2E e 9 sem captura | `DEC-568` |

## Decisão

### 1. O que é uma capacidade

É a pasta `01-requisitos-funcionais/<modulo>/capacidades/<capacidade>/`, que já existe. Um RF pertence à capacidade em que a história dele está escrita. Não há cadastro novo.

Na `main` de 2026-12-17 são 46 capacidades e 365 RFs. Cada capacidade usa um só prefixo de RF, e nenhum prefixo se repete: `RF-SAU-EXECUCAO-*` é sempre `03/execucao-de-treino`.

| Módulo | Capacidades | RFs |
|---|---|---|
| 00 Compartilhado | 2 | 16 |
| 01 Identidade e família | 7 | 63 |
| 02 Alimentação | 6 | 71 |
| 03 Saúde e exercícios | 5 | 49 |
| 04 Assistente | 8 | 51 |
| 05 Backoffice | 8 | 59 |
| 06 Landing page | 7 | 42 |
| 07 Início | 3 | 14 |

### 2. O que cada verificação mede

| Verificação | Unidade | Quando | Comandos |
|---|---|---|---|
| Auditoria de requisito | Módulo, como hoje | Antes do código | `/auditar-requisito`, `/revisar-requisito`, `pre-voo`, `pronto`, pacote carimbado |
| Portão de código | Capacidades em que o PR trabalha, nos componentes que ele muda | Antes de o PR entrar | `gate --base origin/main`, uma vez por PR |
| Portão de qualidade | Uma capacidade inteira, em todas as plataformas | Quando a capacidade é dada por concluída | `gate 03/execucao-de-treino --fechamento` |

As threads continuam por módulo. O módulo fecha quando todas as suas capacidades passam no portão de qualidade. A correção de defeito continua cobrando no `pronto` só os RFs tocados (ADR-0077, item 8).

### 3. Como o portão de código acha as capacidades do PR

1. **Código e testes.** Conta o RF citado nas linhas que o PR acrescenta ou remove em `codigo/`, fora dos arquivos gerados, dos READMEs e das jornadas de ponta a ponta (`codigo/e2e-mobile`, `codigo/e2e-web`). Uma jornada cita muitos RFs, e o E2E por RF é do portão de qualidade.
2. **Declaração.** O PR traz a linha `Capacidades:`, e o autor passa o mesmo valor em `--capacidades`. Ela acrescenta o que a busca não achou e nunca retira o que foi achado. Capacidade declarada em que nenhum RF foi achado pede os RFs em `--rfs`. A revisão confere.
3. **Sem resposta, o portão para.** Se o PR muda código de produto, nenhuma capacidade foi achada e nenhuma foi declarada, ele bloqueia e pede a declaração. Para design system e base comum, a declaração é `compartilhado`.
4. **O resto não conta.** Citação em spec gerada, relatório, rodada, índice, README ou registro de decisão não faz de um RF um RF tocado.

PR só de documentos não passa pelo portão de código. Ele segue a auditoria de requisito do módulo. Se o requisito mudou, o RF fica "a revalidar", e isso é cobrado no próximo PR de código que tocar o RF e no portão de qualidade.

### 4. O que o portão de código bloqueia

- **Em qualquer capacidade:** teste falhando num componente que o PR muda; item do pacote ou `config.json` que o próprio PR muda sem registro; CI, caixa preta e `verificar_merge.py`.
- **Nos RFs tocados das capacidades do PR:** toda a dívida, inclusive a antiga, nos componentes que o PR muda, menos o caso E2E sem jornada (`DEC-662`).
- **Suítes sem resultado ou velhas:** todas as dos componentes que o PR muda, nos módulos dos RFs tocados. Nos outros módulos, cada arquivo que o PR muda precisa de um resultado atual de uma suíte que rode os testes da área dele, em pelo menos um módulo: eles dividem as mesmas pastas, mas nem sempre rodam a pasta inteira. As jornadas do Maestro contra dev têm regra própria, no item seguinte.
- **E2E:** no Android e no iPhone, têm de passar as jornadas do que o PR muda (`DEC-2020`): as que a matriz liga aos RFs tocados, as que ele muda e uma jornada curta para cada subflow ou script mudado. As outras rodam na suíte inteira, na `main`: o responsável a dispara ao fechar cada módulo (`DEC-2021`), e cada falha ganha uma thread dona. O resultado de cada jornada envelhece quando muda depois dele, no PR ou na `main`, a jornada, um subflow ou script dela ou um módulo das telas dela (os dos RFs que ela cobre e os das seções que ela abre); código comum do app mudado pede só a jornada `01/01-primeiro-acesso` (`DEC-2380`). Uma rodada pode valer para até quatro PRs juntados numa branch de teste (`DEC-2382`). Antes da `DEC-2020`, o PR devia a suíte inteira do módulo. As do web abrem o app publicado em dev, que ainda não tem o PR: só são cobradas de quem muda a jornada. Caso E2E que ainda não tem jornada passando contra dev gera aviso, com o nome do caso e o que falta (`DEC-662`, `DEC-663`).
- **"A revalidar" por componente:** o PR do serviço revalida o serviço. O web, o Android e o iPhone do mesmo RF continuam a revalidar, e cada um é cobrado no seu PR e no portão de qualidade.

O que falta nos outros RFs da capacidade aparece como aviso, com a contagem "faltam N itens para fechar `03/execucao-de-treino`". Outras capacidades só aparecem se um teste delas falhar.

### 5. O que o portão de qualidade bloqueia

Tudo o que a coluna "Portão de qualidade" da ADR-0077 já lista, para todos os RFs da capacidade: casos na camada declarada, capturas e aderência, E2E, specs, registro e execução em dev. Só depois dele os RFs da capacidade passam a `implementado`.

**O caso E2E exige a jornada rodada (`DEC-663`).** A linha `coberto` em `cobertura-e2e.json` diz qual jornada percorre o caso, mas não prova nada sozinha. O caso conta quando a jornada passou contra dev, com resultado posterior à última mudança nela e no módulo de cliente da tela, ou quando o registro de validação traz a execução em dev. Enquanto faltar, o RF não fica `completo`, a spec não passa a `implementada` e a capacidade não fecha. Quem muda o caso escreve a jornada, logo depois do merge (`DEC-673`).

Adiamento e exceção continuam só com o responsável, numa DEC.

## O modelo nos quatro PRs

Medido em 2026-12-17 com a ferramenta nova, sobre o código e as evidências que estavam nas worktrees dos autores.

| PR | RFs tocados antes | RFs tocados agora | Capacidades | O que o portão novo bloqueia |
|---|---|---|---|---|
| 244 | 47 no módulo 03 e 1 no 00 | 2 | `exercicios`, `treinos` | 6, em vez de 968 no módulo 03: 4 provas da busca em inglês (`RF-SAU-EXERCICIO-001` C03) e as 2 suítes do Maestro, que não foram executadas |
| 262 | RFs de sete módulos | 0 | nenhuma; só documentos | 0 |
| 263 | 24 | 3 | `execucao-de-treino` | 2 revalidações, só do serviço, que o próprio PR pode fechar |
| 264 | 25 | 13 | `execucao-de-treino`, `exercicios`, `treinos` | 59 no commit `13a1a8502`: 43 capturas e 2 suítes a refazer no código atual, 11 revalidações do web e 3 casos sem captura. Nenhum é de E2E nem de outra plataforma |

## Consequências

- A `DEC-661` substitui a `DEC-478` e a `DEC-480`. Mudar um serviço deixa de tocar todos os RFs que o usam: valem os RFs citados ou declarados, e a suíte inteira do serviço tem de passar.
- A `DEC-662` substitui a `DEC-481`: a dívida antiga do RF tocado continua bloqueando, só nos componentes que o PR muda e sem o caso E2E que falta.
- A dívida que sai do PR não some: ela impede a capacidade de fechar, e o relatório do módulo passa a mostrar quantos itens faltam em cada capacidade.
- O registro de validação guarda o que falta revalidar em cada componente: `validacao.py revalidar <RF> --componentes web` fecha só o web, e a coluna "Falta revalidar" da base lista os outros. Registro antigo não muda.
- Risco: um PR pode mexer numa capacidade sem citá-la. A declaração obrigatória e a revisão cobrem esse caso; a ferramenta sozinha não.
- O `gate <modulo> --base`, sem `--fechamento`, deixa de existir: o comando recusa o módulo e mostra o novo.
- A mudança sai num PR próprio: `auditoria_dev.py`, `validacao.py`, testes das duas ferramentas, READMEs, `AGENTS.md` (regras 18, 20 e 22), templates de PR e as skills `revisar-pr`, `implementar-rf` e `auditar-desenvolvimento`.

## Alternativas

- **Cobrar a capacidade inteira em cada PR.** É a leitura mais estrita do pedido. No PR 244, as duas capacidades somam 412 bloqueios, ou 259 sem os de E2E, contra 6 neste modelo. As exceções continuariam.
- **Só deixar de contar citações em arquivos gerados, mantendo o módulo.** Resolve os PRs 244 (em parte) e 262, mas não os PRs 263 e 264, e o fechamento continuaria preso ao módulo inteiro.

## Respostas do responsável

| Pergunta | Resposta | Decisão |
|---|---|---|
| Dentro da capacidade, o que bloqueia o PR? | Só os RFs que ele toca; a capacidade inteira é cobrada no portão de qualidade | `DEC-661` |
| Caso planejado para E2E sem jornada bloqueia o PR? | Não; bloqueia o portão de qualidade. O E2E roda contra o app publicado em dev, então a jornada de uma tela nova só passa depois do merge | `DEC-662` |
| Quando a feature conta como implementada? | Depois que o PR entra e a mesma thread implementa o E2E | `DEC-663` |
