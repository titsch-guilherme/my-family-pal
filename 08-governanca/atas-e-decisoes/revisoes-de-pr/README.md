---
id: GOV-REVISOES-DE-PR
status: proposto
deriva_de: [AGENTS.md, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md]
afeta: [.claude/skills/revisar-pr, 08-governanca/atas-e-decisoes]
atualizado: 2026-12-16
---

# Logs de revisão de PR

Um arquivo por PR revisado, `pr-<N>.md`, escrito pela thread que revisou (skill [`/revisar-pr`](../../../.claude/skills/revisar-pr/SKILL.md)) e commitado **na branch do próprio PR**. Ele entra na `main` junto com o código que descreve, e a próxima thread de revisão, que começa sem histórico, o lê daqui (`DEC-600`).

- **Um arquivo por PR**, e não uma lista única, para que dois PRs abertos não entrem em conflito. Não há índice: use `ls` e `grep`.
- **O log não diz se o PR foi mergeado.** Ele é escrito antes; o estado e o commit do merge estão no GitHub.
- **Revisão nova do mesmo PR** acrescenta uma passada no fim e atualiza `veredito` e `sha_revisado` no cabeçalho. A passada anterior não é editada.
- **Curto:** o que foi achado, rodado e deixado para depois. O que o PR faz está na descrição dele.
- Sem dado pessoal, segredo nem saída de log com dado real.
- Revisões anteriores a 2026-12-16 estão nos comentários dos PRs e, as de 2026-12-13, em [`2026-12-13-code-review-prs-abertos`](../2026-12-13-code-review-prs-abertos/).

## Formato

```markdown
---
id: REV-PR-<N>
status: registrado
deriva_de: [.claude/skills/revisar-pr/SKILL.md]
afeta: [<módulos e componentes tocados>]
veredito: aprovado            # aprovado | mudanças pedidas | bloqueado
sha_revisado: <SHA completo do último commit revisado, antes do commit do log>
atualizado: AAAA-MM-DD
---

# Revisão do PR <N>: <título>

## Passada 1 (AAAA-MM-DD): <veredito>

Revisado em `<sha>`, junto com a `main` em `<sha>`. <Uma ou duas frases com o motivo do veredito.>

### Achados

| # | Gravidade | Onde | O que acontece | Situação |
|---|---|---|---|---|
| 1 | alta, média ou baixa | `arquivo:linha` | entrada ou estado, e o resultado errado | corrigido em `<sha>`, devolvido ao autor ou aceito por <motivo> |

### Verificações

| O que | Resultado |
|---|---|
| CI no SHA revisado | |
| `verificar_merge`, specs, validações | |
| Testes por área | <suíte: passaram/total> |
| Gate G0 por módulo | passou em `<sha>`, X de Y RFs; exceção `DEC-NNN`; ou N/A e o motivo |
| Aprovação do responsável | rodada ou `DEC`; ou N/A |
| Aviso ao E2E | enviado; ou N/A |

**Não testado:** <o que ficou de fora e por quê>

### Pendências

| O que | Dono ou destino |
|---|---|
```

Seção sem conteúdo leva "Nenhum" ou "Nenhuma"; não é apagada.
