---
id: GOV-ATA-2026-12-12-REVISAO-02-PACOTE
status: proposto
deriva_de: [08-governanca/atas-e-decisoes/2026-12-12-vai-e-volta-modulo-03-e-pacote-de-implementacao.md, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md, 06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/prontidao.json, 06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/auditoria-prototipo.json]
afeta: [01-requisitos-funcionais/02-alimentacao, 05-design/telas/3-aprovado/alimentacao, 01-requisitos-funcionais/_artefatos, 06-qualidade/auditorias-de-desenvolvimento/02-alimentacao, 11-especificacoes]
atualizado: 2026-12-12
---

# Revisão do módulo 02 (alimentação) com o pacote de implementação

Revisão pedida pelo responsável em 2026-12-12, depois de implementadas as mudanças da [análise do vai e volta do módulo 03](2026-12-12-vai-e-volta-modulo-03-e-pacote-de-implementacao.md). Os números vêm de dois comandos novos, rodados na `main` (`3db8ab32`) mais as ferramentas desta branch: `auditar-prototipo.cjs 02-alimentacao` e `auditoria_dev.py pronto 02-alimentacao`. Nada do módulo 02 foi alterado: requisitos, protótipos, catálogo e contrato estão como a aprovação os deixou.

## 1. Resumo

O módulo 02 está aprovado como requisito, mas **não está pronto para o código**: o comando `pronto` acusa 24 bloqueios em 7 das 8 seções. É o resultado esperado para um módulo que acabou de ser aprovado, e é exatamente o que a regra nova evita descobrir durante o código.

A boa notícia é a seção que mais custou no módulo 03: **os protótipos do 02 passaram limpos** na auditoria do gabarito. Em 324 renderizações (7 telas, 81 estados, 4 tamanhos) não há controle nativo do navegador, ícone de tamanho zero, vazamento, classe inexistente nem estado que não desenha. A mesma ferramenta, nos protótipos do 03 como estavam quando o módulo foi declarado pronto, acha 7 bloqueios em 6 das 7 telas.

O que falta no 02 é o resto do pacote, e quase tudo é trabalho de preparação, não decisão sua:

| O que falta | Tamanho | Precisa de você? |
|---|---|---|
| Catálogo de textos do módulo | 448 textos distintos nos protótipos sem chave; 175 frases de cenário | Não |
| Dados de exemplo no formato do contrato | 11 consultas sem resposta de exemplo | Só se o contrato não tiver um campo que a tela mostra |
| Roteiro de captura com a matriz | 186 cenários e 81 estados a ligar | Não |
| Configuração da auditoria e tabela do que é nativo | 1 arquivo | Sim, a tabela (um lote) |
| Specs | gerar | Não |
| Dois fluxos anteriores à r03 | 6 pares fluxo × RF | Não (correção mecânica) |
| 25 perguntas com o texto alterado depois da r01 | conferir | Provavelmente não (ver 2.1) |
| 4 divergências abertas no registro | atualizar ou decidir | Uma, talvez (DIV-015) |

## 2. Resultado por seção do comando `pronto`

| Seção | Resultado | Bloqueios |
|---|---|---|
| Requisitos aprovados e sem mudança depois | falha | 2 |
| Protótipos: auditoria do gabarito | **passa** | 0 |
| Catálogo de textos completo | falha | 3 |
| Matriz cenário → estado → item do roteiro | falha | 11 |
| Dados de exemplo válidos contra o contrato | falha | 1 |
| Specs geradas e verificadas | falha | 1 |
| Configuração da auditoria | falha | 2 |
| Nenhuma divergência aberta | falha | 4 |

### 2.1 Requisitos

Os 71 RFs estão prontos. Dois pontos ficaram para trás da aprovação:

- **Seis pares fluxo × RF.** Os fluxos `01-registrar-no-diario` e `03-meta-restricoes-e-catalogo` foram aprovados na r02; os RFs `RF-ALI-DIARIO-001`, `-003`, `-005`, `-014`, `RF-ALI-ALIMENTO-012` e `RF-ALI-MACRO-006` mudaram na r03. O fluxo precisa acompanhar o RF. Pela DEC-003 quem muda é o desenho, então é correção mecânica: a thread dona atualiza os dois fluxos e mantém a aprovação com `recarimbar`, sem rodada.
- **25 perguntas em aberto (ALI-P-02 a ALI-P-35) aprovadas na r01 e com o conteúdo diferente hoje.** O texto de cada linha passou a começar com "Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão", ou seja, o próprio registro da decisão mudou a linha. Minha leitura é que não há decisão nova aqui e que falta só migrar o hash (`revisao_requisitos.py rebasear`), mas não comparei as 25 linhas uma a uma. Pergunta não aceita `recarimbar`, de propósito.

### 2.2 Protótipos

| Tela | Estados | Renderizações | Bloqueios | Textos no catálogo | Dados reconhecidos | Textos fora |
|---|---|---|---|---|---|---|
| AdicionarAlimento | 16 | 64 | 0 | 11 | 25 | 100 |
| Alimentos | 11 | 44 | 0 | 18 | 36 | 68 |
| Cardapio | 13 | 52 | 0 | 15 | 23 | 80 |
| Diario | 17 | 68 | 0 | 14 | 69 | 135 |
| MetaNutricional | 10 | 40 | 0 | 12 | 19 | 52 |
| Receitas | 9 | 36 | 0 | 18 | 20 | 65 |
| Restricoes | 5 | 20 | 0 | 10 | 17 | 17 |
| **Total** | **81** | **324** | **0** | **98** | **209** | **517** |

Para comparar, os protótipos do módulo 03 como estavam antes do código, na mesma ferramenta (35 segundos):

| Tela do 03 | Achado | Quando o 03 descobriu |
|---|---|---|
| AvaliacaoCorporal, Objetivos, Progresso (2 lugares) | campo de data nativo do navegador | depois da r11, pelo iOS (DIV-073) |
| TreinosPlano | rádio nativo em "copiar" | depois da r11, pelo iOS (DIV-066) |
| BibliotecaExercicios | caixa de seleção nativa na lista | não consta no registro de divergências |
| ExecucaoTreino | classe `mfp-step-progress__step--pending`, que não existe no design system | não consta no registro de divergências |

O que a auditoria do protótipo **não** vê, e segue no backlog: o mesmo dado com valores diferentes entre duas telas (BKL-035) e o tema escuro.

### 2.3 Textos

O catálogo tem hoje cinco chaves de cada área do módulo (`foods`, `recipes`, `menu`), que são só os títulos. Dos textos visíveis nos protótipos, 98 já são chave e 517 não vêm do catálogo nem de um arquivo de dados (448 distintos; 50 se repetem em mais de uma tela). Desses 448, 128 têm número ("1 copo · 150 g · 135 kcal", "97% da meta") e devem ser dado de exemplo, não rótulo. Os outros cerca de 320 são candidatos a chave: "Buscar alimento ou receita", "Calorias rápidas", "Ajustar meta", "Dentro da faixa".

O pré-voo acusa ainda 175 frases de cenário sem chave. É a divergência DIV-013, aberta desde a aprovação.

No módulo 03 o catálogo foi de 371 para 903 textos **durante** o código, com seis divergências de texto só na sincronização. Aqui a lista inteira já está em `auditoria-prototipo.json` (`textos_fora`, por tela e estado), pronta para virar chave antes do primeiro commit de código.

### 2.4 Matriz cenário → estado → roteiro

O módulo não tem roteiro de captura. São 186 cenários em 66 RFs com tela, e 81 estados de protótipo. Cada cenário precisa apontar para um estado (ou ser declarado sem estado visual, com motivo), e cada estado precisa de um item no roteiro. No 03, "estado ausente" foram 10 das 66 divergências, todas achadas tarde.

### 2.5 Dados de exemplo

Não existe `dados-de-exemplo/02-alimentacao.json`. O contrato `nutrition` tem 11 consultas citadas por RF com tela e nenhuma tem resposta de exemplo. Hoje cada protótipo carrega os próprios valores: são cerca de 340 valores soltos (209 que a ferramenta reconheceu como dado e os 128 textos com número).

Este é o passo com mais chance de achar problema real. Escrever a resposta de `GetFoodDiary` com os valores que o protótipo do Diário mostra, e validá-la contra o schema, mostra antes do código se o serviço devolve tudo o que a tela desenha. No 03 isso apareceu como três divergências de contrato e onze de dados de exemplo.

### 2.6 Specs e configuração

`11-especificacoes/02-alimentacao` não existe (um comando gera). A auditoria do módulo não tem `config.json`: faltam as suítes, a pasta do contrato, os destinos do catálogo e a tabela `nativos`.

A tabela `nativos` é a decisão que peço a você num lote, antes do código. Pelos rótulos dos protótipos, os candidatos do 02 são o leitor de código de barras (câmera do sistema) e a navegação entre dias do Diário. A thread dona confirma a lista lendo as telas.

### 2.7 Divergências

| ID | O que o registro diz | O que vi |
|---|---|---|
| DIV-012 | aberta, pendente de ALI-P-25 (data de nascimento) | ALI-P-25 foi aprovada na r01. Falta conferir a correção e atualizar a linha |
| DIV-013 | aberta, mecânica: catálogo sem chaves do módulo | Confirmada (seção 2.3) |
| DIV-014 | aberta, pendente de ALI-P-35 (seção "Diário" na navegação) | ALI-P-35 foi aprovada na r01. A regra `RN-APP-NAV-008` é do 00-compartilhado: falta conferir se mudou lá |
| DIV-015 | aberta, decidida por você na r01 (qualquer adulto gerencia dependentes) | Aplicada no 02. Falta alinhar as regras do 01 e do 03, o que mexe em módulos aprovados |

## 3. Ordem sugerida para fechar o pacote do 02

Uma thread só, dona dos protótipos do módulo, sem código de plataforma em paralelo:

1. Arrumar a casa: migrar o hash das 25 perguntas, atualizar os dois fluxos (mecânica) e resolver as quatro linhas do registro de divergências.
2. Criar a `config.json` da auditoria e trazer a você, num lote, a tabela do que é nativo e o que mais o pré-voo pedir.
3. Escrever os dados de exemplo do módulo no formato do contrato. Se o contrato não cobrir o que a tela mostra, isso vira divergência agora.
4. Criar as chaves do catálogo a partir de `textos_fora` e das 175 frases de cenário.
5. Escrever o roteiro com `criterios` em cada item, cobrindo os 186 cenários e os 81 estados.
6. Gerar as specs.
7. Rodar `pronto 02-alimentacao --carimbar`. Só então abrir o código, com o web na frente (regra 22).

## 4. O que mudou nas ferramentas e regras

| Mudança | Onde | Decisão |
|---|---|---|
| Auditoria do protótipo (estado × tamanho, sobe o próprio servidor) | `auditar-prototipo.cjs` | DEC-053 |
| Comando `pronto` e carimbo do pacote | `auditoria_dev.py pronto`, `pacote.json` | DEC-053 |
| Matriz cenário → estado → roteiro e dados de exemplo validados contra o contrato | dentro do `pronto` | DEC-053 |
| Correção mecânica sem rodada | `revisao_requisitos.py recarimbar`, `correcoes-mecanicas.md` | DEC-054 |
| Input alterado depois do carimbo precisa de classe; o portão G0 bloqueia sem ela | `auditoria_dev.py pacote`, `gate` | DEC-054 |
| O web abre caminho em cada capacidade | `AGENTS.md`, regra 22 | DEC-055 |
| Exceção de aderência por regra; tabela `nativos` | `auditoria_dev.py`, `config.json` | DEC-056 |
| Regras 20 a 22, skills `/implementar-rf` e `/sincronizar-prototipo`, README da auditoria, registro de divergências | documentação | DEC-053 a 056 |

Ficou no backlog, sem implementar: os protótipos lerem o arquivo de dados em vez de carregar valores próprios (BKL-033), um emulador e uma porta por thread (BKL-034) e as checagens entre telas irmãs (BKL-035).

## 5. Limites desta revisão

- Os testes dos comandos novos foram feitos à mão no módulo 02 (pacote com mudança sem classe, classe recusada sem DEC, `recarimbar` simulado e aplicado, exceção com e sem regra, resposta inválida contra o contrato) e desfeitos. Não há suíte automática para as ferramentas.
- A separação entre rótulo e dado nos textos é uma heurística: sem o arquivo de dados do módulo, nomes de alimentos e receitas contam como "fora". O número 517 cai quando o arquivo existir.
- "Estado igual ao padrão" é conferido só no tamanho `compact`, e o tema escuro não é renderizado.
- A leitura das 25 perguntas e das divergências DIV-012 e DIV-014 é inferência a partir do estado da revisão, não conferência linha a linha.
- A exceção por regra e o bloqueio do portão por input sem classe ainda não rodaram num módulo com código em andamento.
