---
id: FLUXO-ALI-01
status: rascunho
modulo: alimentacao
telas: [alimentacao/Diario, alimentacao/AdicionarAlimento, alimentacao/Alimentos, alimentacao/Receitas]
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/fluxos, 01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/fluxos, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
---

# Fluxo 01. Registrar o que comeu

| | |
|---|---|
| Módulo | Alimentação (diário) |
| Telas | [Diario](../../../../telas/1-rascunho/alimentacao/Diario/README.md) (`hoje`, `menuAdd`, `refeicao`, `itemAcoes`, `editar`, `removido`, `comiPlanejado`, `copiarRefeicao`, `copiado`, `ontem`, `futuro`, `acima`, `nutrientes`, `marina`, `lia`, `semConexao`), [AdicionarAlimento](../../../../telas/1-rascunho/alimentacao/AdicionarAlimento/README.md) (`busca`, `resultados`, `favoritos`, `escolhidos`, `descartar`, `registrado`, `detalhe`, `liquido`, `receita`, `aviso`, `leitor`, `digitarCodigo`, `naoEncontrado`, `caloriasRapidas`, `semResultado`) |
| Requisitos | FL-ALI-DIARIO-01, FL-ALI-DIARIO-02, FL-ALI-ALIMENTO-01, FL-ALI-ALIMENTO-02; RF-ALI-DIARIO-001 a -017; RF-ALI-ALIMENTO-001, -002, -003, -008, -010, -011, -013, -014, -015; RF-ALI-RESTRICAO-005 |

```
Alimentação (seletor de seção: Cardápio | Diário | Receitas | Alimentos; abre em Cardápio, ALI-P-35)
 > Diário  (Chips: Você | Marina | Lia)   ‹ dia ›  (futuro ──▶ `futuro` "Os próximos dias ficam no cardápio.")
   [Diario `hoje`] resumo do dia (consumido, restante, meta, macros) + 5 refeições com faixa e situação
     ├─ refeição vazia com cardápio ──▶ "Comi o planejado" ──▶ [`comiPlanejado`] Snackbar com Desfazer
     ├─ toca no cabeçalho da refeição ──▶ [`refeicao`] total, faixa, distribuição, itens e nutrientes
     ├─ toca num item ──▶ [`itemAcoes`] ──▶ Alterar [`editar`] | Remover [`removido`] (Desfazer)
     ├─ "Copiar de outro dia" ──▶ [`copiarRefeicao`] ──▶ [`copiado`]
     ├─ "…" ──▶ Meta nutricional | Restrições | Nutrientes de hoje [`nutrientes`]
     └─ Fab "Adicionar" ──▶ [`menuAdd`] refeição (a da hora marcada "Agora") ou Exercício (área de saúde)
            ▼  "Adicionar" de uma refeição também chega aqui, com a refeição escolhida
       [AdicionarAlimento `busca`] consumo do dia, refeição, busca, Recentes | Favoritos | Escolhidos
          ├─ digita ──▶ [`resultados`] família primeiro, depois catálogo base (selo Verificado)
          │        └─ nada ──▶ [`semResultado`] ──▶ Cadastrar alimento (Alimentos `criar`) | Criar receita
          ├─ "+" em vários itens ──▶ [`escolhidos`] "Registrar 2 itens" ──▶ [`registrado`]
          │        └─ voltar com escolhidos ──▶ [`descartar`] "Descartar 2 itens escolhidos?"
          ├─ toca no item ──▶ [`detalhe`] Quanto? (medida), macros, nutrientes ──▶ Registrar | Escolher
          │        ├─ líquido ──▶ [`liquido`] em mL
          │        ├─ receita ──▶ [`receita`] em porções
          │        └─ restrição de quem come ──▶ [`aviso`] "Contém leite: atenção à intolerância à lactose de Guilherme" ──▶ Registrar mesmo assim
          ├─ "Código de barras" ──▶ [`leitor`] ──▶ achou ──▶ `detalhe`
          │        ├─ "Digitar o código" ──▶ [`digitarCodigo`] (web e sem câmera)
          │        └─ não achou ──▶ [`naoEncontrado`] ──▶ Cadastrar com este código (Alimentos `criarPorcao`)
          └─ "Calorias rápidas" ──▶ [`caloriasRapidas`]
```

## Desvios e erros

- Sem conexão nos apps: o registro fica no aparelho, marcado "Aguardando conexão" ([`semConexao`]), e entra no diário quando a conexão volta (RN-ALI-DIARIO-019, ADR-0049, sugestão `ALI-P-36`). Na web, sem conexão, o registro não é feito.
- Dia futuro: a seta de próximo dia fica desativada em hoje; uma data futura escolhida pelo calendário mostra o aviso e o atalho para o cardápio.
- Restrição: o aviso não bloqueia (RN-ALI-DIARIO-012).
- Outro membro: adultos registram uns nos outros; o dependente é registrado pelos responsáveis (`marina`, `lia`).

## Telas grandes

A partir de `expanded`, o resumo do dia fica à esquerda e as refeições à direita. "Adicionar alimento" ocupa a área de conteúdo (no web pode abrir em [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md) lateral, a decidir).

## Critério para aprovar

Todas as telas em `3-aprovado` e as sugestões `ALI-P-21`, `ALI-P-22`, `ALI-P-26`, `ALI-P-27`, `ALI-P-31`, `ALI-P-34`, `ALI-P-35` e `ALI-P-36` decididas.
