---
id: MEM-LOG-2026-12-09-20
iteracao: 20
status: ativo
data: 2026-12-09
executado_por: Claude (Opus 5.5)
pedido: "O projeto não tem nenhuma licença! Ele está aberto no Github, faça um ajuste na main para definir a licença"
atualizado: 2026-12-09
resumo: "Licença proprietária (todos os direitos reservados) no repositório público"
---

# Iteração 20: licença do repositório

## Decisão

O responsável escolheu licença **proprietária, todos os direitos reservados**, entre proprietária, AGPL-3.0, Apache-2.0 e MIT. Motivo: o modelo de receita ainda está em aberto (`VIS-PQ-03`), e uma licença aberta pode ser adotada depois, enquanto o caminho inverso não desfaz cópias já feitas.

## O que foi feito

| Onde | Mudança |
|---|---|
| `LICENSE` | Aviso de copyright bilíngue (PT-BR e EN): repositório público só para consulta; cópia, uso, modificação, redistribuição e uso da marca exigem autorização por escrito |
| `README.md` | Seção "Licença" |
| `codigo/**/package.json` (24) | `"license": "UNLICENSED"` (convenção do npm para código proprietário) |
| `RESUMO.md` | Decisão vigente e índice |
