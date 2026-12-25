---
id: MEM-LOG-2026-12-13-42
iteracao: 42
status: ativo
data: 2026-12-13
executado_por: Claude (thread "Implementar módulo de alimentação")
pedido: 98-prompt/2026-12-13-003-implementar-modulo-02.md
atualizado: 2026-12-13
resumo: "Catálogo de alimentos do módulo 02 no `servico-alimentacao` (comandos, consultas, IaC) e no web-app (telas Alimentos, 33 testes por cenário); 14 RFs com registro de validação; aderência 23 de 44 em 95%, o resto com exceção e adiamento na `DEC-071`; PR 67 em rascunho"
---

# Iteração 42 — Catálogo de alimentos no serviço e no web-app (módulo 02)

## Pedido

Implementar o módulo 02 começando pelo web-app (regra 22 do `AGENTS.md`), com o `servico-alimentacao` em paralelo e a IaC no padrão do serviço de identidade. Android e iOS ficam para outras threads. O responsável ficou ausente e pediu para seguir as decisões que parecessem corretas e documentá-las.

## O que foi feito

| Pasta | Mudança |
|---|---|
| `codigo/servicos/servicos-cqrs/servico-alimentacao` | Command side e query side do catálogo de alimentos (criar, adicionar do base, editar, excluir, medidas, alérgenos; buscar, detalhe, código de barras), projetor, testes por cenário |
| `codigo/infra` | Stacks de dados e de serviço do `servico-alimentacao`; entrada no ambiente local; carga do catálogo base |
| `codigo/apps/web-app/modules/foods` | Telas Alimentos (lista, detalhe do base e da família, cadastro por 100 g ou porção do rótulo, medidas, alérgenos e dietas, excluir), gateway HTTP e fake, 33 testes por cenário |
| `codigo/pacotes/ui-web` | `FoodItem`, `FoodBadge`, `MacroSplit`, `NutritionFacts`, `Fab`, `SelectField`; `health.tsx` exportado como no 03 |
| `01-requisitos-funcionais/_artefatos/catalogo-de-textos` | Chaves `foods.*` novas e destino `web:foods` |
| `06-qualidade` | Roteiro web das 11 capturas de Alimentos, capturas, aderência (23 de 44 em 95%), exceções e adiamentos, registros de validação de 14 RFs |
| `08-governanca/atas-e-decisoes` | DEC-070 e DEC-071 (itens 1 a 13) |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Busca sem texto lista o catálogo; regra 4/4/9 vale sobre os exemplos; formulário único; lista da família por nome; exceções de aderência e adiamento das capturas de AdicionarAlimento | Agente, com o responsável ausente (pediu para seguir e documentar) | DEC-071 |

## Perguntas em aberto

- RF-ALI-ALIMENTO-016 C02 e C03 falam em etapas com "Próximo", mas a tela aprovada é um formulário só: levar a `/sincronizar-prototipo`.
- O gate não aplica `adiamentos` de tela ao conferir os itens do roteiro (cobra `adicionar-alimento-*` no web mesmo adiado): ajuste de ferramenta ("ferramenta primeiro").

## Próximos passos sugeridos

- Diário alimentar no web (traz a aba Diário, a tela AdicionarAlimento, favoritos e RF-ALI-ALIMENTO-010 C02).
- Receitas (RF-ALI-ALIMENTO-007 C02 e o bloqueio de excluir alimento usado).
- Android e iOS do catálogo, no modelo de variantes do PR 65.

## Observações para a próxima sessão

- Capturas do web saem de um build de produção servido desta worktree (`captura/dist`, ignorado pelo git): as portas fixas 3000 e 3101 a 3109 do web-app de dev podem estar ocupadas por outra worktree.
- O `gerar` do catálogo de textos reescreve os strings do Android e do iOS; por isso o gate conta `app-android` e `app-ios` como afetados num PR só do web.
