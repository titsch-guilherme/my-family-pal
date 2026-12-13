---
id: DS-COMP-INLINECONFIRM
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-13
aprovado_em: 2026-12-13
---

# InlineConfirm

Confirmação curta **presa ao botão** da ação de um clique do backoffice (`RF-BKO-ACAO-009`, `RN-BKO-ACAO-001`, BKO-P-22): o clique abre um painel pequeno logo abaixo do botão com o que vai acontecer, o motivo (lista com "Outro") e "Confirmar". Ações reversíveis terminam aí e mostram um `Snackbar` com "Desfazer" por 10 segundos; ações irreversíveis (excluir conta, remover membro, alterar parâmetro do assistente) pedem a passkey depois do "Confirmar" e usam a variante `--danger`.

Prévia: [`preview.html`](preview.html). Classes `mfp-inline-confirm` (envolve o botão), `__panel`, `__title`, `__body`, `__actions`, `__passkey`; variantes `--end` (painel alinhado à direita, para botões no fim da linha) e `--danger`.

## Variantes

| Variante | Uso | Tokens |
|---|---|---|
| Padrão | Ação reversível (bloquear, encerrar sessões, cancelar convite) | `bg-surface-raised`, `border-default`, `shadow-overlay` |
| Perigo (`--danger`) | Ação irreversível; mostra a linha "Será pedida a sua passkey" | borda superior `danger-fg`; botão `mfp-button--danger` |
| Fim (`--end`) | Botão alinhado à direita da tela ou da linha | — |

## Comportamento

- Abre no clique e fecha com Esc, "Cancelar" ou clique fora; o foco vai para o primeiro campo (motivo) e volta ao botão ao fechar.
- "Confirmar" fica desativado até haver motivo (`Field` com `select`; "Outro" abre o texto livre).
- Enquanto a ação roda, o botão de confirmar fica com `aria-busy="true"`; o resultado aparece num `Snackbar` (com "Desfazer" quando a ação é reversível) e o painel fecha.
- Nunca encadeia outra confirmação; se a ação precisa de mais escolhas, ela usa `Sheet`/diálogo.

## Acessibilidade

- O botão tem `aria-expanded` e `aria-controls` apontando para o painel; o painel é `role="dialog"` não modal com `aria-labelledby` no título.
- O texto do painel diz o efeito em palavras ("Marina perde o acesso ao app até ser desbloqueada"), não só "Tem certeza?".

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Web (`web-admin-app`) | Popover ancorado ao botão (atributo `popover` ou componente equivalente), com as classes acima |
| Android / iOS | Não se aplica |
