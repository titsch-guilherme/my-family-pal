---
id: MEM-LOG-2026-12-12-36
iteracao: 36
status: ativo
data: 2026-12-12
executado_por: agente (Claude Code, Mac do responsável, worktree sleepy-euler-3b254f)
pedido: thread "Rever a abordagem contra o vai e volta" ([prompt](../../98-prompt/2026-12-12-003-implementar-pacote-e-revisar-modulo-02.md))
atualizado: 2026-12-12
resumo: "Pacote de implementação fechado implementado (`DEC-053` a `DEC-056`): `auditar-prototipo.cjs`, `auditoria_dev.py pronto` e `pacote`, `revisao_requisitos.py recarimbar`, regras 20 a 22 do `AGENTS.md`. Revisão do módulo 02: protótipos sem bloqueio, 24 bloqueios no resto do pacote"
---

# Iteração 36 — Pacote de implementação fechado: ferramentas, regras e revisão do módulo 02

## Pedido

Implementar as mudanças propostas na iteração 35 e revisar o módulo 02 (alimentação) depois de implementadas.

## O que foi feito

| Área | Entrega |
|---|---|
| Decisões | `DEC-053` a `DEC-056` no [registro](../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md) (D1 a D4 da análise, aceitas pelo pedido) |
| Ferramenta nova | `06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditar-prototipo.cjs`: cada tela em cada estado e nos quatro tamanhos; controle nativo, tamanho zero, vazamento, classe inexistente, estado que não desenha, texto fora do catálogo. Sobe o próprio servidor |
| `auditoria_dev.py` | `pronto [--carimbar]` (oito seções), `pacote [--registrar]`, matriz cenário → estado → roteiro, dados de exemplo validados contra o contrato, exceção de aderência com `regra`, `gate` bloqueia input alterado sem classe |
| `revisao_requisitos.py` | `recarimbar`: correção mecânica mantém a aprovação de tela, fluxo, artefato ou componente, com `DIV` e `DEC` citadas, e escreve `correcoes-mecanicas.md` |
| Regras | `AGENTS.md`, seção 7, regras 20 a 22 e ajuste na 15; skills `/implementar-rf` e `/sincronizar-prototipo`; README da auditoria; classe da correção no registro de divergências |
| Backlog | BKL-029 a BKL-035 (029 a 032 feitos; 033 a 035 propostos) |
| Revisão do 02 | [`2026-12-12-revisao-modulo-02-com-o-pacote-de-implementacao.md`](../../08-governanca/atas-e-decisoes/2026-12-12-revisao-modulo-02-com-o-pacote-de-implementacao.md) e `.html`; `auditoria-prototipo.json` e `prontidao.json` em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/` |

## Resultado no módulo 02

- Protótipos: 0 bloqueio em 324 renderizações (7 telas, 81 estados, 4 tamanhos).
- `pronto 02-alimentacao`: não pronto, 24 bloqueios em 7 das 8 seções. Faltam catálogo (448 textos distintos sem chave), dados de exemplo (11 consultas), roteiro com a matriz (186 cenários, 81 estados), specs, configuração e 4 divergências abertas; 2 fluxos anteriores à r03 e 25 perguntas com hash a migrar.
- A mesma auditoria, nos protótipos do 03 de antes do código, acha 7 bloqueios em 6 das 7 telas.

## Não feito

- O módulo 02 não foi alterado: fechar o pacote é trabalho da thread dona dos protótipos (DEC-056).
- BKL-033 (protótipos lerem o arquivo de dados), BKL-034 (emulador e porta por thread) e BKL-035 (checagens entre telas irmãs).
- O `comparar-design.cjs` ainda não mascara sozinho os componentes de `nativos`.
- Não há suíte automática para as ferramentas; os testes foram manuais e desfeitos.
- O número 36 pode colidir com logs de branches ainda não mergeadas.
