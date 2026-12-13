---
id: GOV-DIVERGENCIAS
status: proposto
deriva_de: [08-governanca/atas-e-decisoes/2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md, 08-governanca/atas-e-decisoes/2026-12-11-prontidao-modulo-03.md, .claude/skills/sincronizar-prototipo/SKILL.md]
afeta: [08-governanca/backlog, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md, 01-requisitos-funcionais, 05-design, 01-requisitos-funcionais/_artefatos/catalogo-de-textos]
atualizado: 2026-12-12
---

# Registro de divergências

Este é o registro mestre das **divergências entre artefatos já aprovados**: o requisito (história, cenário, regra), o protótipo (tela, estado, fluxo), o catálogo de textos, a configuração da auditoria e o código. Cada divergência recebe um ID `DIV-NNN` no momento em que é achada, seja pelo `auditoria_dev.py pre-voo`, pela `/sincronizar-prototipo`, por uma auditoria, por uma thread de plataforma ou numa revisão. Ela fica aqui até a correção ser feita **na casa do artefato**.

Origem: achado L3 da [revisão do vai e volta](../atas-e-decisoes/2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md). Três divergências do módulo 01 apareceram no fim, uma por vez, e não havia um lugar para cadastrá-las quando foram achadas.

## O que entra e o que não entra

| Entra | Não entra |
|---|---|
| Dois artefatos aprovados dizem coisas diferentes: o texto do RF contra o do protótipo, o cenário sem estado na tela, a tela mais antiga que o RF, a tela cobrada numa plataforma onde não existe, o texto do protótipo fora do catálogo, os protótipos irmãos que se contradizem | Pergunta sem resposta em nenhum artefato: vai para [`perguntas-em-aberto.md`](perguntas-em-aberto.md) (`PQ-NNN`) |
| Diferença entre o código e o protótipo que só se resolve mudando o protótipo ou o RF | Ajuste de código para seguir o protótipo: é trabalho normal da spec |
| | Decisão adiada de propósito: vai para [`decisoes-adiadas.md`](../../09-memoria-multi-sessao/decisoes-adiadas.md) (`ADI-NNN`) |

## Ciclo de vida

`aberta` → `decidida` (o responsável escolheu o lado; vira `DEC-NNN` no [registro de decisões](../atas-e-decisoes/decisoes-de-implementacao.md)) → `corrigida` (a mudança foi feita na casa do artefato e reaprovada na rodada indicada) → `fechada` (o pré-voo ou a auditoria não acusa mais).

**Classe da correção** (`AGENTS.md`, seção 7, regra 21; `DEC-054`). Na coluna "Decisão", `sem decisão (mecânico: <o que já decide>)` marca a correção **mecânica**: um artefato aprovado já escolhe o lado, a thread dona corrige, mantém a aprovação com `revisao_requisitos.py recarimbar` e a linha vai direto de `aberta` a `corrigida`, sem rodada. Qualquer outra divergência é **decisão**: passa por `decidida`, com `DEC-NNN`.

Também existe o estado `aceita`: a divergência fica como está, por decisão (`DEC-NNN`), e a configuração da auditoria registra a exceção (`telas_por_plataforma`, `adiamentos` ou `excecoes_aderencia`).

Regras:

- **Uma linha por divergência**, com as duas pontas citadas pelo caminho ou pelo ID. Não copie o conteúdo.
- O **lado padrão** segue a DEC-003: quando o RF aprovado é mais novo que o protótipo aprovado, quem muda é o protótipo. Mudar o RF pede decisão.
- A correção é feita na casa do artefato (protótipo, RF, catálogo ou configuração), nunca só aqui nem só no código (`AGENTS.md`, seção 4, "Fluxo de retorno").
- Quem acha uma divergência a cadastra no mesmo turno. Antes de implementar um módulo, todas as divergências `aberta` dele vão para o lote único de decisões do pré-voo (`AGENTS.md`, regra 19). `auditoria_dev.py pronto <modulo>` não passa com linha `aberta` ou `decidida` na seção do módulo (regra 20).

## Colunas

| Coluna | Conteúdo |
|---|---|
| ID | `DIV-NNN`, sequencial no projeto |
| Módulo | Pasta de `01-requisitos-funcionais` |
| Tipo | `texto`, `estado ausente`, `tela desatualizada`, `plataforma`, `catálogo`, `irmãos` ou `código` |
| Ponta A / Ponta B | Os dois artefatos que divergem (RF, tela e estado, chave do catálogo, configuração) |
| Achada em | Data e fonte (`pre-voo`, auditoria, thread) |
| Estado | `aberta`, `decidida`, `corrigida`, `fechada` ou `aceita` |
| Decisão | `DEC-NNN`, ou o item da rodada de decisões enquanto não houver DEC |
| Correção | Rodada de reaprovação ou PR que corrigiu |

## Módulo 03 — saúde e exercícios

Achadas no pré-voo de 2026-12-11 ([relatório](../atas-e-decisoes/2026-12-11-prontidao-modulo-03.md)). Decididas em 2026-12-12 na [rodada de decisões do módulo 03](../atas-e-decisoes/2026-12-11-decisoes-modulo-03/revisao.html).

| ID | Tipo | Ponta A | Ponta B | Achada em | Estado | Decisão | Correção |
|---|---|---|---|---|---|---|---|
| DIV-001 | tela desatualizada | RF-SAU-EXECUCAO-004, segundo plano (aprovado na r03) | Tela ExecucaoTreino e fluxo 02-fazer-treino-guiado (aprovados na r02), sem o estado | 2026-12-11, pre-voo e auditar | fechada | DEC-024 | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-002 | texto | RF-SAU-EXERCICIO-001 e -004: "exercício personalizado", "Duplicar como personalizado" | BibliotecaExercicios: "exercício da família", sem "Duplicar"; RF-SAU-EXERCICIO-003 usa "Da família" | 2026-12-11, pre-voo | fechada | DEC-025 | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-003 | estado ausente | RF-SAU-TREINO-001 e -003: "Nenhum treino ainda", "Novo treino" | TreinosPlano: só "Criar plano", sem estado vazio | 2026-12-11, pre-voo | fechada | DEC-025 | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-004 | estado ausente | RF-SAU-EXECUCAO-001: "Treino livre", "Continuar a sessão", "Descartar e começar outra" | ExecucaoTreino: sem treino livre; estado `retomar` com outro texto | 2026-12-11, pre-voo | fechada | DEC-025 | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-005 | estado ausente | RF-SAU-PROGRESSO-002: "Registre mais valores para ver a evolução" | Progresso: sem o estado | 2026-12-11, pre-voo | fechada | DEC-025 | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-006 | texto | RF-SAU-TREINO-010: "Ciclo de 8 dias · 6 treinos, 2 folgas", "Folga sugerida" | TreinosPlano: ciclo sem o resumo | 2026-12-11, pre-voo | fechada | DEC-025 | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-007 | texto | RF-SAU-TREINO-011 e -013: "Aplicar às séries seguintes", "Desfazer superset" | TreinosPlano: "Aplicar" e "Desfazer" com outro texto | 2026-12-11, pre-voo | fechada | DEC-025 | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |
| DIV-008 | catálogo | Cenários do módulo 03 (132 frases) | Catálogo de textos: nenhuma chave do módulo, nem pt-BR nem en-US | 2026-12-11, pre-voo | aberta | sem decisão (mecânico) | passo 3 do relatório |
| DIV-009 | plataforma | RFs do 03 × Android, iOS e web (153 itens) | Sem configuração nem roteiro de captura do 03 | 2026-12-11, pre-voo | fechada | DEC-026 | `config.json` e `roteiro-de-captura.json` em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios` (75 itens; pre-voo: 0 telas sem roteiro) |
| DIV-010 | texto | READMEs de BibliotecaExercicios, ExecucaoTreino e ResumoTreino: "Rascunho" | Status `aprovado` das mesmas telas | 2026-12-11, leitura | fechada | sem decisão (mecânico) | rodada r07 (`10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-11-r07`), reaprovada por Guilherme em 2026-12-12 (r07 e r08) |

## Módulo 02 — alimentação

Os números DIV-016 a DIV-076 pertencem ao módulo 03 (branch de implementação); as divergências novas daqui começam em DIV-077.

Achadas em 2026-12-12 no pré-voo e na leitura da revisão do módulo com referência no Lifesum (`98-prompt/2026-12-12-001-alimentacao-lifesum.md`).

| ID | Tipo | Ponta A | Ponta B | Achada em | Estado | Decisão | Correção |
|---|---|---|---|---|---|---|---|
| DIV-011 | texto | `RN-INI-RESUMO-003` (aprovada): "Lanche da tarde" e "Lanche da noite" | `RN-ALI-CARDAPIO-003` e README do 02: "lanche" | 2026-12-12, leitura | corrigida | sem decisão (mecânico: o 07-inicio é a casa dos nomes das refeições) | `RN-ALI-CARDAPIO-003` e história do cardápio passam a "lanche da tarde"; reaprovar na próxima rodada do 02 |
| DIV-013 | catálogo | Cenários do módulo 02 (175 frases no `pronto`) e textos dos 7 protótipos (397 fora do catálogo) | Catálogo de textos: sem chaves do módulo | 2026-12-12, pre-voo | corrigida | sem decisão (mecânico: DEC-054; o catálogo passa a ter o texto das telas aprovadas) | 322 chaves pt-BR e en-US nos grupos `nutrition`, `addFood`, `foods`, `diary`, `targets`, `restrictions`, `recipes` e `menu`; arquivos dos apps gerados. As 20 frases de cenário cuja redação difere da tela ficaram na DIV-081 |
| DIV-014 | navegação | `RN-APP-NAV-008` (aprovada): Alimentação → Cardápio · Receitas · Alimentos | Diário alimentar novo (`RF-ALI-DIARIO-*`) e as telas do 02 com a seção "Diário" | 2026-12-12, design | corrigida | ALI-P-35 (aprovada na r01 do 02, 2026-12-12) | Aplicado nas telas do 02 e, em 2026-12-13 (DEC-059), no 00-compartilhado: `RN-APP-NAV-008`, o cenário "Seções de Alimentação" do `RF-APP-NAV-007` e o estado `secoesAlimentacao` da NavegacaoPrincipal. Reaprovado na rodada `2026-12-12-r08` do 00 (2026-12-13) |
| DIV-077 | registro | `estado.json` do 02: hash das 25 perguntas aprovadas na r01 (ALI-P-02 a ALI-P-35), tirado da sugestão | README do 02: as mesmas linhas, agora com "Decidido em 2026-12-12 (revisão r01)" na frente; ALI-P-06 com o adiamento decidido na r02 | 2026-12-12, `pronto` | corrigida | sem decisão (mecânico: DEC-054; o texto só registra a decisão que o responsável já deu) | `recarimbar`, [`correcoes-mecanicas.md`](../../10-revisoes-de-requisitos/02-alimentacao/correcoes-mecanicas.md) |
| DIV-078 | tela desatualizada | `RF-ALI-DIARIO-003`, `-005`, `-014` (r03): "Cadastrar" na busca, receita na lista com "+", resumo compacto; telas AdicionarAlimento (`cadastrar`) e Diario (`maisAcoes`) aprovadas na r03 | Fluxo `01-registrar-no-diario` (r02), sem esses passos; fluxo `03-meta-restricoes-e-catalogo` (r02), conferido e sem mudança | 2026-12-12, `pronto` | corrigida | sem decisão (mecânico: DEC-003, vale o RF aprovado) | fluxo 01 atualizado; `recarimbar` dos dois fluxos |
| DIV-079 | protótipos irmãos | Regras aprovadas do 02: `RN-ALI-DIARIO-002`, `-003`, `RN-ALI-CARDAPIO-002`, `-004`, `-005`, `RN-ALI-RESTRICAO-004`, `RN-ALI-RECEITA-004`, `-006`, `RN-ALI-MACRO-012`; `RF-ALI-RECEITA-005` C02; artefatos de categorias, alérgenos e restrições | Protótipos Diario, Cardapio, Receitas, MetaNutricional, Alimentos, Restricoes e AdicionarAlimento: valores de exemplo que não fechavam entre estados e telas (metas 250/140/70 contra 248/138/73, totais, cobertura da Lia sem meta, porções), textos que contrariavam a regra (cardápio aprovado "volta a rascunho", exclusão de receita com "Abrir cardápio", porção vegetariana trocada), id de regra à mostra em duas notas e nomes diferentes dos artefatos ("Laticínios", "Cereais e pães", "Castanhas") | 2026-12-13, dados de exemplo | corrigida | sem decisão (mecânico: DEC-054; a regra e o artefato aprovados decidem) | protótipos corrigidos; `recarimbar` das 7 telas, [`correcoes-mecanicas.md`](../../10-revisoes-de-requisitos/02-alimentacao/correcoes-mecanicas.md) |
| DIV-080 | contrato | Telas aprovadas do 02 e `RN-ALI-RECEITA-002` (tempo de preparo): mostram medida e base do registro, macros na busca, porções e alérgenos da receita, quem cadastrou | Contrato `nutrition` (proposto): 7 consultas e 2 comandos sem esses campos | 2026-12-13, dados de exemplo | corrigida | sem decisão (mecânico: DEC-054; campos opcionais e aditivos num contrato ainda `proposto`) | 9 schemas em `codigo/contratos/nutrition`; catálogo legível atualizado |
| DIV-081 | texto | 20 frases entre aspas nos cenários dos RFs do 02 (ex.: "Nenhum alimento encontrado", "Produto não encontrado", "Replicar cardápio", "Sem restrição de dieta", "Nutrientes do dia") | Telas aprovadas e catálogo: outra redação para o mesmo ponto ("Nada encontrado para “{text}”", "Não encontramos o código {code}", "Repetir uma semana", "Sem dieta específica", "Nutrientes de hoje") | 2026-12-13, `pronto` | corrigida | DEC-060 (vale a redação da tela) | 16 frases ajustadas nos cenários de 14 RFs; "Marque ao menos uma refeição" entrou no catálogo; a tela MetaNutricional ganhou "Ajustar" na meta sugerida e o Diario a marca "Planejado" no dia futuro, que os RFs pedem e as telas não tinham (DEC-003). Reaprovado na rodada `2026-12-12-r07` do 02 (2026-12-13). "Prot. 98%" ficou na DIV-082 |
| DIV-082 | cenário sem estado | `RF-ALI-CARDAPIO-003` e `RN-ALI-CARDAPIO-005`: cobertura **por macro** ("Prot. 98%"), atendido entre 90% e 110% | Tela Cardapio: uma cobertura só por membro ("97% da meta") | 2026-12-13, `pronto` | corrigida | sem decisão (mecânico: DEC-003, vale o RF aprovado; seguido com o responsável ausente, DEC-061) | A tela ganhou a linha "Prot. · Carb. · Gord." abaixo de cada membro, com os valores calculados dos dados de exemplo; 3 chaves no catálogo; `recarimbar` |

## Módulo 04 — assistente

| ID | Tipo | Ponta A | Ponta B | Achada em | Estado | Decisão | Correção |
|---|---|---|---|---|---|---|---|
| DIV-088 | tela desatualizada | `RF-IA-LIMITES-013`: a linha escrita pela ferramenta mudou de "Avaliação do assistente: C04, C08" para "Comportamento do modelo, observado em uso: C04, C08" (ADR-0053 reescrito a pedido do responsável na r01); história e cenários iguais | Tela AcoesDoAssistente, aprovada na r01 com a versão anterior do RF | 2026-12-13, `pronto` | corrigida | sem decisão (mecânico: DEC-003, vale o RF aprovado; o RF foi aprovado na r02 já com a linha nova) | Nada muda na tela; `recarimbar` da tela para a versão aprovada do RF |

## Módulos 01 e 03 — regras decididas na revisão do 02

Achadas e decididas na revisão do módulo 02, que já as aplica. O que falta é o texto das regras nos módulos 01 e 03, com reaprovação e revalidação do código entregue (`DEC-059`); por isso não seguram o código do 02 (`DEC-061`) e ficam aqui até a thread própria.

| ID | Tipo | Ponta A | Ponta B | Achada em | Estado | Decisão | Correção |
|---|---|---|---|---|---|---|---|
| DIV-012 | regra | `RN-IDF-MEMBRO-009` (aprovada): o app não coleta data de nascimento | `RF-SAU-PROGRESSO-008` (aprovado) pede sexo e idade; a nova `RN-ALI-MACRO-015` também | 2026-12-12, leitura | decidida | ALI-P-25 (aprovada na r01 do 02, 2026-12-12) | Falta aplicar no 01 e no 03, com reaprovação da regra: "perfil de saúde" opcional no 03 e `RN-IDF-MEMBRO-009` como "não coleta no cadastro". Não segura o código do 02 (DEC-061): o 02 já aplica a regra; o que falta é o texto dos módulos 01 e 03, em thread própria |
| DIV-015 | regra | `PQ-025` e `IDF-P-07` (módulo 01, aprovado): responsáveis pelos dependentes são os administradores; regras de dependente do módulo 03 (aprovado) | Feedback do responsável na revisão r01 do 02 (2026-12-12): qualquer membro adulto da família gerencia os dependentes, não só o administrador; `PQ-214` respondida | 2026-12-12, revisão | decidida | decidido pelo responsável (ata `2026-12-12-revisao-r01-alimentacao`) | Já aplicado no módulo 02. Alinhar `RN-IDF-MEMBRO-*`, a matriz `RN-IDF-MEMBRO-012`, o README do 01 e as regras de dependente do 03 na próxima rodada de cada um. Não segura o código do 02 (DEC-061): o 02 já aplica a regra; o que falta é o texto dos módulos 01 e 03, em thread própria |

## Histórico: módulo 01

As três divergências da rodada final do módulo 01 foram achadas antes deste registro existir. Ficam aqui para referência, já decididas.

| ID | Tipo | Ponta A | Ponta B | Estado | Decisão |
|---|---|---|---|---|---|
| DIV-H01 | plataforma | ConviteWeb, `afeta: [app-android, app-ios, web-app]` | A tela é uma página da landing; não existe versão nativa | decidida | DEC-019 |
| DIV-H02 | irmãos | InicioDependente no módulo 01 | Estados com conteúdo dos módulos 02, 03 e 07 | decidida | DEC-020 |
| DIV-H03 | texto | RF-IDF-CONVITE-011: "Ir para o início do app" | ConviteWeb: "Conhecer o My Family Pal" | decidida | rodada r09 do RF-IDF-CONVITE-011 |
