---
id: GOV-ATA-2026-12-11-PRONTIDAO-03
status: proposto
deriva_de: [08-governanca/atas-e-decisoes/2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md, "auditoria_dev.py pre-voo 03-saude-e-exercicios", "revisao_requisitos.py auditar 03-saude-e-exercicios", "especificacao.py verificar 03-saude-e-exercicios"]
afeta: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design/telas/3-aprovado/saude-e-exercicios, 06-qualidade/auditorias-de-desenvolvimento, 11-especificacoes]
atualizado: 2026-12-11
---

# Prontidão do módulo 03 (saúde e exercícios) para implementação

Leitura pedida pelo responsável em 2026-12-11, à luz da [revisão do vai e volta](2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md). Rodei as ferramentas na `main` em `d22139a7` (PR 41; mesmo commit da `origin/main` do clone principal). **Só leitura**: nenhum requisito, protótipo ou estado de revisão foi alterado (a `auditar` grava a auditoria no repositório; os arquivos dela foram descartados). Um bloqueio da sessão impediu gravar este arquivo numa worktree do clone principal, por isso ele está na worktree da sessão.

## Resumo

**Os requisitos estão prontos; o pacote para o código ainda não.** Os 47 RFs estão aprovados, sem bloqueio e sem pergunta aberta, e os contratos têm schema. O que falta é exatamente o tipo de coisa que, no módulo 01, apareceu tarde:

- uma tela (ExecucaoTreino) e um fluxo mais antigos que o RF que eles desenham;
- cerca de oito divergências reais de texto entre requisito e protótipo;
- nenhuma spec gerada (0 de 185), nenhuma configuração de auditoria do módulo (por isso o pré-voo lista 153 "telas sem roteiro"), nenhum texto do módulo no catálogo.

Com um lote de **sete decisões** (seção 3) e uma mini rodada de reaprovação de protótipos, o módulo fica pronto para começar o código sem as surpresas do fim.

## 1. O que está pronto

| Item | Estado | Fonte |
|---|---|---|
| RFs | 47 de 47 aprovados e prontos (100%), 0 bloqueios, 173 cenários Gherkin | `revisao_requisitos.py auditar` |
| Perguntas em aberto | 25 de 25 decididas (SAU-P-01 a -25), rodadas r01 a r06 | idem |
| Capacidades, artefatos, ADRs | 5 capacidades, 3 artefatos (inclui ART-MEDIDAS), 8 ADRs (inclui ADR-0039 segundo plano e ADR-0040 privacidade), todos aprovados | idem |
| Design | 7 telas, 2 fluxos e 25 componentes aprovados; 4 tamanhos de tela declarados em todas as telas | idem |
| Contratos | 24 comandos, 21 eventos e 12 consultas em `codigo/contratos/health`, todos os citados pelos RFs com schema | idem |
| Dependência de outro módulo | 4 RFs citam regras do módulo 01 (dependentes e permissões), que já está na `main` | `pre-voo` |

## 2. O que falta, cruzado com os achados do vai e volta

| Achado do vai e volta | Como está no 03 |
|---|---|
| **L3. Divergências requisito × protótipo × catálogo descobertas tarde** | O pré-voo agora pega. Das 47 frases de cenário que nenhum protótipo mostra, a maioria é dado de exemplo ("Bruno", "Theo", nomes de exercício). Separei as que são texto de interface e não existem no protótipo (lista na decisão D2). O catálogo de textos não tem **nenhum** texto do módulo 03 (132 frases fora), nem em pt-BR nem em en-US. |
| **Tela mais antiga que o requisito** | ExecucaoTreino e o fluxo `02-fazer-treino-guiado` foram aprovados na r02 (2026-12-09); o RF-SAU-EXECUCAO-004 mudou depois (segundo plano: Live Activity no iOS, notificação fixa no Android, web só com a aba aberta) e foi aprovado na r03. O protótipo não desenha esse estado. |
| **Telas sem tela por plataforma** | Não existe `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/` (nem `config.json`, nem `roteiro-de-captura.json`). Daí os 153 itens do pré-voo (7 telas × RFs × Android, iOS e web). Não são 153 decisões: criar o roteiro resolve quase todos. Só o estado de segundo plano é por plataforma (D3). |
| **L2. Cenários sem teste** | Nada implementado ainda. São 173 cenários; com três apps e o serviço, o fechamento vai cobrar perto de 500 ligações cenário → teste. Não há registro em `06-qualidade/validacoes/03-saude-e-exercicios` (só README). |
| **Specs desatualizadas** | Não existem: `especificacao.py verificar` dá 185 erros, todos "spec faltando". Gerar agora deixaria ExecucaoTreino desatualizada de saída; gerar depois da mini rodada. |
| **L6. Decisões espalhadas** | Nenhuma DEC do registro de implementação fala do 03. As decisões do módulo estão nas rodadas r01 a r06 e no README do módulo. O lote abaixo vira DEC-022 em diante, e o gerador de specs as leva para cada spec (R9). |
| **L5. Integração longa** | 47 RFs, 5 capacidades. Pela DEC-021 (PR de plataforma acima de 150 arquivos se divide por capacidade), o 03 deve ir em PRs por capacidade (D7). |
| Texto velho nas telas | Os READMEs de BibliotecaExercicios, ExecucaoTreino e ResumoTreino estão aprovados, mas o corpo ainda diz "Rascunho: ainda não está pronto para revisão" e que os componentes de treino estão em `1-rascunho` (já estão aprovados). Corrigir junto com a mini rodada, porque mexe no hash da tela. |

Avisos da auditoria que não bloqueiam: 26 RFs que nenhum fluxo cita (objetivos, progresso, biblioteca e plano; D5) e 6 RFs sem uso via assistente (D6).

## 3. Lote de decisões antes do código

Uma recomendação por item. Cada decisão vira `DEC-NNN` no registro.

**D1. ExecucaoTreino e fluxo 02 × RF-SAU-EXECUCAO-004 (segundo plano).**
Recomendo **sincronizar o protótipo** (`/sincronizar-prototipo`): um estado `segundoPlano` com a Live Activity (iOS) e a notificação fixa (Android) mostrando exercício, série e contagem, e o aviso "só com a aba aberta" no web; o fluxo 02 ganha o passo. Reaprovação na mini rodada r07.
Alternativa: DEC dizendo que superfície do sistema operacional não se desenha no protótipo e é cobrada só por captura nos apps. Mais barato agora, mas repete o caso ConviteWeb: a auditoria cobra uma tela que o protótipo não tem.

**D2. Divergências de texto requisito × protótipo.** Recomendo resolver todas na mesma mini rodada r07:

| RF | Requisito diz | Protótipo | Recomendação |
|---|---|---|---|
| RF-SAU-EXERCICIO-001, -004 | "Criar exercício personalizado", "Duplicar como personalizado" | "Criar exercício da família", "Novo exercício da família"; não há "Duplicar" | Adotar "da família" nos RFs (o RF-SAU-EXERCICIO-003 já usa "Da família") e desenhar "Duplicar como exercício da família" no menu do exercício do catálogo |
| RF-SAU-TREINO-001, -003 | Estado vazio "Nenhum treino ainda" e botão "Novo treino" | Só "Criar plano"; não há estado vazio de treinos | Desenhar o estado vazio e o botão no TreinosPlano |
| RF-SAU-EXECUCAO-001 | "Treino livre"; "Continuar a sessão" / "Descartar e começar outra" | Não há treino livre; o estado `retomar` usa textos diferentes | Desenhar o treino livre e alinhar os textos do `retomar` ao RF |
| RF-SAU-PROGRESSO-002 | "Registre mais valores para ver a evolução" | Ausente | Desenhar o gráfico com um valor só |
| RF-SAU-TREINO-010 | "Ciclo de 8 dias · 6 treinos, 2 folgas", "Folga sugerida" | Ciclo aparece, sem esse resumo | Conferir na r07; desenhar o resumo do ciclo |
| RF-SAU-TREINO-011, -013 | "Aplicar às séries seguintes", "Desfazer superset" | Há "Aplicar" e "Desfazer", com outro texto | Conferir na r07 e alinhar |

Não abri cada estado do protótipo na tela: a comparação é por texto. As frases com nome de pessoa, exercício ou número (por exemplo "45% concluído", "Concluir com 18 de 21 séries?") tratei como dado de exemplo.

**D3. Tela por plataforma.** Recomendo criar a configuração da auditoria do 03 com todas as 7 telas nas três plataformas, exceto o estado `segundoPlano`, só em Android e iOS (ADR-0039 tira o web da execução em segundo plano). Entrada em `telas_por_plataforma` com DEC.

**D4. Dependência do módulo 01** (RF-SAU-EXECUCAO-010, -OBJETIVO-007, -PROGRESSO-006, -TREINO-008: dependente e permissões). Recomendo **não adiar**: o módulo 01 está na `main` com as regras de permissão. A DEC só registra que a dependência está satisfeita. Os estados de treino da tela InicioDependente continuam no módulo 07 (DEC-020) e não entram no 03.

**D5. 26 RFs sem fluxo.** Recomendo aceitar com DEC: são jornadas de uma tela só (objetivos, progresso, biblioteca, plano), e as telas já cobrem os estados. Desenhar fluxos novos atrasaria o módulo sem achar divergência nova.

**D6. 6 RFs sem uso via assistente** (RF-SAU-EXECUCAO-003, -004, -005, -006, -010 e RF-SAU-TREINO-009). Recomendo confirmar como "só interface": controle de série, descanso e troca de exercício durante o treino não fazem sentido pelo assistente.

**D7. Ordem e corte dos PRs.** Recomendo implementar por capacidade, com um PR por capacidade e plataforma quando passar do teto: exercícios → treinos (plano) → execução → objetivos → progresso. A execução depende de exercícios e treinos; objetivos e progresso dependem só do catálogo de medidas.

## 4. Trabalho mecânico (sem decisão), na ordem

1. Mini rodada r07 com D1 e D2 (protótipos e textos), incluindo a correção do texto "Rascunho" nos três READMEs de tela. Ela reabre o que mudar (`revisao_requisitos.py reabrir`, `--propagar` só com o seu ok).
2. Configuração da auditoria do 03: `config.json` (D3) e `roteiro-de-captura.json` com cada tela de cada RF em cada plataforma. Isso zera os 153 itens do pré-voo.
3. Textos do módulo no catálogo, em pt-BR e en-US (cerca de 130 frases de interface, menos os dados de exemplo).
4. `especificacao.py gerar 03-saude-e-exercicios` depois da r07, com as DECs do lote nas specs.
5. Registro de validação do 03 em `06-qualidade/validacoes`.
6. Rodar o pré-voo de novo: a meta é zero item "para decidir".

## 5. Comandos e números

| Comando | Resultado |
|---|---|
| `auditoria_dev.py pre-voo 03-saude-e-exercicios` | 157 para decidir (153 sem roteiro, 4 dependências de módulo), 179 para conferir (132 fora do catálogo, 47 fora dos protótipos), 0 "RF cita tela que não cita o RF" |
| `revisao_requisitos.py auditar 03-saude-e-exercicios` | 47/47 prontos, 0 bloqueios; 2 telas a atualizar (ExecucaoTreino e fluxo 02, por RF-SAU-EXECUCAO-004); 32 avisos (26 sem fluxo, 6 sem assistente) |
| `especificacao.py verificar 03-saude-e-exercicios` | 185 erros, todos "spec faltando" |
