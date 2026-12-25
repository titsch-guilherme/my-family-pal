---
id: MEM-LOG-2026-12-08-09
iteracao: 09
status: ativo
data: 2026-12-08
executado_por: Claude (Opus 5.5)
pedido: pedido no chat do projeto, 2026-12-08 (sem prompt bruto em 98-prompt)
atualizado: 2026-12-08
resumo: "Etapas de aprovação do design (rascunho, em revisão, aprovado)"
---

# Iteração 09 — Etapas de aprovação do design

## Pedido

Rever a estrutura de `05-design`: não estava claro quais designs estão aprovados e quais estão em revisão, nos componentes, nas telas e nos fluxos completos, que podem ser aprovados em momentos diferentes. O responsável informou que **nenhum design está aprovado** hoje.

## O que foi feito

| Pasta | Mudança |
|---|---|
| `05-design/design-system/componentes` | Cada componente foi para `2-em-revisao/<Nome>/`; criadas `1-rascunho/` e `3-aprovado/`. `mfp-components.css` continua na raiz (o código importa daqui). |
| `05-design/telas` | Nova. As 11 telas do antigo protótipo 1 viraram uma pasta por tela em `2-em-revisao/identidade-e-familia/<Tela>/`, com `README.md` (estados, requisitos, `componentes: [...]`). Índice do módulo em `telas/identidade-e-familia.md` (antigo README do protótipo). Runtime e moldura em `telas/_compartilhado/`. |
| `05-design/fluxos` | Substitui `fluxos-e-wireframes`. Os fluxos 1, 2, 3 e 3b viraram `2-em-revisao/identidade-e-familia/01-entrada`, `02-adicionar-membro-e-convidar`, `03-aceitar-convite` e `04-perfil-sair-e-excluir-conta`, cada um com `telas: [...]`. O mapa navegável (`index.html` do protótipo 1) virou `fluxos/mapa-identidade-e-familia.html`. |
| `05-design/_arquivo` | Recebe `0-prototipo-inicial` (cores antigas) e `backup-claude-artifacts`. |
| `05-design/_ferramentas/design_status.py` | `listar`, `verificar` e `mover <tipo> <item> <etapa>`: `git mv`, front matter e correção dos links em todo o repositório; bloqueia aprovar tela sem componentes aprovados e fluxo sem telas aprovadas. |
| Front matter de `05-design` | Tudo que dizia `aprovado` passou para `proposto` (o responsável confirmou que nada está aprovado). |
| `AGENTS.md`, `README.md`, templates de PR, requisitos, ADRs, código | Caminhos atualizados; critério "Design → Componentes" exige `3-aprovado/`. |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Nada do design está aprovado | Responsável | Este log; `05-design/README.md` |
| Etapas por pasta (`1-rascunho`, `2-em-revisao`, `3-aprovado`) separadas por tipo (componente, tela, fluxo), com dependência componente → tela → fluxo | Proposta do agente (PR aguardando revisão) | `05-design/README.md#ciclo-de-aprovação` |
| Protótipo inicial vai para `_arquivo/`, não para revisão | Proposta do agente | `05-design/_arquivo/README.md` |

## Próximos passos sugeridos

- Revisar e aprovar os componentes primeiro (24 em revisão); depois as telas e os fluxos de identidade e família.
- Refazer Início, Alimentação, Saúde e Assistente em `telas/1-rascunho/`.

## Observações para a próxima sessão

- Nunca mova itens de etapa à mão: use `design_status.py mover`, que corrige os links relativos entre telas.
- Fundamentos (tokens, adaptatividade, plataformas, marca, conversa) continuam aprovados pelo `status` do documento, não por pasta.
