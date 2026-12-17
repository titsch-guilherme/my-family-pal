---
id: GOV-ATA-2026-12-12-VAI-E-VOLTA-03
status: aceito
deriva_de: [08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md, 08-governanca/atas-e-decisoes/2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md, 08-governanca/atas-e-decisoes/2026-12-11-prontidao-modulo-03.md, 08-governanca/backlog/divergencias.md, "branch claude/project-thread-22hh4j (649931e6)", "threads: Reduzir vai e volta na implementação; Revisar solução do vai e volta; Avaliar prontidão dos requisitos 03; Implementar o módulo 03 de treinos"]
afeta: [06-qualidade/auditorias-de-desenvolvimento/_ferramentas, 05-design/telas, 01-requisitos-funcionais/_artefatos, 10-revisoes-de-requisitos/_ferramentas, .claude/skills, AGENTS.md]
atualizado: 2026-12-12
---

# Por que o vai e volta continuou no módulo 03, e o pacote de implementação fechado

Análise pedida pelo responsável em 2026-12-12. Nada aqui é decisão: são um diagnóstico e uma proposta, com quatro decisões para ele na seção 7. Não alterei ferramenta, requisito, protótipo nem código.

## 1. Resumo

As travas criadas depois dos módulos 01 e 06 funcionaram para o que foram feitas: no módulo 03 não houve captura de origem errada, aprovação perdida em merge nem trabalho no lugar errado. O vai e volta do 03 veio de outro lugar, que elas não tocavam: **a qualidade dos inputs**.

O protótipo aprovado é o gabarito do portão de 95%, mas nada testa o gabarito antes do código. O primeiro leitor rigoroso do protótipo é o comparador de capturas, e ele só roda quando o app já existe. Por isso cada defeito do protótipo foi achado por um app, no momento mais caro, e voltou ao responsável como rodada de reaprovação.

A proposta é inverter isso: montar, antes do código, um **pacote de implementação fechado** por módulo (requisitos, protótipos, catálogo de textos, dados de exemplo, contrato, specs e configuração da auditoria), conferido por máquina, e só então abrir o código, com uma plataforma abrindo caminho. O módulo 02 está hoje no mesmo ponto em que o 03 estava quando foi declarado pronto, então é o lugar para aplicar.

## 2. O que aconteceu no módulo 03

O módulo foi declarado pronto em 2026-12-12 às 03:32 UTC (47 de 47 RFs, rodadas r07 e r08 aprovadas), e o código começou dois minutos depois. Vinte e duas horas depois, o iOS ainda estava fechando a aderência.

| Medida | Valor | Fonte |
|---|---|---|
| Divergências registradas antes do código (pré-voo) | 10 (DIV-001 a DIV-010) | `divergencias.md` |
| Divergências registradas depois de "pronto" | 66 (DIV-011 a DIV-076), 4 delas fechadas como não procedentes | `divergencias.md` na branch do 03 |
| Achadas por leitura, na sincronização da r09 | 26 | coluna "Achada em" |
| Achadas pelos apps ao comparar capturas | 40 (22 das plataformas depois da r09, 18 do iOS) | coluna "Achada em" |
| Rodadas de reaprovação durante o código | 4 (r09, r10, r11, r12) | `10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes` |
| Itens de decisão levados ao responsável | 22 (7 + 11 + 4) | `decisoes-do-responsavel.md` de cada rodada |
| Recomendações aceitas sem mudança | 22 de 22 | thread de implementação |
| Divergências resolvidas por regra já vigente (DEC-003 e regras 1 a 6), sem escolha nova | 50 de 66 | coluna "Decisão" |
| Espera entre publicar a rodada e registrá-la | 3 h 07 (r09), 2 h 12 (r11), 2 h 29 (r12) | horários da thread |
| Capturas esperadas | web 95 → 106; Android 178 → 304; iOS 504 → 680 | status da thread |
| Tamanho da branch | 281 commits, 920 arquivos | `git diff --shortstat main...` |

As 66 divergências por classe:

| Classe | Quantas | Exemplos |
|---|---|---|
| Dados de exemplo e protótipos irmãos que se contradizem | 22 | datas depois de "hoje"; lista que não bate com o filtro; "7 exercícios" depois de remover um; resumo que pula um exercício |
| Design system e layout do próprio protótipo | 14 | `input type=date` do navegador; rádio nativo; ícone com tamanho 0 × 0; caixa sem o ícone de check; grade que não cabe no `large` |
| Texto (RF contra protótipo ou catálogo) | 10 | "Outro" contra "Desempenho"; "Salvar" contra "Salvar registro" |
| Cenário do RF sem estado na tela | 10 | formulário do treino, plano semanal, trocar na hora, treino livre salvo como novo |
| Contrato do serviço | 3 | lista de avaliações; id do objetivo criado; datas de criação e edição |
| Regra ausente | 2 | resumo de músculos de um treino |
| Plataforma, catálogo e sem classe | 5 | rotas do roteiro; chave de texto usada de formas diferentes |

No 00-compartilhado o padrão foi parecido, com um agravante: cada reaprovação de protótipo derrubou as exceções de aderência já aceitas (DEC-035, refeitas na DEC-042 para 21 capturas), e o portão precisou ganhar conceitos novos no meio do caminho (`sem_estado_visual`, verificações adiadas). Li esse módulo pelo resumo da memória do projeto e pela nota do coordenador, não pela thread inteira.

## 3. Por que as travas anteriores não evitaram

**C1. O gabarito não é testado antes de ser usado.** O protótipo é HTML escrito à mão. O portão exige 95% de aderência a ele, mas a única ferramenta que o examina pixel a pixel é o `comparar-design.cjs`, que precisa de uma captura do app. Resultado: 40 das 66 divergências foram achadas pelos apps. Um caso concreto: os 7 campos `input type="date"` que a r12 trocou pelo DatePicker estavam na `main` no dia em que o módulo foi declarado pronto. Um `grep` os acharia; foram achados pelo iOS, na terceira rodada.

**C2. "Pronto" mede aprovação, não aptidão.** "47 de 47" quer dizer aprovado e sem mudança depois. O `pre-voo` confere quatro coisas: tela com item no roteiro, RF que cita tela que não o cita de volta, texto de cenário no catálogo e no protótipo, e dependência de outro módulo. Pelo menos 51 das 66 divergências estavam em classes que ele não olha (dados, irmãos, estados, design system, layout, contrato, regra). O próprio relatório de prontidão avisou que a comparação foi feita só pelo texto, sem abrir cada estado do protótipo.

**C3. O mesmo fato está escrito à mão em vários lugares.** Um texto vive no cenário do RF, no HTML de cada estado e no catálogo. Uma data ou uma contagem vive em cada estado de cada tela. Os protótipos do 03 não leem o arquivo de dados de exemplo (que hoje só tem a família do módulo 01): cada estado repete os valores. Manter isso coerente por leitura não escala para 7 telas, cerca de 15 estados cada, 4 tamanhos e 2 temas. Daí 32 das 66 serem cópias que divergiram (22 de dados e irmãos, 10 de texto).

**C4. Os inputs foram terminados dentro da thread de código, e tudo começou junto.** O catálogo de textos do 03 (458 textos) foi escrito em paralelo com o serviço e os três apps. As specs foram geradas nos primeiros minutos. Sem uma plataforma abrindo caminho, cada app redescobriu os defeitos do gabarito no próprio ritmo: web e Android levaram à r09, Android e iOS à r11, o iOS no tamanho `large` à r12. Depois da r11, os apps ainda acrescentaram 43 linhas ao catálogo. As três lacunas de contrato só apareceram quando o iOS montou as telas.

**C5. Toda correção de protótipo custa uma rodada, mesmo a mecânica.** Das 66, 50 foram resolvidas por uma regra que já valia (o RF vence, o catálogo vence, o componente aprovado vence). Mesmo assim esperaram rodada, e o `--propagar` pediu um ok explícito a cada vez. Os 22 itens de decisão foram aceitos como recomendados. Cada rodada custou de duas a três horas de espera.

**C6. A configuração da auditoria muda durante o código.** O roteiro cresceu de 75 para 86 itens e as capturas esperadas quase dobraram no Android. As exceções de aderência são presas ao hash do protótipo (`auditoria_dev.py`, função que confere `prototipo_hash`), então caem em toda reaprovação. O que é nativo em cada plataforma (seletor de data, folha, barras do sistema, Live Activity) foi decidido caso a caso. O emulador Android era um só para duas threads, e o web-app usa portas fixas.

**C7. As análises anteriores partiram dos sintomas dos módulos 01 e 06.** Aqueles sintomas eram sobretudo de operação (onde trabalhar, push, merge, origem da captura), e a resposta foi regra para o agente ler e portão no fim. A skill `/sincronizar-prototipo` até lista as conferências certas ("cenário sem tela", "protótipos irmãos", "dados de exemplo"), mas como leitura manual, sob o título "o que a ferramenta não vê". Na thread de prontidão, a r07 corrigiu só as 10 divergências que o pré-voo e a auditoria tinham achado.

O que funcionou e deve ficar: o registro de divergências (foi ele que permitiu esta contagem), o dono único dos protótipos, a prova de origem das capturas, o registro de decisões, o merge seguro e o lote do pré-voo.

## 4. A abordagem revista

Cinco princípios:

1. **Testar o gabarito antes de usá-lo.** O protótipo passa por uma auditoria própria, por máquina, antes de qualquer código.
2. **Um fato, um lugar.** Texto vem do catálogo, dado vem da fixture do módulo, valor calculado vem de uma regra.
3. **Pronto é um comando que passa**, não uma contagem de aprovações. Sem ele, a thread de código não começa.
4. **Inputs congelados durante o código.** O que precisar mudar entra por classe: correção mecânica ou decisão.
5. **Uma plataforma abre caminho.** As outras seguem com o gabarito já exercitado.

### 4.1 O pacote, input por input

| Input | O que muda | Conferência por máquina | Divergências do 03 nessa classe |
|---|---|---|---|
| **Requisitos** | Cada cenário declara o estado da tela que o mostra (tabela "cenário → estado" no README da tela), ou "sem estado visual" com motivo. Todo valor calculado que a tela mostra cita a RN que o define | Cenário sem estado e sem motivo bloqueia. Valor calculado sem RN bloqueia | 10 de estado ausente, 2 de regra ausente |
| **Protótipos** | Auditoria do protótipo: cada estado, nos 4 tamanhos e 2 temas, aberto no navegador sem app nenhum | Nenhum controle nativo visível (data, rádio, caixa, seletor); nenhum ícone ou elemento com tamanho zero; nada vazando da tela; só classes que existem no `mfp-components.css` | 14 de design system e layout |
| **Dados de exemplo** | Uma fixture por módulo (plano, treinos, sessões, objetivos, registros), escrita no formato das respostas do contrato. O protótipo lê a fixture em vez de repetir valores | Fixture válida contra o JSON Schema do contrato; invariantes (nenhuma data depois de "hoje"; contagem do rótulo igual aos itens; o mesmo ente com os mesmos valores em todos os estados e telas) | 22 de dados e irmãos |
| **Catálogo de textos** | Completo antes do código, escrito na preparação a partir dos RFs e dos protótipos. Congelado durante o código: o app não acrescenta chave em silêncio | Todo texto visível do protótipo resolve para uma entrada do catálogo; todo texto de cenário também. No G0, chave nova fora do pacote aparece como mudança a classificar | 10 de texto, 1 de catálogo, e as 43 linhas acrescentadas depois da r11 |
| **Contrato** | Como a fixture tem o formato das respostas, campo que a tela mostra e o contrato não tem falha na validação. Lista de conferência do consumidor: toda lista da tela tem consulta; todo comando que cria devolve o id; toda data mostrada existe na resposta | Validação da fixture; lista de conferência no pacote | 3 de contrato |
| **Specs** | Geradas depois que os itens acima passam, uma vez. Cada spec de tela traz os estados, a fatia da fixture e o que é nativo naquela plataforma | `especificacao.py verificar` | — |
| **Configuração da auditoria** | Roteiro fechado antes do código como matriz completa (estado × tamanho × plataforma), com os aparelhos. Tabela "o que é nativo" por componente e plataforma, dizendo como se compara (máscara ou só evidência). Exceção de aderência por regra (classe e região da tela), que sobrevive à reaprovação enquanto a diferença ficar na mesma região | Roteiro cobre todos os estados declarados; exceção revalidada sozinha | 2 de plataforma; as exceções refeitas do 00 |
| **Ambiente** | Um emulador e um simulador por thread (substituído em 2026-12-17: aparelhos por revezamento, sem emulador extra, `DEC-672`); portas do web-app por deslocamento | `verificar_ambiente.sh` | disputa do `emulator-5554`; portas 3000 e 3101 a 3109 |

Para o texto, a conferência reversa (texto visível → entrada do catálogo) dá quase todo o ganho sem reescrever protótipo. Para os dados, a conferência reversa não funciona, porque não dá para deduzir do HTML que dois números são o mesmo ente. Por isso a fixture é a única mudança que mexe na forma de escrever protótipos.

Na rodada de revisão, a página passa a mostrar uma folha de contato de cada estado nos 4 tamanhos, para o responsável aprovar também o `large`, que hoje só é visto de verdade quando o app é comparado.

### 4.2 Pronto é um comando

`auditoria_dev.py pronto <modulo>` (nome a confirmar) passa só quando: a auditoria do protótipo passa em todos os estados; a fixture é válida e as invariantes fecham; o catálogo cobre todos os textos; a matriz cenário → estado → roteiro está completa; as specs foram geradas e verificadas; a tabela do que é nativo existe; não há divergência nem pergunta aberta; e o ambiente tem aparelho livre. A skill `/implementar-rf` roda esse comando como primeiro passo e para se ele falhar. O relatório de prontidão passa a ser a saída desse comando.

### 4.3 Ordem do código

1. **Preparação**, numa thread só, dona dos protótipos: monta o pacote e leva ao responsável uma rodada única.
2. **Abrir caminho:** contrato, serviço e web da primeira capacidade (a ordem por capacidade já existe, DEC-030). O web usa o mesmo CSS do protótipo, não depende de emulador e tem o ciclo mais curto. O que ainda escapar do gabarito aparece aqui, de uma vez.
3. **Seguir:** Android e iOS em paralelo, contra o pacote já exercitado.

O custo é os nativos começarem mais tarde. O ganho é não descobrir o mesmo defeito três vezes, e gastar menos do limite de uso com três apps refazendo capturas a cada rodada.

### 4.4 Mudança durante o código, por classe

| Classe | O que é | Como entra |
|---|---|---|
| **Mecânica** | Correção que faz o protótipo, o catálogo ou a fixture obedecer a algo já aprovado (RF, componente, catálogo, fixture), sem escolha nova | Aplica na hora, registra a divergência, recarimba a aprovação com a regra citada, e entra num resumo que o responsável lê depois e pode desfazer |
| **Decisão** | Escolha que nenhum artefato aprovado faz | Vai para um lote. O código segue pela opção recomendada, que é reversível, e o lote é decidido de uma vez |

No 03, 50 das 66 seriam mecânicas. Hoje a regra 15 do `AGENTS.md` exige ok explícito para todo `--propagar`, então essa classe depende de uma decisão do responsável (seção 7).

## 5. O que isso teria mudado no 03

As conferências propostas olham para as classes de quase todas as 62 divergências que procediam. A exceção clara é a DIV-034 (rotas do web-app, que só existem com o código). Isso não quer dizer que pegariam todas: ajuste fino de layout (entrelinha, largura de cartão) e regra ausente dependem de julgamento. Minha estimativa, que é um palpite e não uma medida, é que as rodadas r09 a r12 virariam uma rodada antes do código e, no máximo, uma durante.

Não consegui medir isso. Tentei rodar as conferências de navegador nos protótipos do 03 como estavam no dia do "pronto", mas a execução foi barrada nesta sessão. Só a contagem estática foi feita (os 7 campos de data).

## 6. O módulo 02 está no mesmo ponto

O módulo 02 foi aprovado em 2026-12-13 com 71 RFs prontos e 7 telas aprovadas. Na `main` (`c9bd8c8b`):

- o catálogo de textos tem 9 entradas com destino `foods`, 9 `recipes` e 9 `menu`;
- não existe `11-especificacoes/02-alimentacao` nem configuração de auditoria do módulo;
- os dados de exemplo só têm a família do módulo 01;
- os protótipos têm 22 `<select>`, 9 `type="radio"` e 37 `type="checkbox"`. Não verifiquei quais estão dentro de um componente do design system e quais são nativos à mostra.

É o estado em que o 03 estava antes da implementação.

## 7. Decisões para o responsável

| # | Decisão | Recomendação |
|---|---|---|
| D1 | Adotar "pronto é um comando que passa" e impedir que a thread de código comece sem ele | Sim |
| D2 | Correção mecânica de protótipo, catálogo e fixture sem rodada, com resumo depois e direito de desfazer; o `--propagar` dessa classe deixa de pedir ok a cada vez | Sim, restrita ao caso em que um artefato aprovado já decide |
| D3 | O web abre caminho em cada capacidade; Android e iOS começam depois | Sim |
| D4 | Aplicar no módulo 02 antes de qualquer código: primeiro um PR só de ferramentas (auditoria do protótipo, fixture por módulo, comando `pronto`, exceção por regra), depois a preparação do pacote do 02 numa thread dona dos protótipos | Sim |

Fica fora desta proposta, de propósito: mudar o limiar de 95%. Com o gabarito testado, o que sobrar abaixo de 95% passa a ser diferença real do app. Vale reavaliar o limiar com os números do 02.

## 8. Limites desta análise

- As contagens vêm do registro de divergências na branch `claude/project-thread-22hh4j` (`649931e6`), dos arquivos de decisão das rodadas e das mensagens das threads. Não rodei testes, portão nem auditoria.
- A classificação "mecânica" usa a coluna "Decisão" do registro (regra citada contra item de decisão). Não reli cada divergência.
- O 00-compartilhado foi lido pelo resumo, não pela thread.
- A estimativa da seção 5 é palpite.
