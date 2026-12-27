---
status: ativo
resumo: Deploy de prod de 2026-12-25 e Alimentação visível no Android de prod (DEC-2010)
---
# 2026-12-25: Alimentação no Android de prod

- O Guilherme pediu o deploy de prod e o build Android de prod. O web e os serviços foram com `de1f1b313` (deploy-prod 51804207538); o Android, com `688403b72` (android-release 139), ainda sem a Alimentação.
- Avisado de que ela estava escondida no app de prod, ele mandou liberar (`DEC-2010`). A lista de destinos da variante prod passa a ser a de dev; o iPhone não muda.
- **Falta:** novo `android-release` com alvo `prod` depois do merge.
- **Falta:** reenviar os eventos das famílias ao serviço de tarefas em prod antes de cerca de 2027-01-12 (`07-devops/operacao`, §3.5). O módulo está escondido lá.
