---
id: FLUXO-ALI-01
status: aprovado
modulo: alimentacao
telas: [alimentacao/Diario, alimentacao/AdicionarAlimento, alimentacao/Alimentos, alimentacao/Receitas]
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/fluxos, 01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/fluxos, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2027-01-01
aprovado_em: 2026-12-12
---

# Fluxo 01. Registrar o que comeu

| | |
|---|---|
| Módulo | Alimentação (diário) |
| Telas | [Diario](../../../../telas/3-aprovado/alimentacao/Diario/README.md) (`hoje`, `menuAdd`, `refeicao`, `itemAcoes`, `editar`, `editarRapidas`, `editarRapidasAviso`, `removido`, `registrarPlanejado`, `trocarItem`, `avisoPlanejado`, `registrarFlexivel`, `comiPlanejado`, `ingredientes`, `ingredientesAbertos`, `editarFlexivel`, `copiarRefeicao`, `copiado`, `ontem`, `futuro`, `acima`, `nutrientes`, `marina`, `lia`, `liaPropria`, `semConexao`, `maisAcoes`, `vazio`), [AdicionarAlimento](../../../../telas/3-aprovado/alimentacao/AdicionarAlimento/README.md) (`busca`, `resultados`, `favoritos`, `escolhidos`, `descartar`, `registrado`, `cadastrar`, `detalhe`, `detalheMarca`, `liquido`, `receita`, `receitaFlexivel`, `aviso`, `leitor`, `digitarCodigo`, `codigoInvalido`, `naoEncontrado`, `caloriasRapidas`, `caloriasRapidasAviso`, `semResultado`) |
| Requisitos | FL-ALI-DIARIO-01, FL-ALI-DIARIO-02, FL-ALI-ALIMENTO-01, FL-ALI-ALIMENTO-02; RF-ALI-DIARIO-001 a -021; RF-ALI-ALIMENTO-001, -002, -003, -008, -010, -011, -013, -014, -015, -020; RF-ALI-RESTRICAO-005 |

```
Alimentação (seletor de seção: Diário | Cardápio | Receitas | Alimentos; abre em Diário, ALI-P-35 e DEC-526)
 > Diário  (Chips: Você | Marina | Lia)   ‹ dia ›  (próximo dia ──▶ `futuro`: o planejado e o consumo estimado)
   [Diario `hoje`] resumo do dia (consumido, restante, meta, macros) + 5 refeições com faixa e situação
     ├─ refeição vazia com cardápio ──▶ "Comi o planejado" ──▶ folha [`registrarPlanejado`] ──▶ [`comiPlanejado`] Snackbar com Desfazer
     │        ├─ "Trocar" um item ──▶ [`trocarItem`] a quantidade que mantém as calorias
     │        ├─ restrição de quem come, ou que não deu para conferir ──▶ [`avisoPlanejado`] um aviso só ──▶ Registrar | Cancelar
     │        └─ prato com ingrediente flexível ──▶ [`registrarFlexivel`] uma barra para cada um ──▶ [`ingredientes`] prato com os ingredientes
     │                 └─ faltou um ingrediente ──▶ "Outros ingredientes" [`registrarOutros`] ──▶ desmarcar [`registrarSemIngrediente`] ──▶ [`ingredientesSemUm`]
     ├─ toca no cabeçalho da refeição ──▶ [`refeicao`] total, faixa, distribuição, itens e nutrientes
     ├─ toca num item ──▶ [`itemAcoes`] ──▶ Alterar [`editar`] ou, com flexíveis, [`editarFlexivel`], ou, em calorias rápidas, [`editarRapidas`] cada valor sozinho ([`editarRapidasAviso`] avisa e não impede) | Remover [`removido`] (Desfazer)
     ├─ "Copiar de outro dia" ──▶ [`copiarRefeicao`] ──▶ [`copiado`]
     ├─ "…" ──▶ [`maisAcoes`] Meta nutricional | Restrições | Nutrientes de hoje [`nutrientes`]
     └─ Fab "Adicionar" ──▶ [`menuAdd`] refeição (a da hora marcada "Agora") ou Exercício (área de saúde)
            ▼  "Adicionar" de uma refeição também chega aqui, com a refeição escolhida
       [AdicionarAlimento `busca`] resumo compacto do dia em uma faixa (RF-ALI-DIARIO-014), refeição, busca, Recentes | Favoritos | Escolhidos
          ├─ digita ──▶ [`resultados`] família primeiro, depois catálogo base (selo Verificado); receitas da família na mesma lista (selo Receita), "+" escolhe 1 porção (RF-ALI-DIARIO-005)
          │        └─ nada ──▶ [`semResultado`] ──▶ Cadastrar alimento (Alimentos `criar`) | Criar receita
          ├─ "+" em vários itens ──▶ [`escolhidos`] "Registrar 2 itens" ──▶ [`registrado`]
          │        ├─ algum com restrição ──▶ [`avisoVarios`] um aviso só, com a lista ──▶ Registrar | Cancelar
          │        └─ voltar com escolhidos ──▶ [`descartar`] "Descartar 2 itens escolhidos?"
          ├─ toca no item ──▶ [`detalhe`] Quanto? (medida), macros, nutrientes ──▶ Registrar | Escolher
          │        ├─ produto de marca ──▶ [`detalheMarca`]
          │        ├─ líquido ──▶ [`liquido`] em mL
          │        ├─ receita ──▶ [`receita`] em porções; com flexíveis, [`receitaFlexivel`] com uma barra para cada um
          │        └─ restrição de quem come ──▶ [`aviso`] "Contém leite: atenção à intolerância à lactose de Guilherme" ──▶ Registrar mesmo assim
          ├─ "Código de barras" ──▶ [`leitor`] ──▶ achou ──▶ `detalhe`
          │        ├─ "Digitar o código" ──▶ [`digitarCodigo`] (web e sem câmera) ──▶ código errado ──▶ [`codigoInvalido`]
          │        └─ não achou ──▶ [`naoEncontrado`] ──▶ Cadastrar com este código (Alimentos `criarPorcao`)
          ├─ "Cadastrar" ──▶ [`cadastrar`] Novo alimento (Alimentos `criar`) | Nova receita ──▶ volta à busca com o item novo (RF-ALI-DIARIO-003)
          └─ "Calorias rápidas" ──▶ [`caloriasRapidas`] kcal e, se quiser, os macros ──▶ macros acima das calorias ──▶ [`caloriasRapidasAviso`] avisa e não impede
```

## Desvios e erros

- Sem conexão: o diário mostra os dias guardados, só para leitura; adicionar avisa que precisa de conexão e nada fica em fila ([`semConexao`], RN-ALI-DIARIO-019, ALI-P-36).
- Dia futuro: a seta de próximo dia e o calendário levam ao planejado do cardápio, com o consumo estimado e sem "Adicionar" ([`futuro`], RN-ALI-DIARIO-005, ALI-P-31).
- Restrição: o aviso não bloqueia (RN-ALI-DIARIO-012). Em "Registrar N itens" e "Registrar tudo", é um aviso só ([`avisoVarios`], [`avisoPlanejado`]).
- Dieta: um alimento que não serve para a dieta de quem come avisa do mesmo jeito, também sem alergia nenhuma (RF-ALI-DIARIO-003 C07).
- Sair da tela com o registro a caminho: ele termina sozinho. Com restrição ou falha, nada é gravado e um aviso diz isso (RF-ALI-DIARIO-021).
- Virada do dia: o diário de hoje passa sozinho para o novo dia; um registro já começado entra no dia em que começou (RF-ALI-DIARIO-001 C05).
- Refeição que já tem registro não oferece "Comi o planejado" (RF-ALI-DIARIO-006 C06).
- Outro membro: adultos registram uns nos outros; o dependente é registrado pelos responsáveis (`marina`, `lia`). O dependente com conta vê só o próprio diário ([`liaPropria`]).

## Telas grandes

A partir de `expanded`, o resumo do dia fica à esquerda e as refeições à direita. "Adicionar alimento" ocupa a área de conteúdo (no web pode abrir em [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md) lateral, a decidir).

## Critério para aprovar

Todas as telas em `3-aprovado` (as perguntas que o fluxo usa foram decididas na revisão r01 de 2026-12-12).
