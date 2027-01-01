---
status: ativo
data: 2027-01-01
resumo: "Web: a resposta atrasada de uma renovação não mexe mais na sessão de quem entrou depois (DIV-2808)"
pedido: 98-prompt/2027-01-01-renovacao-atrasada-e-outra-pessoa.md
atualizado: 2027-01-01
---
# 2027-01-01 — Renovação atrasada e outra pessoa na mesma página

- **Agente:** Claude Code (nuvem)
- **Resposta à dúvida:** sim, o defeito existia. Os oito testes, escritos antes do conserto, falharam todos.
- **Conserto:** `cognito-session-provider.ts`. A renovação guarda em que vez da página foi pedida, e a resposta só vale se ninguém entrou, saiu ou foi bloqueado depois. Entrar com senha espera a renovação a caminho, no máximo os 5 s do limite dela.
- **Por que esperar:** só ignorar a resposta não basta. Ela também traz o cookie da primeira pessoa, ou manda apagá-lo, e o navegador obedece antes de o app ver a resposta.
- **Não coberto:** a mesma corrida entre duas abas, que dividem o cookie. Uma renovação recusada numa aba, depois de outra pessoa entrar na outra, ainda pode apagar o cookie novo. É leitura do código do serviço, não foi reproduzido.
