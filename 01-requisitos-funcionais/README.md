---
id: RF-README
status: aprovado
deriva_de: [00-visao/README.md, 00-visao/roadmap/README.md]
afeta: [02-requisitos-nao-funcionais, 03-arquitetura, 04-componentes, 06-qualidade]
atualizado: 2026-12-10
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# 01-requisitos-funcionais

**O que** o My Family Pal faz. Nível 1 da hierarquia: deriva de [`00-visao`](../00-visao/README.md) e tem o mesmo nível de `02-requisitos-nao-funcionais`. Não recebe escolhas de tecnologia nem metas de desempenho.

## Estrutura: módulo > capacidade > funcionalidade

| Nível | O que é | Onde fica | Exemplo |
|---|---|---|---|
| **Módulo** | Área de negócio com objetivo próprio, ligada a uma fase do [`roadmap`](../00-visao/roadmap/README.md) | `NN-nome-do-modulo/README.md` | `02-alimentacao` |
| **Capacidade** | Conjunto coeso de funcionalidades dentro do módulo | `NN-modulo/capacidades/<capacidade>/` | `cardapio-semanal` |
| **Funcionalidade** | Requisito com critério de aceite (`RF-<MODULO>-<CAPACIDADE>-NNN`), descrito por histórias, regras de negócio, fluxos e **uso via assistente** | Subpastas da capacidade: `historias-de-usuario/`, `regras-de-negocio/`, `fluxos/`, `uso-via-assistente/` | `RF-ALI-CARDAPIO-001` |

Regras:

- Toda capacidade preenche **uso via assistente** (princípio AI Native, `VIS-PRI-03`).
- Capacidades que tratam dados sensíveis (saúde, medicação, finanças, dependentes) apontam para [`02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`](../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md).
- Termos seguem o [`glossario`](../00-visao/glossario/README.md).
- **URLs em inglês (HARD):** todo endereço citado num requisito (rota, slug, âncora, deep link, endpoint) é escrito em inglês, com en-US como idioma primário: `/features/`, `/privacy/`, `/delete-account/`, nunca `/recursos/` ou `/privacidade/`. A versão pt-BR de uma página pública usa o prefixo `/pt-br/` com os mesmos slugs. Endereços que dependem do ambiente usam `{domínio do ambiente}` (`my-family-pal.com` em prod, `dev.my-family-pal.com` em dev). Textos de interface, histórias e regras seguem em português, e o pt-BR é só um idioma de apresentação (`RNF-I18N-010`, `RNF-MANUT-015`, `AGENTS.md`).
- **Requisito que vale para o app inteiro** (Android, iOS e `web-app`) e não pertence a um módulo de negócio, como a navegação principal, fica em [`00-compartilhado`](00-compartilhado/README.md) (sigla `APP`). Um módulo de negócio aponta para o `RF-APP-*` em vez de repetir o requisito, e só descreve o que é próprio dele.
- Novo módulo: copie [`_template-modulo`](_template-modulo/README.md) com o próximo número livre e registre-o na tabela abaixo.

## Artefatos anexos

Dados que fazem parte do requisito e que o código consome como estão (catálogos, textos) ficam em [`_artefatos/`](_artefatos/README.md) quando são transversais, ou em `<modulo>/artefatos/` quando são de um módulo. O principal é o [catálogo de textos](_artefatos/catalogo-de-textos/README.md): todo texto visível ao usuário nos apps, em en-US e pt-BR, de onde são gerados os recursos de Android, iOS e web-app.

## Alterar um requisito já implementado ou validado

Um RF com registro em [`06-qualidade/validacoes`](../06-qualidade/validacoes/README.md) foi provado contra uma **versão** da história, dos cenários, das regras, dos contratos e do design ligados a ele. Ao mudar qualquer um deles:

1. **Altere na casa do artefato**, como sempre (história e Gherkin em `historias-de-usuario`, regra em `regras-de-negocio`). Mantenha o **título do cenário** quando só o conteúdo muda, porque o título é a chave do critério na validação. Renomear um cenário equivale a retirá-lo e criar outro.
2. **Não apague cenário de RF implementado sem dizer por quê:** registre o motivo na história (ou na ata da rodada de revisão). O critério vai para "Critérios retirados" no registro, com a última prova.
3. **Rode o impacto e cole a saída no PR:**
   ```sh
   python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py impacto <modulo>
   ```
4. **Se o RF estava `aprovado`, a aprovação é invalidada:** a auditoria deixa de contá-lo como aprovado, e o RF deixa de estar pronto para desenvolvimento. Rode `python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py reabrir <modulo>` e, com o OK do responsável, `--propagar` (status → `proposto`, histórico preservado em `estado.json`). O RF volta na próxima rodada de revisão ([`10-revisoes-de-requisitos`](../10-revisoes-de-requisitos/README.md#item-aprovado-que-muda-a-aprovação-é-invalidada)). O mesmo vale para a capacidade quando muda uma regra de negócio. A revalidação é feita no PR de código que implementa a mudança (`validacao.py revalidar`), e até lá o RF aparece como **⚠ revalidar** na matriz e não passa no portão G3.
5. RF que deixa de existir: `obsoleto` na tabela da capacidade, e o registro de validação **fica** como prova histórica ([regras de revisitar](../06-qualidade/validacoes/README.md#revisitar-a-validação-quando-algo-muda)).

## Módulos atuais

| Pasta | Módulo | Capacidades | Fase do roadmap |
|---|---|---|---|
| [`00-compartilhado`](00-compartilhado/README.md) | Requisitos genéricos do app, que todo módulo precisa conhecer (transversal; sigla `APP`) | navegação principal (destinos, barra/rail/gaveta, seções, endereços e voltar) | VIS-FASE-0 |
| [`01-identidade-e-familia`](01-identidade-e-familia/README.md) | Identidade e família (transversal) | autenticação Google, gestão de família, cadastro de membros (inclui perfil gerenciado de dependente), convites | VIS-FASE-0 |
| [`02-alimentacao`](02-alimentacao/README.md) | Alimentação | cardápio semanal, catálogo de receitas, catálogo de alimentos, macros por membro | VIS-FASE-1 |
| [`03-saude-e-exercicios`](03-saude-e-exercicios/README.md) | Saúde e exercícios | treinos, objetivos, progresso | VIS-FASE-2 |
| [`04-assistente-ia`](04-assistente-ia/README.md) | Assistente (transversal) | conversação, catálogo de ferramentas, confirmações e limites | VIS-FASE-0 em diante |
| [`05-backoffice`](05-backoffice/README.md) | Backoffice (operação do produto) | gestão de usuários e famílias, gestão do catálogo base, monitoramento do assistente | VIS-FASE-0 em diante |
| [`06-landing-page`](06-landing-page/README.md) | Landing page comercial (`my-family-pal.com`, pública, sem login; módulo aprovado na r01 de 2026-12-08, `conteudo-legal` em retrabalho) | página inicial, recursos, conteúdo legal (privacidade, termos, exclusão de conta), consentimento de cookies, idioma e região, lista de espera (modo de lançamento da landing), página não encontrada | VIS-FASE-0 |
| [`07-inicio`](07-inicio/README.md) | Início (primeira tela e primeiro destino; sigla `INI`) | primeiros passos da família nova, resumo do dia (aviso que pede ação, próxima refeição, próximo treino, atalho do assistente) | VIS-FASE-0 |
| [`08-tarefas-e-calendario`](08-tarefas-e-calendario/README.md) | Tarefas e calendário da família (sigla `TAR`; aprovado em 2026-12-24) | quadro de tarefas, rotinas, tarefas domésticas, caixa de tarefas, estrelas e recompensas, hábitos e cronômetro, calendário da família, agendas externas, lembretes | VIS-FASE-3 |
| [`09-onboarding`](09-onboarding/README.md) | Onboarding (sigla `ONB`; proposto em 2026-12-24) | apresentação animada dos módulos na primeira instalação, novidades depois de uma atualização, registro no aparelho do que foi visto | VIS-FASE-0 |

## Módulos futuros planejados

Fazem parte da visão de longo prazo (hub centralizador da casa). **Ainda sem pasta**: o número e a sigla são atribuídos quando o módulo for especificado. A ordem é hipótese (`VIS-PQ-09`).

| Módulo (nome provisório) | Escopo resumido | Fase do roadmap | Sensível |
|---|---|---|---|
| `medicacao` | Medicações por membro, horários, lembretes e registro de tomadas | VIS-FASE-4 | Sim (saúde) |
| `plano-de-estudo` | Plano de estudo por membro, sessões e acompanhamento | VIS-FASE-5 | Sim, quando de dependente |
| `financas` | Orçamento da casa, entradas, despesas e vencimentos | VIS-FASE-6 | Sim (financeiro) |

Calendário, tarefas e lembretes, que estavam nesta lista, viraram o módulo [`08-tarefas-e-calendario`](08-tarefas-e-calendario/README.md). Se lembrete é um recurso comum (`VIS-PQ-16`) foi decidido em TAR-P-13 e no ADR-0089.
