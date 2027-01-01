---
status: ativo
data: 2027-01-01
resumo: "No Android, trocar de conta ou sair com um convite aberto descarta as telas da conta anterior (DIV-2772)"
pedido: 98-prompt/2027-01-01-troca-de-conta-no-convite-android.md
---

# 2027-01-01: troca de conta no convite, no Android

- O convite abre por cima do app, e as telas de quem estava na conta continuavam abaixo dele, com o que guardavam em memória. Não é um defeito do assistente: qualquer tela aberta ficava.
- O PR 1165 já recomeça a navegação ao aceitar o convite. Faltavam o voltar do sistema com o convite aberto, a saída sem nova entrada e a volta com o app fechado nesse meio tempo.
- `MfpApp` passa a acompanhar **quem** está na conta, e não só se há alguém: com o app atrás da página de login, sair e entrar chegam como uma mudança só. O último é guardado junto com as pilhas.
- `AccountChangeTest` usa a navegação real do app com três telas pequenas. Cinco dos seis casos falham sem a mudança; o sexto confere que a mesma conta encontra as telas como deixou.
- **Falta:** conferir o mesmo no web e no iPhone.
