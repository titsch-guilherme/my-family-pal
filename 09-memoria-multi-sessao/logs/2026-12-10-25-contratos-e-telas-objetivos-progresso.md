---
id: MEM-LOG-2026-12-10-25
iteracao: 25
status: ativo
data: 2026-12-10
executado_por: Claude (Opus 5.5)
pedido: 98-prompt/2026-12-10-002-contratos-e-telas-de-objetivos-e-progresso.md
atualizado: 2026-12-10
---

# Iteração 25: contratos do servico-saude e telas de objetivos e progresso

## Pedido

Com o módulo 03 aprovado, a auditoria mostrava os RFs bloqueados por três faltas: contratos CQRS do `servico-saude`, telas de objetivos e telas de progresso. O responsável pediu para gerar o que faltava, rodar a auditoria e gerar uma nova rodada de revisão.

## O que foi feito

| Pasta | Mudança |
|---|---|
| `03-arquitetura/01-sistema/03-cqrs-e-eventos` | Catálogo `catalogo-saude-exercicios.md` (proposto): regras comuns, 24 comandos, 12 consultas, 21 eventos (sem valores de medida, cargas nem notas) e os RFs sem contrato próprio (`RF-SAU-TREINO-009`, `RF-SAU-EXECUCAO-004`) |
| `codigo/contratos/health` | 57 JSON Schemas 2020-12 (`x-contract`, `x-assistant`, `x-result`), validados com Ajv |
| `06-qualidade/rastreabilidade` | Coluna Contratos dos 47 RFs do módulo 03; coluna Tela de objetivos e progresso apontando para as telas novas |
| `01-requisitos-funcionais/04-assistente-ia` | Catálogo de ferramentas com a coluna Contrato na seção SAU e os papéis `DEPENDENTE*` alinhados às regras |
| `05-design/design-system/componentes` | Componente novo `ProgressChart` (uma série, alvo tracejado com rótulo direto, foco com dica, tabela como alternativa), em `2-em-revisao` |
| `05-design/telas/2-em-revisao/saude-e-exercicios` | Telas Objetivos (15 estados), Progresso (13) e AvaliacaoCorporal (9), nos quatro tamanhos de tela, com seletor de seção "Treinos · Objetivos · Medidas"; índice `telas/saude-e-exercicios.md` com rastreabilidade |
| `10-revisoes-de-requisitos/03-saude-e-exercicios` | Auditoria de 2026-12-10: 32 de 47 RFs prontos, bloqueios restantes só nas aprovações do ProgressChart e das três telas. Rodada r05 gerada com esses 4 itens |

## Pendências

- Rodada r05 aguarda o responsável. Aprovar o ProgressChart e as três telas libera os 15 RFs restantes (47 de 47).
- TreinosPlano (aprovada) ainda não tem o seletor de seção das telas novas; a mudança volta para revisão.
