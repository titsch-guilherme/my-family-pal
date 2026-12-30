---
status: ativo
data: 2026-12-28
atualizado: 2026-12-30
pedido: 98-prompt/2026-12-28-aviso-de-varios-itens-e-teclado.md
resumo: "Requisitos do aviso único de restrição ao registrar vários itens (DEC-2544) e da ação que sai do rodapé quando não cabe com o campo acima do teclado (DEC-2542); aprovados pelo Guilherme em 2026-12-28"
---
# 2026-12-28: aviso de vários itens e teclado em tela baixa

- **Feito, módulo 00:** exceção na `RN-APP-TELA-002`, C05 mais preciso e C07 (celular deitado) no `RF-APP-TELA-001`, alternativa A3 no `FL-APP-TELA-01`. Rodada r22 (a r21 é de outra branch).
- **Feito, módulo 02:** `RN-ALI-DIARIO-012` com o aviso único, C03 e C04 no `RF-ALI-DIARIO-017`, C07 no `RF-ALI-DIARIO-006`, textos pt e en na tabela de mensagens, estados `avisoVarios` (AdicionarAlimento) e `avisoPlanejado` (Diario). Rodada r36.
- **Aprovado:** Guilherme respondeu "aprovado" na thread em 2026-12-28 12:30 UTC; r22 e r36 registradas, 11 itens.
- **Alcance, aprovado com a rodada:** em "Comi o planejado" o aviso vale para todo item marcado, não só o trocado. Copiar refeição de outro dia segue sem aviso, porque não foi pedido.
- **Não mudou de propósito:** o protótipo `TecladoEFolhas` e o README do `ActionDock` ("para o botão continuar visível"). Editar o componente venceria muitas validações; vale a exceção da RN.
- **Falta:** os textos no catálogo (`addFood.restrictionListTitle`, `addFood.restrictionListTitleOne`, `addFood.restrictionListConfirm`) na implementação; o Android da DIV-2550. A DEC-2542 e a DEC-2544 chegam pelo PR 1018, que entra antes deste.
- **Fora da página que o Guilherme viu:** a frase "Com um item só para registrar, vale o aviso de um item", da `RN-ALI-DIARIO-012`. Ela só diz que o aviso atual continua. Fica no texto, e ele foi avisado em 2026-12-30.
