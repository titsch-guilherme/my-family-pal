---
id: RN-LND-RECURSOS
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/recursos]
afeta: [landing-page]
atualizado: 2026-12-08
---

# regras-de-negocio — recursos

As regras gerais da landing (fidelidade à fase, marca, sem preço, sem prova social fictícia) estão em [`pagina-inicial/regras-de-negocio`](../../pagina-inicial/regras-de-negocio/README.md) e valem aqui.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-LND-RECURSOS-001 | Cada módulo apresentado na página inicial tem uma seção na página de recursos, e o "Saiba mais" do cartão leva à âncora dessa seção. | pedido | RF-LND-RECURSOS-001 |
| RN-LND-RECURSOS-002 | As âncoras de seção são estáveis entre versões e iguais nos dois idiomas (`#familia`, `#alimentacao`, `#saude-e-exercicios`, `#assistente`), para que links externos e da página inicial não quebrem. | pedido | RF-LND-RECURSOS-001 |
| RN-LND-RECURSOS-003 | A descrição de cada módulo segue os requisitos do módulo em `01-requisitos-funcionais`: o que não está especificado lá não é anunciado aqui. Imagens de telas usam telas aprovadas do design (`05-design/**/3-aprovado/`) e dados fictícios. | `AGENTS.md` regra 5 (não inventar); `RN-LND-INICIO-003` | RF-LND-RECURSOS-002, RF-LND-RECURSOS-003, RF-LND-RECURSOS-004 |
| RN-LND-RECURSOS-004 | As seções de alimentação e de saúde dizem que o produto organiza e acompanha e não diagnostica, não prescreve dieta nem medicação e não substitui profissionais de saúde. | `00-visao/proposta-de-valor` seção 6 (fora de escopo) | RF-LND-RECURSOS-003, RF-LND-RECURSOS-004, RF-LND-INICIO-005 |
| RN-LND-RECURSOS-005 | A seção do assistente mostra só ferramentas disponíveis em produção e explica três limites: age com as permissões de quem conversa, pede confirmação antes de ações sensíveis ou irreversíveis e não envia mensagens por canal nenhum por conta própria. | `VIS-PRI-03`; `RF-IA-LIMITES-001`; `RN-IDF-CONVITE-005` | RF-LND-RECURSOS-005 |
| RN-LND-RECURSOS-006 | A chamada do fim da página de recursos segue as mesmas regras de destino por aparelho e de modo da página inicial (`RN-LND-INICIO-004`, `RN-LND-INICIO-005`, `RN-LND-ESPERA-001`). | pedido | RF-LND-RECURSOS-006 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida, pt-BR) |
|---|---|
| Aviso de não prescrição | "O My Family Pal ajuda a organizar e acompanhar. Ele não prescreve dieta nem substitui orientação de profissionais de saúde." |
