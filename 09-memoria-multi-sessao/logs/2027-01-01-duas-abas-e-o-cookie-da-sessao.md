---
status: ativo
data: 2027-01-01
resumo: "Registrada, sem conserto, a renovação recusada que apaga o cookie de quem entrou em outra aba (DIV-2809)"
pedido: 98-prompt/2027-01-01-duas-abas-e-o-cookie-da-sessao.md
atualizado: 2027-01-01
---
# 2027-01-01 — Duas abas e o cookie da sessão

- **Agente:** Claude Code (nuvem)
- **O que foi feito:** a suspeita deixada na `DIV-2808` foi reproduzida com um navegador simulado e o token handler do serviço. Vale para a renovação recusada e para a conta bloqueada. Respondida antes de a segunda pessoa entrar, a renovação não causa nada.
- **Achado 2 da revisão do PR 1246, junto:** numa aba só, quem se autentica de novo na própria conta perde o cookie novo se uma renovação com a sessão antiga for recusada depois. Também reproduzido.
- **Sem conserto, por pedido:** os testes afirmam o comportamento de hoje, e quem consertar muda o que eles esperam.
- **A decidir:** próxima rodada do módulo 01, com a proposta escrita na `DIV-2809`.
