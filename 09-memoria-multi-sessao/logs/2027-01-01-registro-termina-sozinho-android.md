---
status: ativo
data: 2027-01-01
resumo: "O registro do Diário termina mesmo saindo da tela, no Android (RF-ALI-DIARIO-021)"
pedido: 98-prompt/2027-01-01-registro-termina-sozinho-android.md
---

# 2027-01-01: o registro termina mesmo saindo da tela, no Android

- "Registrar" passa a rodar fora do tempo de vida da tela. Com a tela ainda aberta, tudo segue como antes, com a pergunta da restrição.
- Fora da tela não há pergunta: com restrição, nada entra e o app avisa. Com vários itens, vale para todos ou nenhum.
- `AppNotices` (`core/navigation`) leva o aviso à tela que estiver aberta, com "Ver diário" quando registrou. `LocalMfpNotice`, que já existia, só serve a quem ainda está na composição, e por isso os dois ficam.
- Sair da conta interrompe o registro e descarta o aviso que ainda não apareceu (`DIV-2212`).
- Sem captura nem jornada: o requisito não tem estado de tela novo, e a espera dura uma fração de segundo contra dev.
- **Falta:** o iPhone.
